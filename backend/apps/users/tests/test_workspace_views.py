from datetime import timedelta
import pytest
from django.utils import timezone
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import (
    Workspace,
    WorkspaceInvitation,
    WorkspaceInvitationStatus,
    WorkspaceMembership,
    WorkspaceRole,
)


@pytest.mark.django_db
class TestWorkspaceViews:
    def test_list_workspaces_auto_creates_personal_workspace(self, auth_client, user):
        url = reverse('workspace-list-create')
        response = auth_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
        assert response.data[0]['user_email'] == user.email

        membership = WorkspaceMembership.objects.filter(user=user, is_default=True).first()
        assert membership is not None

    def test_list_workspaces_repairs_missing_default_without_creating_duplicate_workspace(self, auth_client, user):
        url = reverse('workspace-list-create')
        initial_response = auth_client.get(url)

        assert initial_response.status_code == status.HTTP_200_OK
        existing_workspace_ids = {
            item['workspace']['id']
            for item in initial_response.data
        }

        WorkspaceMembership.objects.filter(user=user, is_active=True).update(is_default=False)
        workspace_count_before = Workspace.objects.count()

        repaired_response = auth_client.get(url)

        assert repaired_response.status_code == status.HTTP_200_OK
        assert Workspace.objects.count() == workspace_count_before
        assert {
            item['workspace']['id']
            for item in repaired_response.data
        } == existing_workspace_ids
        assert WorkspaceMembership.objects.filter(user=user, is_active=True, is_default=True).count() == 1

    def test_create_workspace_sets_default(self, auth_client, user):
        url = reverse('workspace-list-create')
        response = auth_client.post(url, {'name': 'Team Finance'})

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['workspace']['name'] == 'Team Finance'
        assert response.data['is_default'] is True

        defaults = WorkspaceMembership.objects.filter(user=user, is_default=True)
        assert defaults.count() == 1

    def test_add_member_to_workspace(self, auth_client, user, other_user):
        create_url = reverse('workspace-list-create')
        create_res = auth_client.post(create_url, {'name': 'Shared Finance'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        add_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})

        assert add_res.status_code in [status.HTTP_201_CREATED, status.HTTP_200_OK]
        assert add_res.data['user_email'] == other_user.email

    def test_invite_unknown_email_creates_pending_invitation(self, auth_client):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Invite Team'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        invite_res = auth_client.post(members_url, {'email': 'new-member@example.com', 'role': 'admin'})

        assert invite_res.status_code == status.HTTP_201_CREATED
        assert invite_res.data['email'] == 'new-member@example.com'
        assert invite_res.data['status'] == WorkspaceInvitationStatus.PENDING

        invitation = WorkspaceInvitation.objects.get(workspace_id=workspace_id, email='new-member@example.com')
        assert invitation.role == WorkspaceRole.ADMIN

        list_res = auth_client.get(reverse('workspace-invitations', kwargs={'workspace_id': workspace_id}))
        assert list_res.status_code == status.HTTP_200_OK
        assert [row['email'] for row in list_res.data] == ['new-member@example.com']

    def test_owner_can_revoke_pending_invitation(self, auth_client):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Invite Revoke Team'})
        workspace_id = create_res.data['workspace']['id']

        invite_res = auth_client.post(
            reverse('workspace-members', kwargs={'workspace_id': workspace_id}),
            {'email': 'revoke-me@example.com', 'role': 'member'},
        )
        invitation_id = invite_res.data['id']

        revoke_res = auth_client.delete(
            reverse(
                'workspace-invitation-detail',
                kwargs={'workspace_id': workspace_id, 'invitation_id': invitation_id},
            )
        )

        assert revoke_res.status_code == status.HTTP_204_NO_CONTENT
        invitation = WorkspaceInvitation.objects.get(id=invitation_id)
        assert invitation.status == WorkspaceInvitationStatus.REVOKED

    def test_owner_can_resend_pending_invitation(self, auth_client):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Invite Resend Team'})
        workspace_id = create_res.data['workspace']['id']

        invitation = WorkspaceInvitation.objects.create(
            workspace_id=workspace_id,
            email='resend-me@example.com',
            role=WorkspaceRole.MEMBER,
            invited_by_id=create_res.data['user'],
            last_sent_at=timezone.now() - timedelta(days=2),
        )

        resend_res = auth_client.post(
            reverse(
                'workspace-invitation-resend',
                kwargs={'workspace_id': workspace_id, 'invitation_id': invitation.id},
            )
        )

        assert resend_res.status_code == status.HTTP_200_OK
        invitation.refresh_from_db()
        assert invitation.last_sent_at.date() == timezone.now().date()

    def test_owner_can_list_invitation_activity(self, auth_client, other_user):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Invite Activity Team'})
        workspace_id = create_res.data['workspace']['id']

        WorkspaceInvitation.objects.create(
            workspace_id=workspace_id,
            email='accepted@example.com',
            role=WorkspaceRole.ADMIN,
            invited_by_id=create_res.data['user'],
            accepted_by=other_user,
            status=WorkspaceInvitationStatus.ACCEPTED,
            responded_at=timezone.now(),
        )
        WorkspaceInvitation.objects.create(
            workspace_id=workspace_id,
            email='revoked@example.com',
            role=WorkspaceRole.MEMBER,
            invited_by_id=create_res.data['user'],
            status=WorkspaceInvitationStatus.REVOKED,
            responded_at=timezone.now(),
        )

        list_res = auth_client.get(
            reverse('workspace-invitations', kwargs={'workspace_id': workspace_id}),
            {'status': 'all'},
        )

        assert list_res.status_code == status.HTTP_200_OK
        assert {row['status'] for row in list_res.data} == {
            WorkspaceInvitationStatus.ACCEPTED,
            WorkspaceInvitationStatus.REVOKED,
        }

    def test_owner_can_update_member_role(self, auth_client, user, other_user):
        create_url = reverse('workspace-list-create')
        create_res = auth_client.post(create_url, {'name': 'Team Ops'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        add_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})
        membership_id = add_res.data['id']

        detail_url = reverse('workspace-member-detail', kwargs={'workspace_id': workspace_id, 'membership_id': membership_id})
        patch_res = auth_client.patch(detail_url, {'role': 'admin'}, format='json')

        assert patch_res.status_code == status.HTTP_200_OK
        assert patch_res.data['role'] == 'admin'

    def test_owner_can_remove_member(self, auth_client, user, other_user):
        create_url = reverse('workspace-list-create')
        create_res = auth_client.post(create_url, {'name': 'Team Remove'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        add_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})
        membership_id = add_res.data['id']

        detail_url = reverse('workspace-member-detail', kwargs={'workspace_id': workspace_id, 'membership_id': membership_id})
        delete_res = auth_client.delete(detail_url)

        assert delete_res.status_code == status.HTTP_204_NO_CONTENT
        removed = WorkspaceMembership.objects.get(id=membership_id)
        assert removed.is_active is False

    def test_admin_cannot_assign_admin_role(self, auth_client, user, other_user, make_user):
        create_url = reverse('workspace-list-create')
        create_res = auth_client.post(create_url, {'name': 'Team Guard'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        admin_user = make_user(email='workspace-admin@example.com')
        auth_client.post(members_url, {'email': admin_user.email, 'role': 'admin'})
        member_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})
        member_id = member_res.data['id']

        admin_client = APIClient()
        admin_refresh = RefreshToken.for_user(admin_user)
        admin_client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_refresh.access_token}')

        detail_url = reverse('workspace-member-detail', kwargs={'workspace_id': workspace_id, 'membership_id': member_id})
        patch_res = admin_client.patch(detail_url, {'role': 'admin'}, format='json')

        assert patch_res.status_code == status.HTTP_403_FORBIDDEN

    def test_member_can_leave_workspace(self, auth_client, user, other_user):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Team Leave'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        add_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})
        membership_id = add_res.data['id']

        member_client = APIClient()
        member_refresh = RefreshToken.for_user(other_user)
        member_client.credentials(HTTP_AUTHORIZATION=f'Bearer {member_refresh.access_token}')

        leave_url = reverse('workspace-leave', kwargs={'workspace_id': workspace_id})
        leave_res = member_client.post(leave_url)
        assert leave_res.status_code == status.HTTP_200_OK

        left_membership = WorkspaceMembership.objects.get(id=membership_id)
        assert left_membership.is_active is False
        assert left_membership.is_default is False
        assert WorkspaceMembership.objects.filter(user=other_user, is_active=True, is_default=True).exists()

    def test_owner_cannot_leave_workspace(self, auth_client):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Owner Team'})
        workspace_id = create_res.data['workspace']['id']

        leave_url = reverse('workspace-leave', kwargs={'workspace_id': workspace_id})
        leave_res = auth_client.post(leave_url)
        assert leave_res.status_code == status.HTTP_400_BAD_REQUEST

    def test_owner_can_transfer_ownership(self, auth_client, user, other_user):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Team Transfer'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        add_res = auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})
        target_membership_id = add_res.data['id']

        transfer_url = reverse('workspace-transfer-ownership', kwargs={'workspace_id': workspace_id})
        transfer_res = auth_client.post(transfer_url, {'membership_id': target_membership_id}, format='json')
        assert transfer_res.status_code == status.HTTP_200_OK

        workspace = Workspace.objects.get(id=workspace_id)
        assert workspace.owner_id == other_user.id
        assert WorkspaceMembership.objects.get(workspace_id=workspace_id, user=user).role == WorkspaceRole.ADMIN
        assert WorkspaceMembership.objects.get(id=target_membership_id).role == WorkspaceRole.OWNER

    def test_owner_can_delete_workspace_and_members_keep_default(self, auth_client, user, other_user):
        create_res = auth_client.post(reverse('workspace-list-create'), {'name': 'Team Delete'})
        workspace_id = create_res.data['workspace']['id']

        members_url = reverse('workspace-members', kwargs={'workspace_id': workspace_id})
        auth_client.post(members_url, {'email': other_user.email, 'role': 'member'})

        delete_url = reverse('workspace-delete', kwargs={'workspace_id': workspace_id})
        delete_res = auth_client.delete(delete_url)
        assert delete_res.status_code == status.HTTP_204_NO_CONTENT

        assert Workspace.objects.filter(id=workspace_id).exists() is False
        assert WorkspaceMembership.objects.filter(user=user, is_active=True, is_default=True).exists()
        assert WorkspaceMembership.objects.filter(user=other_user, is_active=True, is_default=True).exists()
