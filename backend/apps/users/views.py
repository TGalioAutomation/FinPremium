import logging
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db import transaction
from decimal import Decimal, ROUND_HALF_UP
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from apps.accounts.models import PaymentMethod

from .models import (
    UserSettings,
    OnboardingProgress,
    UserSession,
    SubscriptionHistory,
    Workspace,
    WorkspaceInvitation,
    WorkspaceInvitationStatus,
    WorkspaceMembership,
    WorkspaceRole,
)
from .workspaces import (
    create_personal_workspace,
    accept_workspace_invitation,
    accept_pending_workspace_invitations,
)
from .serializers import (
    RegisterSerializer, ChangePasswordSerializer,
    PasswordResetRequestSerializer, PasswordResetConfirmSerializer,
    UserSerializer, UserSettingsSerializer, OnboardingProgressSerializer,
    UserSessionSerializer, SubscriptionHistorySerializer, SubscriptionOverviewSerializer,
    UpgradePlanSerializer,
    WorkspaceMembershipSerializer,
    WorkspaceInvitationSerializer,
    WorkspaceCreateSerializer,
    WorkspaceAddMemberSerializer,
    WorkspaceUpdateMemberSerializer,
    WorkspaceTransferOwnershipSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)
PLAN_PRICING = {
    'free': {
        'monthly': Decimal('0.00'),
        'annual': Decimal('0.00'),
    },
    'premium': {
        'monthly': Decimal('9.99'),
        'annual': Decimal('99.99'),
    },
}
TAX_RATE = Decimal('0.08')


def _to_money(value: Decimal) -> Decimal:
    return value.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def _ensure_user_has_default_workspace(user):
    """
    Ensure user has at least one active membership and exactly one default.
    """
    active_memberships = WorkspaceMembership.objects.filter(
        user=user,
        is_active=True,
    ).order_by('-is_default', '-joined_at')

    default_membership = active_memberships.filter(is_default=True).first()
    if default_membership:
        return default_membership

    fallback_membership = active_memberships.first()
    if fallback_membership:
        fallback_membership.is_default = True
        fallback_membership.save(update_fields=['is_default'])
        return fallback_membership

    create_personal_workspace(user)
    return (
        WorkspaceMembership.objects
        .filter(user=user, is_active=True, is_default=True)
        .first()
    )


