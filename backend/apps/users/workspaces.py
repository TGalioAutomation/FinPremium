from __future__ import annotations

from django.db import transaction
from django.utils import timezone as django_timezone

from .models import (
    Workspace,
    WorkspaceInvitation,
    WorkspaceInvitationStatus,
    WorkspaceMembership,
    WorkspaceRole,
    User,
)


def create_personal_workspace(user: User) -> Workspace:
    """
    Ensure each user has a default personal workspace.
    Safe to call multiple times.
    """
    membership = (
        WorkspaceMembership.objects
        .select_related('workspace')
        .filter(user=user, is_active=True, is_default=True)
        .first()
    )
    if membership:
        return membership.workspace

    fallback_membership = (
        WorkspaceMembership.objects
        .select_related('workspace')
        .filter(user=user, is_active=True)
        .order_by('-is_default', 'joined_at')
        .first()
    )
    if fallback_membership:
        WorkspaceMembership.objects.filter(user=user, is_default=True).update(is_default=False)
        fallback_membership.is_default = True
        fallback_membership.save(update_fields=['is_default'])
        return fallback_membership.workspace

    with transaction.atomic():
        workspace = Workspace.objects.create(
            name=f'{user.full_name or user.email} Workspace',
            owner=user,
        )
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=user,
            role=WorkspaceRole.OWNER,
            is_default=True,
            is_active=True,
        )
        return workspace


def get_active_workspace(request) -> Workspace | None:
    """
    Resolve active workspace from header/query, then default membership.
    """
    user = request.user
    requested_workspace_id = (
        request.headers.get('X-Workspace-ID')
        or request.query_params.get('workspace_id')
    )

    memberships = (
        WorkspaceMembership.objects
        .select_related('workspace')
        .filter(user=user, is_active=True)
    )

    if requested_workspace_id:
        requested = memberships.filter(workspace_id=requested_workspace_id).first()
        if requested:
            return requested.workspace

    default_membership = memberships.order_by('-is_default', 'joined_at').first()
    if default_membership:
        return default_membership.workspace

    return create_personal_workspace(user)


def accept_workspace_invitation(invitation: WorkspaceInvitation, user: User) -> WorkspaceMembership:
    with transaction.atomic():
        membership, created = WorkspaceMembership.objects.get_or_create(
            workspace=invitation.workspace,
            user=user,
            defaults={
                'role': invitation.role,
                'is_default': False,
                'is_active': True,
            },
        )
        if not created:
            update_fields: list[str] = []
            if not membership.is_active:
                membership.is_active = True
                update_fields.append('is_active')
            if (
                invitation.role == WorkspaceRole.ADMIN
                and membership.role == WorkspaceRole.MEMBER
            ):
                membership.role = WorkspaceRole.ADMIN
                update_fields.append('role')
            if update_fields:
                membership.save(update_fields=update_fields)

        invitation.status = WorkspaceInvitationStatus.ACCEPTED
        invitation.accepted_by = user
        invitation.responded_at = django_timezone.now()
        invitation.save(update_fields=['status', 'accepted_by', 'responded_at'])
        return membership


def accept_pending_workspace_invitations(user: User) -> list[WorkspaceMembership]:
    """
    Accept every pending invitation addressed to this user's email.
    Called on register/login so invited users are joined automatically.
    """
    invitations = (
        WorkspaceInvitation.objects
        .select_related('workspace')
        .filter(email__iexact=user.email, status=WorkspaceInvitationStatus.PENDING)
    )
    memberships: list[WorkspaceMembership] = []
    for invitation in invitations:
        memberships.append(accept_workspace_invitation(invitation, user))
    return memberships


def require_workspace_member(workspace: Workspace, user: User) -> WorkspaceMembership:
    membership = WorkspaceMembership.objects.filter(
        workspace=workspace,
        user=user,
        is_active=True,
    ).first()
    if not membership:
        raise PermissionError('User is not a member of this workspace.')
    return membership
