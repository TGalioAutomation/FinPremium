import pytest
from unittest.mock import patch
from apps.users.models import User, Workspace, WorkspaceInvitation
from apps.users.tasks import send_password_reset_email, send_workspace_invitation_email

@pytest.mark.django_db
class TestUserTasks:
    def test_send_password_reset_email_success(self, db):
        user = User.objects.create(email='test@example.com', full_name='Test User')
        
        with patch('apps.users.tasks.send_mail') as mock_send:
            result = send_password_reset_email(user.id, "dummy_token")
            
            assert result['status'] == 'success'
            assert result['email'] == 'test@example.com'
            mock_send.assert_called_once()
            
    def test_send_password_reset_email_user_not_found(self, db):
        import uuid
        result = send_password_reset_email(uuid.uuid4(), "dummy_token")
        
        assert result['status'] == 'failed'
        assert result['error'] == 'User not found'

    def test_send_workspace_invitation_email_success(self, db):
        owner = User.objects.create_user(
            email='owner@example.com',
            full_name='Owner User',
            password='TestPass!1',
        )
        workspace = Workspace.objects.create(name='Invite Task Workspace', owner=owner)
        invitation = WorkspaceInvitation.objects.create(
            workspace=workspace,
            email='invitee@example.com',
            role='member',
            invited_by=owner,
        )

        with patch('apps.users.tasks.send_mail') as mock_send:
            result = send_workspace_invitation_email(invitation.id)

            assert result['status'] == 'success'
            assert result['email'] == 'invitee@example.com'
            mock_send.assert_called_once()
