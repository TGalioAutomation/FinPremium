from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import (
    UserSettings,
    OnboardingProgress,
    UserSession,
    SubscriptionHistory,
    Workspace,
    WorkspaceMembership,
    WorkspaceInvitation,
)
from .workspaces import create_personal_workspace

User = get_user_model()


# ── Auth ──────────────────────────────────────────────────────────────────────

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'full_name', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password2': 'Passwords do not match.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        # Auto-create related records
        UserSettings.objects.create(user=user)
        OnboardingProgress.objects.create(user=user)
        create_personal_workspace(user)
        return user


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password2 = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['new_password'] != data['new_password2']:
            raise serializers.ValidationError({'new_password2': 'Passwords do not match.'})
        return data

    def validate_current_password(self, value):
        if not self.context['request'].user.check_password(value):
            raise serializers.ValidationError('Current password is incorrect.')
        return value


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])


# ── User Profile ──────────────────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False)
    is_premium = serializers.BooleanField(read_only=True)
    active_workspace_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'phone_number', 'bio',
            'avatar', 'plan', 'billing_cycle', 'plan_expires_at',
            'currency', 'language', 'timezone',
            'two_factor_enabled', 'is_premium',
            'active_workspace_id',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'plan', 'billing_cycle', 'plan_expires_at',
            'two_factor_enabled', 'is_premium', 'created_at', 'updated_at',
        ]

    def get_active_workspace_id(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.id == obj.id:
            from .workspaces import get_active_workspace
            workspace = get_active_workspace(request)
            return str(workspace.id) if workspace else None

        # Fallback for unauthenticated contexts (e.g. login/register response serialization).
        default_membership = (
            obj.workspace_memberships
            .filter(is_active=True, is_default=True)
            .select_related('workspace')
            .first()
        )
        if default_membership:
            return str(default_membership.workspace_id)

        membership = (
            obj.workspace_memberships
            .filter(is_active=True)
            .select_related('workspace')
            .order_by('-joined_at')
            .first()
        )
        return str(membership.workspace_id) if membership else None


class UserSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSettings
        exclude = ['user', 'updated_at']


class OnboardingProgressSerializer(serializers.ModelSerializer):
    is_complete = serializers.BooleanField(read_only=True)

    class Meta:
        model = OnboardingProgress
        exclude = ['user']
        read_only_fields = ['is_complete', 'completed_at', 'updated_at']


# ── Sessions ──────────────────────────────────────────────────────────────────

class UserSessionSerializer(serializers.ModelSerializer):
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = UserSession
        fields = [
            'id', 'device_name', 'ip_address', 'last_active',
            'created_at', 'expires_at', 'is_active',
        ]
        read_only_fields = fields


# ── Subscription ──────────────────────────────────────────────────────────────

class SubscriptionHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionHistory
        exclude = ['user']
        read_only_fields = ['id', 'created_at']


class BillingPaymentMethodSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    type = serializers.CharField()
    display_name = serializers.CharField()
    last4 = serializers.CharField(allow_blank=True)
    brand = serializers.CharField(allow_blank=True)
    is_default = serializers.BooleanField()
    created_at = serializers.DateTimeField()


class UpcomingInvoiceSerializer(serializers.Serializer):
    subtotal = serializers.DecimalField(max_digits=8, decimal_places=2)
    tax = serializers.DecimalField(max_digits=8, decimal_places=2)
    total = serializers.DecimalField(max_digits=8, decimal_places=2)
    currency = serializers.CharField()
    due_date = serializers.DateTimeField(allow_null=True)


class SubscriptionOverviewSerializer(serializers.Serializer):
    current_plan = serializers.ChoiceField(choices=['free', 'premium'])
    plan_label = serializers.CharField()
    billing_cycle = serializers.ChoiceField(choices=['monthly', 'annual'], allow_null=True, required=False)
    renews_on = serializers.DateTimeField(allow_null=True)
    billing_email = serializers.EmailField()
    autopay_enabled = serializers.BooleanField()
    default_payment_method = BillingPaymentMethodSerializer(allow_null=True, required=False)
    upcoming_invoice = UpcomingInvoiceSerializer()


class UpgradePlanSerializer(serializers.Serializer):
    plan = serializers.ChoiceField(choices=['free', 'premium'])
    billing_cycle = serializers.ChoiceField(choices=['monthly', 'annual'], required=False)
    payment_ref = serializers.CharField(required=False, allow_blank=True)


class WorkspaceSerializer(serializers.ModelSerializer):
    owner_email = serializers.EmailField(source='owner.email', read_only=True)

    class Meta:
        model = Workspace
        fields = ['id', 'name', 'owner', 'owner_email', 'created_at', 'updated_at']
        read_only_fields = ['id', 'owner', 'owner_email', 'created_at', 'updated_at']


class WorkspaceMembershipSerializer(serializers.ModelSerializer):
    workspace = WorkspaceSerializer(read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = WorkspaceMembership
        fields = [
            'id',
            'workspace',
            'user',
            'user_email',
            'user_name',
            'role',
            'is_default',
            'is_active',
            'joined_at',
        ]
        read_only_fields = fields


class WorkspaceInvitationSerializer(serializers.ModelSerializer):
    workspace = WorkspaceSerializer(read_only=True)
    invited_by_email = serializers.EmailField(source='invited_by.email', read_only=True)
    accepted_by_email = serializers.EmailField(source='accepted_by.email', read_only=True)

    class Meta:
        model = WorkspaceInvitation
        fields = [
            'id',
            'workspace',
            'email',
            'role',
            'status',
            'invited_by',
            'invited_by_email',
            'accepted_by',
            'accepted_by_email',
            'created_at',
            'last_sent_at',
            'responded_at',
        ]
        read_only_fields = fields


class WorkspaceCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)


class WorkspaceAddMemberSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=['admin', 'member'], default='member')

    def validate_email(self, value):
        return value.strip().lower()


class WorkspaceUpdateMemberSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=['admin', 'member'])


class WorkspaceTransferOwnershipSerializer(serializers.Serializer):
    membership_id = serializers.UUIDField()
