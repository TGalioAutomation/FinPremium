import pytest
from django.urls import reverse
from rest_framework import status
from unittest.mock import patch
from decimal import Decimal
from apps.accounts.models import Account, AccountType, BankConnection

@pytest.mark.django_db
class TestAccountViews:
    def test_list_accounts(self, auth_client, account):
        url = reverse('account-list')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
        assert response.data[0]['account_name'] == account.account_name

    def test_create_account(self, auth_client, user):
        url = reverse('account-list')
        data = {
            'institution_name': 'Bank of America',
            'account_name': 'BofA Checking',
            'account_type': 'checking',
            'balance': '1500.00',
            'currency': 'USD',
            'last4': '1234'
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert Account.objects.filter(user=user, account_name='BofA Checking').exists()

    def test_account_totals(self, auth_client, account, make_account, user):
        # account fixture has 1000 balance in checking
        make_account(user=user, account_type='loan', balance='200.00')
        
        url = reverse('account-totals')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert Decimal(response.data['total_assets']) == Decimal('1000.00')
        assert Decimal(response.data['total_credit_used']) == Decimal('200.00')
        assert Decimal(response.data['total_debt_used']) == Decimal('200.00')
        assert Decimal(response.data['net_balance']) == Decimal('800.00')


@pytest.mark.django_db
class TestBankConnectionViews:
    @patch('apps.accounts.services.plaid.create_link_token')
    def test_link_token(self, mock_create, auth_client):
        mock_create.return_value = 'link-sandbox-123'
        
        url = reverse('link-token')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['link_token'] == 'link-sandbox-123'
        mock_create.assert_called_once()
        
    @patch('apps.accounts.services.plaid.exchange_public_token')
    def test_exchange_token(self, mock_exchange, auth_client, user):
        mock_exchange.return_value = {
            'access_token': 'access-sandbox-123',
            'item_id': 'item-123'
        }
        
        url = reverse('exchange-token')
        data = {
            'public_token': 'public-sandbox-123',
            'institution_name': 'Chase'
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['detail'] == 'Bank connected successfully'
        
        connection = BankConnection.objects.get(user=user, provider_item_id='item-123')
        assert connection.status == 'active'
