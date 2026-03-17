"""
Tests cho /api/v1/users/*
Bao gồm: me, settings, onboarding, sessions, subscription
"""
import pytest
from datetime import timedelta
from django.utils import timezone
from rest_framework import status

pytestmark = pytest.mark.django_db


class TestMe:
    URL = '/api/v1/users/me/'
    DELETE_URL = '/api/v1/users/me/delete/'

    def test_get_me(self, auth_client, user):
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data['email'] == user.email
        assert res.data['full_name'] == user.full_name
        assert res.data['plan'] == 'free'
        assert res.data['is_premium'] is False
        # Sensitive fields không được expose
        assert 'password' not in res.data
        assert 'two_factor_secret' not in res.data

    def test_get_me_premium(self, other_client, premium_user):
        """Premium user có is_premium=True."""
        from rest_framework_simplejwt.tokens import RefreshToken
        from rest_framework.test import APIClient
        client = APIClient()
        client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {RefreshToken.for_user(premium_user).access_token}'
        )
        res = client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data['is_premium'] is True

    def test_patch_full_name(self, auth_client, user):
        res = auth_client.patch(self.URL, {'full_name': 'Updated Name'})
        assert res.status_code == status.HTTP_200_OK
        assert res.data['full_name'] == 'Updated Name'
        user.refresh_from_db()
        assert user.full_name == 'Updated Name'

    def test_patch_currency_timezone(self, auth_client):
        res = auth_client.patch(self.URL, {
            'currency': 'VND',
            'timezone': 'Asia/Ho_Chi_Minh',
        })
        assert res.status_code == status.HTTP_200_OK
        assert res.data['currency'] == 'VND'
        assert res.data['timezone'] == 'Asia/Ho_Chi_Minh'

    def test_patch_readonly_fields_ignored(self, auth_client, user):
        """Không thể thay đổi plan, is_premium qua PATCH /me/."""
        res = auth_client.patch(self.URL, {'plan': 'premium'})
        assert res.status_code == status.HTTP_200_OK
        user.refresh_from_db()
        assert user.plan == 'free'  # unchanged

    def test_requires_auth(self, api_client):
        res = api_client.get(self.URL)
        assert res.status_code == status.HTTP_401_UNAUTHORIZED

    def test_delete_me_deactivates_user(self, auth_client, user):
        res = auth_client.delete(self.DELETE_URL)
        assert res.status_code == status.HTTP_204_NO_CONTENT

        user.refresh_from_db()
        assert user.is_active is False


class TestUserSettings:
    URL = '/api/v1/users/me/settings/'

    def test_get_settings(self, auth_client):
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        # Mặc định
        assert res.data['notif_budget_alerts'] is True
        assert res.data['notif_email'] is True
        assert res.data['notif_push'] is False
        assert res.data['theme'] == 'light'

    def test_patch_notifications(self, auth_client):
        res = auth_client.patch(self.URL, {
            'notif_email': False,
            'notif_push': True,
            'theme': 'dark',
        })
        assert res.status_code == status.HTTP_200_OK
        assert res.data['notif_email'] is False
        assert res.data['notif_push'] is True
        assert res.data['theme'] == 'dark'

    def test_patch_partial(self, auth_client):
        """Chỉ update 1 field, các field khác không đổi."""
        res = auth_client.patch(self.URL, {'theme': 'system'})
        assert res.status_code == status.HTTP_200_OK
        assert res.data['theme'] == 'system'
        assert res.data['notif_budget_alerts'] is True  # unchanged


class TestOnboarding:
    URL = '/api/v1/users/me/onboarding/'

    def test_get_onboarding_initial(self, auth_client):
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data['current_step'] == 1
        assert res.data['is_complete'] is False
        assert res.data['completed_at'] is None

    def test_advance_step(self, auth_client):
        res = auth_client.patch(self.URL, {'current_step': 2})
        assert res.status_code == status.HTTP_200_OK
        assert res.data['current_step'] == 2

    def test_complete_at_step_4(self, auth_client):
        """Khi current_step >= 4, phải set completed_at."""
        res = auth_client.patch(self.URL, {'current_step': 4})
        assert res.status_code == status.HTTP_200_OK
        assert res.data['is_complete'] is True
        assert res.data['completed_at'] is not None