# ── Auth Views ────────────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    """POST /api/v1/auth/register/"""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        accept_pending_workspace_invitations(user)
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    """POST /api/v1/auth/login/"""
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        accept_pending_workspace_invitations(serializer.user)

        payload = {
            'access': serializer.validated_data['access'],
            'refresh': serializer.validated_data['refresh'],
            'user': UserSerializer(serializer.user, context={'request': request}).data,
        }
        return Response(payload, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """POST /api/v1/auth/logout/ — blacklist refresh token"""

    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            pass
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChangePasswordView(APIView):
    """POST /api/v1/auth/change-password/"""

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        return Response({'detail': 'Password changed successfully.'})


class PasswordResetRequestView(APIView):
    """POST /api/v1/auth/password-reset/ — send reset email"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        try:
            user = User.objects.get(email=email)
            
            # Delete any existing reset tokens for this user
            from .models import AuthToken
            AuthToken.objects.filter(user=user, type=AuthToken.TokenType.RESET_PASSWORD).delete()
            
            # Generate random token (in a real app, use secrets token_urlsafe)
            import secrets
            from django.contrib.auth.hashers import make_password
            
            raw_token = secrets.token_urlsafe(32)
            token_hash = make_password(raw_token)
            
            from datetime import timedelta
            AuthToken.objects.create(
                user=user,
                token_hash=token_hash,
                type=AuthToken.TokenType.RESET_PASSWORD,
                expires_at=timezone.now() + timedelta(hours=1)
            )
            
            # Dispatch Celery task
            from .tasks import send_password_reset_email
            # Send raw token, not the hash
            try:
                send_password_reset_email.delay(user.id, raw_token)
            except Exception as exc:
                logger.warning(
                    'Password reset email dispatch failed; falling back to sync execution (user_id=%s, error=%s)',
                    user.id,
                    exc,
                )
                send_password_reset_email(user.id, raw_token)
            
        except User.DoesNotExist:
            pass # Silently fail for security
            
        return Response({'detail': 'If that email exists, a reset link has been sent.'})


class PasswordResetConfirmView(APIView):
    """POST /api/v1/auth/password-reset/confirm/"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        raw_token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        
        from .models import AuthToken
        from django.contrib.auth.hashers import check_password
        
        # In a real app finding the exact token is tricky because we only have the raw token from the user
        # and we hashed it in the DB. A common approach is token formats like user_id:raw_token
        # For simplicity here, we assume the token sent by user in this API contains the user_id as `user_id:raw_token_string`
        try:
            if ':' not in raw_token:
                return Response({'detail': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)
                
            user_id_str, actual_raw_token = raw_token.split(':', 1)
            user = User.objects.get(id=user_id_str)
            
            # Look up the token for this user
            token_obj = AuthToken.objects.get(
                user=user,
                type=AuthToken.TokenType.RESET_PASSWORD,
                used_at__isnull=True,
                expires_at__gt=timezone.now()
            )
            
            if not check_password(actual_raw_token, token_obj.token_hash):
                return Response({'detail': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Valid token
            user.set_password(new_password)
            user.save(update_fields=['password'])
            
            token_obj.used_at = timezone.now()
            token_obj.save(update_fields=['used_at'])
            
            return Response({'detail': 'Password reset successful.'})
            
        except (User.DoesNotExist, AuthToken.DoesNotExist, ValueError):
            return Response({'detail': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)


# ── User Profile ──────────────────────────────────────────────────────────────

class MeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/v1/users/me/"""
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class MeDeleteView(APIView):
    """DELETE /api/v1/users/me/delete/"""

    def delete(self, request):
        user = request.user
        user.is_active = False
        user.save(update_fields=['is_active'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class UserSettingsView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/v1/users/me/settings/"""
    serializer_class = UserSettingsSerializer

    def get_object(self):
        settings, _ = UserSettings.objects.get_or_create(user=self.request.user)
        return settings


class OnboardingView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/v1/users/me/onboarding/"""
    serializer_class = OnboardingProgressSerializer

    def get_object(self):
        obj, _ = OnboardingProgress.objects.get_or_create(user=self.request.user)
        return obj

    def perform_update(self, serializer):
        instance = serializer.save()
        # Mark completed when reaching step 4
        if instance.current_step >= 4 and not instance.completed_at:
            instance.completed_at = timezone.now()
            instance.save(update_fields=['completed_at'])


# ── Sessions ──────────────────────────────────────────────────────────────────

class UserSessionListView(generics.ListAPIView):
    """GET /api/v1/users/me/sessions/"""
    serializer_class = UserSessionSerializer
    pagination_class = None

    def get_queryset(self):
        return UserSession.objects.filter(
            user=self.request.user,
            revoked_at__isnull=True,
            expires_at__gt=timezone.now(),
        ).order_by('-last_active')


class RevokeSessionView(APIView):
    """DELETE /api/v1/users/me/sessions/<pk>/"""

    def delete(self, request, pk):
        try:
            session = UserSession.objects.get(pk=pk, user=request.user)
            session.revoked_at = timezone.now()
            session.save(update_fields=['revoked_at'])
        except UserSession.DoesNotExist:
            pass
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Subscription ──────────────────────────────────────────────────────────────

class SubscriptionHistoryListView(generics.ListAPIView):
    """GET /api/v1/users/me/subscription/history/"""
    serializer_class = SubscriptionHistorySerializer
    pagination_class = None

    def get_queryset(self):
        return SubscriptionHistory.objects.filter(user=self.request.user)


class SubscriptionOverviewView(APIView):
    """GET /api/v1/users/me/subscription/overview/"""

    def get(self, request):
        user = request.user
        billing_cycle = user.billing_cycle if user.plan == 'premium' else None
        price_key = billing_cycle or 'monthly'
        subtotal = _to_money(PLAN_PRICING.get(user.plan, PLAN_PRICING['free']).get(price_key, Decimal('0.00')))
        tax = _to_money(subtotal * TAX_RATE)
        total = _to_money(subtotal + tax)

        default_payment_method = PaymentMethod.objects.filter(user=user).order_by('-is_default', '-created_at').first()
        payment_method_data = None
        if default_payment_method:
            payment_method_data = {
                'id': default_payment_method.id,
                'type': default_payment_method.type,
                'display_name': default_payment_method.display_name,
                'last4': default_payment_method.last4,
                'brand': default_payment_method.brand,
                'is_default': default_payment_method.is_default,
                'created_at': default_payment_method.created_at,
            }

        payload = {
            'current_plan': user.plan,
            'plan_label': 'FinPremium Premium' if user.plan == 'premium' else 'FinPremium Free',
            'billing_cycle': billing_cycle,
            'renews_on': user.plan_expires_at,
            'billing_email': user.email,
            'autopay_enabled': user.plan == 'premium' and payment_method_data is not None,
            'default_payment_method': payment_method_data,
            'upcoming_invoice': {
                'subtotal': subtotal,
                'tax': tax,
                'total': total,
                'currency': user.currency,
                'due_date': user.plan_expires_at,
            },
        }
        serializer = SubscriptionOverviewSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.data)


class UpgradePlanView(APIView):
    """POST /api/v1/users/me/subscription/upgrade/"""

    def post(self, request):
        serializer = UpgradePlanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = request.user
        old_plan = user.plan

        # Determine event type
        plan_order = {'free': 0, 'premium': 1}
        if plan_order.get(data['plan'], 0) > plan_order.get(old_plan, 0):
            event = 'upgraded'
        elif plan_order.get(data['plan'], 0) < plan_order.get(old_plan, 0):
            event = 'downgraded'
        else:
            event = 'renewed'

        # Update user plan
        user.plan = data['plan']
        user.billing_cycle = data.get('billing_cycle')
        if data['plan'] == 'premium':
            from datetime import timedelta
            days = 365 if data.get('billing_cycle') == 'annual' else 30
            user.plan_expires_at = timezone.now() + timedelta(days=days)
        else:
            user.plan_expires_at = None
        user.save(update_fields=['plan', 'billing_cycle', 'plan_expires_at'])

        # Record history
        SubscriptionHistory.objects.create(
            user=user,
            event=event,
            from_plan=old_plan,
            to_plan=data['plan'],
            billing_cycle=data.get('billing_cycle'),
            payment_ref=data.get('payment_ref', ''),
        )

        return Response(UserSerializer(user).data)


class WorkspaceListCreateView(APIView):
    """GET/POST /api/v1/users/workspaces/"""

    def get(self, request):
        create_personal_workspace(request.user)
        memberships = (
            WorkspaceMembership.objects
            .select_related('workspace', 'user', 'workspace__owner')
            .filter(user=request.user, is_active=True)
            .order_by('-is_default', '-joined_at')
        )
        return Response(WorkspaceMembershipSerializer(memberships, many=True).data)

    def post(self, request):
        serializer = WorkspaceCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        workspace = Workspace.objects.create(
            name=serializer.validated_data['name'],
            owner=request.user,
        )
        WorkspaceMembership.objects.filter(user=request.user).update(is_default=False)
        membership = WorkspaceMembership.objects.create(
            workspace=workspace,
            user=request.user,
            role=WorkspaceRole.OWNER,
            is_default=True,
            is_active=True,
        )
        return Response(
            WorkspaceMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )


class WorkspaceSetDefaultView(APIView):
    """POST /api/v1/users/workspaces/<workspace_id>/set-default/"""

    def post(self, request, workspace_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)

        WorkspaceMembership.objects.filter(user=request.user).update(is_default=False)
        membership.is_default = True
        membership.save(update_fields=['is_default'])
        return Response({'detail': 'Default workspace updated.'})


class WorkspaceMembersView(APIView):
    """GET/POST /api/v1/users/workspaces/<workspace_id>/members/"""

    def get(self, request, workspace_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)

        members = (
            WorkspaceMembership.objects
            .select_related('workspace', 'user', 'workspace__owner')
            .filter(workspace_id=workspace_id, is_active=True)
            .order_by('-joined_at')
        )
        return Response(WorkspaceMembershipSerializer(members, many=True).data)

    def post(self, request, workspace_id):
        actor_membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not actor_membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if actor_membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = WorkspaceAddMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        invited_email = serializer.validated_data['email']
        if invited_email == request.user.email.lower():
            return Response({'detail': 'You are already in this workspace.'}, status=status.HTTP_400_BAD_REQUEST)

        invited_user = User.objects.filter(email__iexact=invited_email).first()
        if not invited_user:
            invitation, created = WorkspaceInvitation.objects.update_or_create(
                workspace_id=workspace_id,
                email=invited_email,
                status=WorkspaceInvitationStatus.PENDING,
                defaults={
                    'role': serializer.validated_data['role'],
                    'invited_by': request.user,
                },
            )
            try:
                from .tasks import send_workspace_invitation_email

                send_workspace_invitation_email.delay(str(invitation.id))
            except Exception as exc:
                logger.warning(
                    'Workspace invitation email dispatch failed (workspace_id=%s, email=%s, error=%s)',
                    workspace_id,
                    invited_email,
                    exc,
                )
                send_workspace_invitation_email(str(invitation.id))

            return Response(
                WorkspaceInvitationSerializer(invitation).data,
                status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
            )

        membership, created = WorkspaceMembership.objects.get_or_create(
            workspace_id=workspace_id,
            user=invited_user,
            defaults={
                'role': serializer.validated_data['role'],
                'is_default': False,
                'is_active': True,
            },
        )
        if not created:
            membership.role = serializer.validated_data['role']
            membership.is_active = True
            membership.save(update_fields=['role', 'is_active'])
        WorkspaceInvitation.objects.filter(
            workspace_id=workspace_id,
            email__iexact=invited_email,
            status=WorkspaceInvitationStatus.PENDING,
        ).update(
            status=WorkspaceInvitationStatus.ACCEPTED,
            accepted_by=invited_user,
            responded_at=timezone.now(),
        )

        return Response(
            WorkspaceMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class WorkspaceInvitationsView(APIView):
    """GET /api/v1/users/workspaces/<workspace_id>/invitations/"""

    def get(self, request, workspace_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get('status', WorkspaceInvitationStatus.PENDING)
        allowed_statuses = {
            WorkspaceInvitationStatus.PENDING,
            WorkspaceInvitationStatus.ACCEPTED,
            WorkspaceInvitationStatus.REVOKED,
            'all',
        }
        if status_filter not in allowed_statuses:
            return Response({'detail': 'Invalid invitation status filter.'}, status=status.HTTP_400_BAD_REQUEST)

        invitations = (
            WorkspaceInvitation.objects
            .select_related('workspace', 'invited_by', 'accepted_by')
            .filter(workspace_id=workspace_id)
            .order_by('-created_at', '-last_sent_at')
        )
        if status_filter != 'all':
            invitations = invitations.filter(status=status_filter)
        return Response(WorkspaceInvitationSerializer(invitations, many=True).data)


class MyWorkspaceInvitationsView(APIView):
    """GET /api/v1/users/me/workspace-invitations/"""

    def get(self, request):
        invitations = (
            WorkspaceInvitation.objects
            .select_related('workspace', 'invited_by', 'accepted_by')
            .filter(
                email__iexact=request.user.email,
                status=WorkspaceInvitationStatus.PENDING,
            )
            .order_by('-created_at', '-last_sent_at')
        )
        return Response(WorkspaceInvitationSerializer(invitations, many=True).data)


class MyWorkspaceInvitationAcceptView(APIView):
    """POST /api/v1/users/me/workspace-invitations/<invitation_id>/accept/"""

    def post(self, request, invitation_id):
        invitation = WorkspaceInvitation.objects.select_related('workspace').filter(
            id=invitation_id,
            email__iexact=request.user.email,
            status=WorkspaceInvitationStatus.PENDING,
        ).first()
        if not invitation:
            return Response({'detail': 'Invitation not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership = accept_workspace_invitation(invitation, request.user)
        return Response(WorkspaceMembershipSerializer(membership).data, status=status.HTTP_200_OK)


class WorkspaceInvitationDetailView(APIView):
    """DELETE /api/v1/users/workspaces/<workspace_id>/invitations/<invitation_id>/"""

    def delete(self, request, workspace_id, invitation_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        invitation = WorkspaceInvitation.objects.filter(
            workspace_id=workspace_id,
            id=invitation_id,
            status=WorkspaceInvitationStatus.PENDING,
        ).first()
        if not invitation:
            return Response({'detail': 'Invitation not found.'}, status=status.HTTP_404_NOT_FOUND)

        invitation.status = WorkspaceInvitationStatus.REVOKED
        invitation.responded_at = timezone.now()
        invitation.save(update_fields=['status', 'responded_at'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class WorkspaceInvitationResendView(APIView):
    """POST /api/v1/users/workspaces/<workspace_id>/invitations/<invitation_id>/resend/"""

    def post(self, request, workspace_id, invitation_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        invitation = WorkspaceInvitation.objects.filter(
            workspace_id=workspace_id,
            id=invitation_id,
            status=WorkspaceInvitationStatus.PENDING,
        ).first()
        if not invitation:
            return Response({'detail': 'Invitation not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            from .tasks import send_workspace_invitation_email

            send_workspace_invitation_email.delay(str(invitation.id))
        except Exception as exc:
            logger.warning(
                'Workspace invitation resend dispatch failed (workspace_id=%s, email=%s, error=%s)',
                workspace_id,
                invitation.email,
                exc,
            )
            send_workspace_invitation_email(str(invitation.id))

        invitation.refresh_from_db()
        return Response(WorkspaceInvitationSerializer(invitation).data, status=status.HTTP_200_OK)


class WorkspaceMemberDetailView(APIView):
    """PATCH/DELETE /api/v1/users/workspaces/<workspace_id>/members/<membership_id>/"""

    def _get_actor_membership(self, request, workspace_id):
        return WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()

    def _get_target_membership(self, workspace_id, membership_id):
        return WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            id=membership_id,
            is_active=True,
        ).first()

    def patch(self, request, workspace_id, membership_id):
        actor_membership = self._get_actor_membership(request, workspace_id)
        if not actor_membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if actor_membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        target_membership = self._get_target_membership(workspace_id, membership_id)
        if not target_membership:
            return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)
        if target_membership.role == WorkspaceRole.OWNER:
            return Response({'detail': 'Owner role cannot be changed.'}, status=status.HTTP_400_BAD_REQUEST)
        if target_membership.user_id == request.user.id:
            return Response({'detail': 'Cannot change your own role.'}, status=status.HTTP_400_BAD_REQUEST)
        if actor_membership.role == WorkspaceRole.ADMIN:
            if target_membership.role != WorkspaceRole.MEMBER:
                return Response({'detail': 'Admins can only manage members.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = WorkspaceUpdateMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_role = serializer.validated_data['role']
        if actor_membership.role == WorkspaceRole.ADMIN and new_role != WorkspaceRole.MEMBER:
            return Response({'detail': 'Admins cannot assign admin role.'}, status=status.HTTP_403_FORBIDDEN)

        target_membership.role = new_role
        target_membership.save(update_fields=['role'])
        return Response(WorkspaceMembershipSerializer(target_membership).data)

    def delete(self, request, workspace_id, membership_id):
        actor_membership = self._get_actor_membership(request, workspace_id)
        if not actor_membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if actor_membership.role not in [WorkspaceRole.OWNER, WorkspaceRole.ADMIN]:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        target_membership = self._get_target_membership(workspace_id, membership_id)
        if not target_membership:
            return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)
        if target_membership.role == WorkspaceRole.OWNER:
            return Response({'detail': 'Owner cannot be removed.'}, status=status.HTTP_400_BAD_REQUEST)
        if target_membership.user_id == request.user.id:
            return Response({'detail': 'Cannot remove yourself.'}, status=status.HTTP_400_BAD_REQUEST)
        if actor_membership.role == WorkspaceRole.ADMIN and target_membership.role != WorkspaceRole.MEMBER:
            return Response({'detail': 'Admins can only manage members.'}, status=status.HTTP_403_FORBIDDEN)

        target_user_id = target_membership.user_id
        target_membership.is_active = False
        target_membership.is_default = False
        target_membership.save(update_fields=['is_active', 'is_default'])

        replacement_default = (
            WorkspaceMembership.objects
            .filter(user_id=target_user_id, is_active=True)
            .order_by('-is_default', '-joined_at')
            .first()
        )
        if replacement_default and not replacement_default.is_default:
            replacement_default.is_default = True
            replacement_default.save(update_fields=['is_default'])

        return Response(status=status.HTTP_204_NO_CONTENT)


class WorkspaceLeaveView(APIView):
    """POST /api/v1/users/workspaces/<workspace_id>/leave/"""

    def post(self, request, workspace_id):
        membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).first()
        if not membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if membership.role == WorkspaceRole.OWNER:
            return Response(
                {'detail': 'Owner cannot leave workspace. Transfer ownership or delete workspace first.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership.is_active = False
        membership.is_default = False
        membership.save(update_fields=['is_active', 'is_default'])
        _ensure_user_has_default_workspace(request.user)
        return Response({'detail': 'Left workspace successfully.'})


class WorkspaceTransferOwnershipView(APIView):
    """POST /api/v1/users/workspaces/<workspace_id>/transfer-ownership/"""

    def post(self, request, workspace_id):
        owner_membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).select_related('workspace').first()
        if not owner_membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if owner_membership.role != WorkspaceRole.OWNER:
            return Response({'detail': 'Only owner can transfer ownership.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = WorkspaceTransferOwnershipSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            id=serializer.validated_data['membership_id'],
            is_active=True,
        ).select_related('workspace', 'user', 'workspace__owner').first()
        if not target_membership:
            return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)
        if target_membership.user_id == request.user.id:
            return Response({'detail': 'Cannot transfer ownership to yourself.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            workspace = owner_membership.workspace
            workspace.owner = target_membership.user
            workspace.save(update_fields=['owner'])

            owner_membership.role = WorkspaceRole.ADMIN
            owner_membership.save(update_fields=['role'])

            target_membership.role = WorkspaceRole.OWNER
            target_membership.save(update_fields=['role'])

        target_membership.refresh_from_db()
        return Response({
            'detail': 'Ownership transferred successfully.',
            'membership': WorkspaceMembershipSerializer(target_membership).data,
        })


class WorkspaceDeleteView(APIView):
    """DELETE /api/v1/users/workspaces/<workspace_id>/"""

    def delete(self, request, workspace_id):
        owner_membership = WorkspaceMembership.objects.filter(
            workspace_id=workspace_id,
            user=request.user,
            is_active=True,
        ).select_related('workspace').first()
        if not owner_membership:
            return Response({'detail': 'Workspace not found.'}, status=status.HTTP_404_NOT_FOUND)
        if owner_membership.role != WorkspaceRole.OWNER:
            return Response({'detail': 'Only owner can delete workspace.'}, status=status.HTTP_403_FORBIDDEN)

        workspace = owner_membership.workspace
        member_ids = list(
            WorkspaceMembership.objects
            .filter(workspace=workspace, is_active=True)
            .values_list('user_id', flat=True)
            .distinct()
        )

        workspace.delete()

        users_by_id = User.objects.in_bulk(member_ids)
        for user_id in member_ids:
            user = users_by_id.get(user_id)
            if user is not None:
                _ensure_user_has_default_workspace(user)

        return Response(status=status.HTTP_204_NO_CONTENT)
