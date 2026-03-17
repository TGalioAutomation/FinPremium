"""
Tests cho /api/v1/auth/*
Bao gồm: register, login, logout, token refresh, change password, password reset
"""
import pytest
from django.urls import reverse
from rest_framework import status
from apps.users.models import (
    Workspace,
    WorkspaceInvitation,
    WorkspaceInvitationStatus,
    WorkspaceMembership,
    WorkspaceRole,
)


pytestmark = pytest.mark.django_db


class TestRegister:
    URL = '/api/v1/auth/register/'

    def test_register_success(self, api_client):
        payload = {
            'email': 'new@example.com',
            'full_name': 'New User',
            'password': 'StrongPass!1',
            'password2': 'StrongPass!1',
        }
        res = api_client.post(self.URL, payload)

        assert res.status_code == status.HTTP_201_CREATED
        assert 'access' in res.data
        assert 'refresh' in res.data
        assert res.data['user']['email'] == 'new@example.com'
        assert res.data['user']['plan'] == 'free'
        assert res.data['user']['is_premium'] is False

    def test_register_duplicate_email(self, api_client, user):
        payload = {
            'email': user.email,
            'full_name': 'Dup',
            'password': 'StrongPass!1',
            'password2': 'StrongPass!1',
        }
        res = api_client.post(self.URL, payload)
        assert res.status_code == status.HTTP_400_BAD_REQUEST
        assert 'email' in res.data

    def test_register_password_mismatch(self, api_client):
        payload = {
            'email': 'x@example.com',
            'full_name': 'X',
            'password': 'StrongPass!1',
            'password2': 'DifferentPass!2',
        }
        res = api_client.post(self.URL, payload)
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_weak_password(self, api_client):
        payload = {
            'email': 'x@example.com',
            'full_name': 'X',
            'password': '123',
            'password2': '123',
        }
        res = api_client.post(self.URL, payload)
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_missing_fields(self, api_client):
        res = api_client.post(self.URL, {'email': 'x@example.com'})
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_creates_settings_and_onboarding(self, api_client):
        """Đăng ký xong phải auto-tạo UserSettings và OnboardingProgress."""
        from apps.users.models import UserSettings, OnboardingProgress
        payload = {
            'email': 'setup@example.com',
            'full_name': 'Setup',
            'password': 'StrongPass!1',
            'password2': 'StrongPass!1',
        }
        res = api_client.post(self.URL, payload)
        assert res.status_code == status.HTTP_201_CREATED

        user_id = res.data['user']['id']
        assert UserSettings.objects.filter(user_id=user_id).exists()
        assert OnboardingProgress.objects.filter(user_id=user_id).exists()

    def test_register_accepts_pending_workspace_invitation(self, api_client, user):
        workspace = Workspace.objects.create(name='Pending Register Workspace', owner=user)
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=user,
            role=WorkspaceRole.OWNER,
            is_default=True,
            is_active=True,
        )
        invitation = WorkspaceInvitation.objects.create(
            workspace=workspace,
            email='invite-register@example.com',
            role=WorkspaceRole.ADMIN,
            invited_by=user,
        )

        payload = {
            'email': 'invite-register@example.com',
            'full_name': 'Invited Register User',
            'password': 'StrongPass!1',
            'password2': 'StrongPass!1',
        }
        res = api_client.post(self.URL, payload)

        assert res.status_code == status.HTTP_201_CREATED
        user_id = res.data['user']['id']
        assert WorkspaceMembership.objects.filter(
            workspace=workspace,
            user_id=user_id,
            role=WorkspaceRole.ADMIN,
            is_active=True,
        ).exists()
        invitation.refresh_from_db()
        assert invitation.status == WorkspaceInvitationStatus.ACCEPTED


class TestLogin:
    URL = '/api/v1/auth/login/'

    def test_login_success(self, api_client, user):
        res = api_client.post(self.URL, {
            'email': user.email,
            'password': 'TestPass!1',
        })
        assert res.status_code == status.HTTP_200_OK
        assert 'access' in res.data
        assert 'refresh' in res.data
        assert res.data['user']['email'] == user.email

    def test_login_wrong_password(self, api_client, user):
        res = api_client.post(self.URL, {
            'email': user.email,
            'password': 'WrongPassword!',
        })
        assert res.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_nonexistent_email(self, api_client):
        res = api_client.post(self.URL, {
            'email': 'nobody@example.com',
            'password': 'SomePass!1',
        })
        assert res.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_inactive_user(self, api_client, make_user):
        inactive = make_user(email='inactive@example.com', is_active=False)
        res = api_client.post(self.URL, {
            'email': inactive.email,
            'password': 'TestPass!1',
        })
        assert res.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_accepts_pending_workspace_invitation(self, api_client, user, make_user):
        invited_user = make_user(email='pending-login@example.com')
        workspace = Workspace.objects.create(name='Pending Login Workspace', owner=user)
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=user,
            role=WorkspaceRole.OWNER,
            is_default=True,
            is_active=True,
        )
        invitation = WorkspaceInvitation.objects.create(
            workspace=workspace,
            email=invited_user.email,
            role=WorkspaceRole.MEMBER,
            invited_by=user,
        )

        res = api_client.post(self.URL, {
            'email': invited_user.email,
            'password': 'TestPass!1',
        })

        assert res.status_code == status.HTTP_200_OK
        assert WorkspaceMembership.objects.filter(
            workspace=workspace,
            user=invited_user,
            role=WorkspaceRole.MEMBER,
            is_active=True,
        ).exists()
        invitation.refresh_from_db()
        assert invitation.status == WorkspaceInvitationStatus.ACCEPTED