class TestSessions:
    LIST_URL = '/api/v1/users/me/sessions/'

    def test_list_sessions_empty(self, auth_client):
        """UserSession không tự tạo trong test — list rỗng."""
        res = auth_client.get(self.LIST_URL)
        assert res.status_code == status.HTTP_200_OK
        assert isinstance(res.data, list)

    def test_revoke_nonexistent_session(self, auth_client):
        import uuid
        url = f'/api/v1/users/me/sessions/{uuid.uuid4()}/'
        res = auth_client.delete(url)
        # Không raise error — silently ignore
        assert res.status_code == status.HTTP_204_NO_CONTENT

    def test_revoke_other_users_session(self, auth_client, other_user):
        """Không thể revoke session của user khác."""
        from apps.users.models import UserSession
        session = UserSession.objects.create(
            user=other_user,
            expires_at=timezone.now() + timedelta(days=30),
        )
        url = f'/api/v1/users/me/sessions/{session.id}/'
        res = auth_client.delete(url)
        # Vẫn 204 nhưng session không bị revoke (không thuộc user)
        assert res.status_code == status.HTTP_204_NO_CONTENT
        session.refresh_from_db()
        assert session.revoked_at is None


class TestSubscription:
    OVERVIEW_URL = '/api/v1/users/me/subscription/overview/'
    HISTORY_URL = '/api/v1/users/me/subscription/history/'
    UPGRADE_URL = '/api/v1/users/me/subscription/upgrade/'

    def test_overview_free_plan(self, auth_client):
        res = auth_client.get(self.OVERVIEW_URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data['current_plan'] == 'free'
        assert res.data['billing_cycle'] is None
        assert res.data['default_payment_method'] is None
        assert res.data['autopay_enabled'] is False
        assert res.data['upcoming_invoice']['total'] == '0.00'

    def test_overview_premium_with_default_payment_method(self, premium_user):
        from rest_framework.test import APIClient
        from rest_framework_simplejwt.tokens import RefreshToken
        from apps.accounts.models import PaymentMethod

        premium_user.billing_cycle = 'monthly'
        premium_user.currency = 'USD'
        premium_user.save(update_fields=['billing_cycle', 'currency'])

        PaymentMethod.objects.create(
            user=premium_user,
            type='credit_card',
            display_name='Visa ***4242',
            last4='4242',
            brand='Visa',
            is_default=True,
        )

        client = APIClient()
        client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {RefreshToken.for_user(premium_user).access_token}'
        )
        res = client.get(self.OVERVIEW_URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data['current_plan'] == 'premium'
        assert res.data['billing_cycle'] == 'monthly'
        assert res.data['autopay_enabled'] is True
        assert res.data['default_payment_method']['display_name'] == 'Visa ***4242'
        assert res.data['upcoming_invoice']['subtotal'] == '9.99'
        assert res.data['upcoming_invoice']['tax'] == '0.80'
        assert res.data['upcoming_invoice']['total'] == '10.79'

    def test_history_empty(self, auth_client):
        res = auth_client.get(self.HISTORY_URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data == []

    def test_upgrade_to_premium(self, auth_client, user):
        res = auth_client.post(self.UPGRADE_URL, {
            'plan': 'premium',
            'billing_cycle': 'monthly',
            'payment_ref': 'stripe_ch_abc123',
        })
        assert res.status_code == status.HTTP_200_OK
        assert res.data['plan'] == 'premium'
        assert res.data['billing_cycle'] == 'monthly'
        assert res.data['is_premium'] is True

        user.refresh_from_db()
        assert user.plan == 'premium'

    def test_upgrade_records_history(self, auth_client, user):
        auth_client.post(self.UPGRADE_URL, {
            'plan': 'premium',
            'billing_cycle': 'annual',
        })
        res = auth_client.get(self.HISTORY_URL)
        assert res.status_code == status.HTTP_200_OK
        assert len(res.data) == 1
        assert res.data[0]['event'] == 'upgraded'
        assert res.data[0]['from_plan'] == 'free'
        assert res.data[0]['to_plan'] == 'premium'

    def test_downgrade_to_free(self, auth_client, premium_user):
        from rest_framework.test import APIClient
        from rest_framework_simplejwt.tokens import RefreshToken
        client = APIClient()
        client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {RefreshToken.for_user(premium_user).access_token}'
        )
        res = client.post(self.UPGRADE_URL, {'plan': 'free'})
        assert res.status_code == status.HTTP_200_OK
        assert res.data['plan'] == 'free'
        assert res.data['is_premium'] is False

    def test_upgrade_invalid_plan(self, auth_client):
        res = auth_client.post(self.UPGRADE_URL, {'plan': 'enterprise'})
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_upgrade_requires_auth(self, api_client):
        res = api_client.post(self.UPGRADE_URL, {'plan': 'premium'})
        assert res.status_code == status.HTTP_401_UNAUTHORIZED
