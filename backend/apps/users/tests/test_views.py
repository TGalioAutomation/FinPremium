import pytest
from django.urls import reverse
from rest_framework import status
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password

User = get_user_model()

@pytest.mark.django_db
class TestAuthViews:
    def test_register_success(self, api_client):
        url = reverse('auth-register')
        data = {
            'email': 'newuser@example.com',
            'full_name': 'New User',
            'password': 'StrongPassword123!',
            'password2': 'StrongPassword123!'
        }
        response = api_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert 'access' in response.data
        assert User.objects.filter(email='newuser@example.com').exists()

    def test_change_password(self, auth_client, user):
        url = reverse('auth-change-password')
        data = {
            'current_password': 'TestPass!1', # Match default from conftest
            'new_password': 'NewPassword123!',
            'new_password2': 'NewPassword123!'
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_200_OK
        user.refresh_from_db()
        assert check_password('NewPassword123!', user.password)


@pytest.mark.django_db
class TestProfileViews:
    def test_get_me(self, auth_client, user):
        url = reverse('user-me')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email'] == user.email

    def test_update_settings(self, auth_client):
        url = reverse('user-settings')
        data = {'theme': 'dark'}
        response = auth_client.patch(url, data)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['theme'] == 'dark'

    def test_upgrade_plan(self, auth_client, user):
        url = reverse('subscription-upgrade')
        data = {
            'plan': 'premium',
            'billing_cycle': 'monthly',
            'payment_ref': 'tok_123'
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['plan'] == 'premium'
        
        user.refresh_from_db()
        assert user.plan == 'premium'