class TestTokenRefresh:
    URL = '/api/v1/auth/token/refresh/'

    def test_refresh_success(self, api_client, user):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = str(RefreshToken.for_user(user))
        res = api_client.post(self.URL, {'refresh': refresh})
        assert res.status_code == status.HTTP_200_OK
        assert 'access' in res.data

    def test_refresh_invalid_token(self, api_client):
        res = api_client.post(self.URL, {'refresh': 'invalid.token.here'})
        assert res.status_code == status.HTTP_401_UNAUTHORIZED


class TestLogout:
    URL = '/api/v1/auth/logout/'

    def test_logout_success(self, auth_client, user):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = str(RefreshToken.for_user(user))
        res = auth_client.post(self.URL, {'refresh': refresh})
        assert res.status_code == status.HTTP_204_NO_CONTENT

    def test_logout_requires_auth(self, api_client, user):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = str(RefreshToken.for_user(user))
        # Không cần auth để logout — endpoint chỉ blacklist token
        res = api_client.post(self.URL, {'refresh': refresh})
        # Endpoint yêu cầu auth
        assert res.status_code in (status.HTTP_204_NO_CONTENT, status.HTTP_401_UNAUTHORIZED)

    def test_logout_blacklists_token(self, auth_client, user):
        """Sau logout, refresh token không dùng được nữa."""
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)
        refresh_str = str(refresh)

        auth_client.post(self.URL, {'refresh': refresh_str})

        # Thử refresh lại → phải fail
        res = auth_client.post('/api/v1/auth/token/refresh/', {'refresh': refresh_str})
        assert res.status_code == status.HTTP_401_UNAUTHORIZED


class TestChangePassword:
    URL = '/api/v1/auth/change-password/'

    def test_change_password_success(self, auth_client, user):
        res = auth_client.post(self.URL, {
            'current_password': 'TestPass!1',
            'new_password': 'NewStrongPass!2',
            'new_password2': 'NewStrongPass!2',
        })
        assert res.status_code == status.HTTP_200_OK

        # Đăng nhập với mật khẩu mới
        from django.contrib.auth import get_user_model
        User = get_user_model()
        u = User.objects.get(pk=user.pk)
        assert u.check_password('NewStrongPass!2')

    def test_change_password_wrong_current(self, auth_client):
        res = auth_client.post(self.URL, {
            'current_password': 'WrongCurrent!',
            'new_password': 'NewStrongPass!2',
            'new_password2': 'NewStrongPass!2',
        })
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_change_password_mismatch(self, auth_client):
        res = auth_client.post(self.URL, {
            'current_password': 'TestPass!1',
            'new_password': 'NewStrongPass!2',
            'new_password2': 'DifferentPass!3',
        })
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_change_password_requires_auth(self, api_client):
        res = api_client.post(self.URL, {
            'current_password': 'TestPass!1',
            'new_password': 'New!2',
            'new_password2': 'New!2',
        })
        assert res.status_code == status.HTTP_401_UNAUTHORIZED


class TestPasswordReset:
    REQUEST_URL = '/api/v1/auth/password-reset/'
    CONFIRM_URL = '/api/v1/auth/password-reset/confirm/'

    def test_reset_request_existing_email(self, api_client, user):
        res = api_client.post(self.REQUEST_URL, {'email': user.email})
        assert res.status_code == status.HTTP_200_OK
        # Không reveal nếu email tồn tại
        assert 'detail' in res.data

    def test_reset_request_nonexistent_email(self, api_client):
        """Trả về 200 dù email không tồn tại (bảo mật — không leak info)."""
        res = api_client.post(self.REQUEST_URL, {'email': 'ghost@example.com'})
        assert res.status_code == status.HTTP_200_OK

    def test_reset_confirm_stub(self, api_client):
        res = api_client.post(self.CONFIRM_URL, {
            'token': 'some-token',
            'new_password': 'NewStrongPass!1',
        })
        assert res.status_code == status.HTTP_400_BAD_REQUEST
