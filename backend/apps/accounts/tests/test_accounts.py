"""
Tests cho /api/v1/accounts/*
Bao gồm: accounts CRUD, totals, payment methods, data isolation
"""
import pytest
from decimal import Decimal
from rest_framework import status
from apps.transactions.models import Transaction, TransactionEntryKind

pytestmark = pytest.mark.django_db


class TestAccountList:
    URL = '/api/v1/accounts/'

    def test_list_empty(self, auth_client):
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data == []

    def test_list_own_accounts(self, auth_client, user, make_account):
        make_account(user=user, account_name='Chase Checking')
        make_account(user=user, account_name='BofA Savings', account_type='savings')
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert len(res.data) == 2

    def test_cannot_see_other_user_accounts(self, auth_client, other_user, make_account):
        """Data isolation — không thấy account của user khác."""
        make_account(user=other_user, account_name='Other Chase')
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert len(res.data) == 0

    def test_requires_auth(self, api_client):
        res = api_client.get(self.URL)
        assert res.status_code == status.HTTP_401_UNAUTHORIZED


class TestAccountCreate:
    URL = '/api/v1/accounts/'

    def test_create_checking(self, auth_client):
        payload = {
            'institution_name': 'Chase',
            'account_name': 'Chase Sapphire',
            'account_type': 'checking',
            'last4': '4242',
            'balance': '12450.00',
            'currency': 'USD',
        }
        res = auth_client.post(self.URL, payload)
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data['account_name'] == 'Chase Sapphire'
        assert res.data['balance'] == '12450.00'
        assert 'user' not in res.data  # user không expose

    def test_create_credit_card(self, auth_client):
        res = auth_client.post(self.URL, {
            'institution_name': 'Amex',
            'account_name': 'Amex Gold',
            'account_type': 'credit',
            'last4': '1234',
            'balance': '1500.00',
        })
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data['account_type'] == 'credit'

    def test_create_missing_required_fields(self, auth_client):
        res = auth_client.post(self.URL, {'institution_name': 'Chase'})
        assert res.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_invalid_account_type(self, auth_client):
        res = auth_client.post(self.URL, {
            'institution_name': 'Chase',
            'account_name': 'Bad',
            'account_type': 'bitcoin_wallet',  # invalid
        })
        assert res.status_code == status.HTTP_400_BAD_REQUEST


class TestAccountDetail:
    def test_get_account(self, auth_client, account):
        res = auth_client.get(f'/api/v1/accounts/{account.id}/')
        assert res.status_code == status.HTTP_200_OK
        assert res.data['account_name'] == account.account_name

    def test_get_other_user_account_404(self, auth_client, other_user, make_account):
        other_account = make_account(user=other_user)
        res = auth_client.get(f'/api/v1/accounts/{other_account.id}/')
        assert res.status_code == status.HTTP_404_NOT_FOUND

    def test_patch_account(self, auth_client, account):
        res = auth_client.patch(
            f'/api/v1/accounts/{account.id}/',
            {'account_name': 'Updated Name', 'color': '#FF0000'},
        )
        assert res.status_code == status.HTTP_200_OK
        assert res.data['account_name'] == 'Updated Name'

    def test_delete_account(self, auth_client, account):
        res = auth_client.delete(f'/api/v1/accounts/{account.id}/')
        assert res.status_code == status.HTTP_204_NO_CONTENT

        # Verify deleted
        res = auth_client.get(f'/api/v1/accounts/{account.id}/')
        assert res.status_code == status.HTTP_404_NOT_FOUND

    def test_delete_other_user_account(self, auth_client, other_user, make_account):
        other_account = make_account(user=other_user)
        res = auth_client.delete(f'/api/v1/accounts/{other_account.id}/')
        assert res.status_code == status.HTTP_404_NOT_FOUND


class TestAccountTotals:
    URL = '/api/v1/accounts/totals/'

    def test_totals_empty(self, auth_client):
        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert Decimal(res.data['net_balance']) == Decimal('0')
        assert res.data['account_count'] == 0

    def test_totals_with_accounts(self, auth_client, user, make_account):
        make_account(user=user, account_type='checking', balance='10000.00')
        make_account(user=user, account_type='savings', balance='5000.00')
        make_account(user=user, account_type='loan', balance='1500.00')

        res = auth_client.get(self.URL)
        assert res.status_code == status.HTTP_200_OK
        assert Decimal(res.data['total_assets']) == Decimal('15000.00')
        assert Decimal(res.data['total_credit_used']) == Decimal('1500.00')
        assert Decimal(res.data['total_debt_used']) == Decimal('1500.00')
        assert Decimal(res.data['net_balance']) == Decimal('13500.00')
        assert res.data['account_count'] == 3

    def test_totals_excludes_disconnected(self, auth_client, user, make_account):
        """Disconnected accounts không tính vào totals."""
        make_account(user=user, account_type='checking', balance='5000.00')
        make_account(user=user, account_type='checking', balance='999.00', status='disconnected')

        res = auth_client.get(self.URL)
        assert Decimal(res.data['total_assets']) == Decimal('5000.00')

    def test_totals_isolation(self, auth_client, other_user, make_account):
        make_account(user=other_user, balance='99999.00')
        res = auth_client.get(self.URL)
        assert Decimal(res.data['net_balance']) == Decimal('0')


class TestPaymentMethods:
    LIST_URL = '/api/v1/accounts/payment-methods/'

    def test_list_empty(self, auth_client):
        res = auth_client.get(self.LIST_URL)
        assert res.status_code == status.HTTP_200_OK
        assert res.data == []

    def test_create_credit_card(self, auth_client):
        res = auth_client.post(self.LIST_URL, {
            'type': 'credit_card',
            'display_name': 'Visa ***4242',
            'last4': '4242',
            'brand': 'Visa',
            'is_default': True,
        })
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data['display_name'] == 'Visa ***4242'
        assert res.data['is_default'] is True

    def test_create_apple_pay(self, auth_client):
        res = auth_client.post(self.LIST_URL, {
            'type': 'apple_pay',
            'display_name': 'Apple Pay',
        })
        assert res.status_code == status.HTTP_201_CREATED

    def test_only_one_default(self, auth_client):
        """Set is_default=True trên payment method mới → cái cũ thành False."""
        from apps.accounts.models import PaymentMethod
        from django.contrib.auth import get_user_model
        User = get_user_model()

        # Tạo qua API
        res1 = auth_client.post(self.LIST_URL, {
            'type': 'credit_card',
            'display_name': 'Visa ***4242',
            'is_default': True,
        })
        pm1_id = res1.data['id']

        auth_client.post(self.LIST_URL, {
            'type': 'debit_card',
            'display_name': 'MC ***9876',
            'is_default': True,
        })

        # pm1 phải không còn là default
        pm1 = PaymentMethod.objects.get(id=pm1_id)
        assert pm1.is_default is False

    def test_delete_payment_method(self, auth_client):
        res = auth_client.post(self.LIST_URL, {
            'type': 'cash',
            'display_name': 'Cash',
        })
        pm_id = res.data['id']

        del_res = auth_client.delete(f'{self.LIST_URL}{pm_id}/')
        assert del_res.status_code == status.HTTP_204_NO_CONTENT

    def test_cannot_see_other_user_payment_methods(self, auth_client, other_user, other_client):
        other_client.post(self.LIST_URL, {
            'type': 'cash',
            'display_name': 'Other Cash',
        })
        res = auth_client.get(self.LIST_URL)
        assert len(res.data) == 0


class TestDebtRepayments:
    URL = '/api/v1/accounts/repayments/'

    def test_repayment_split_creates_principal_interest_and_fee_transactions(self, auth_client, user, make_account):
        source = make_account(user=user, account_name='VCB Checking', balance='1000.00')
        debt = make_account(
            user=user,
            institution_name='Toyota Finance',
            account_name='Toyota Finance Loan',
            account_type='loan',
            balance='600.00',
        )

        res = auth_client.post(self.URL, {
            'source_account_id': str(source.id),
            'debt_account_id': str(debt.id),
            'principal_amount': '100.00',
            'interest_amount': '15.00',
            'fee_amount': '5.00',
            'date': '2026-03-17',
            'note': 'Ky thanh toan thang 3',
        }, format='json')

        assert res.status_code == status.HTTP_201_CREATED

        source.refresh_from_db()
        debt.refresh_from_db()

        assert source.balance == Decimal('880.00')
        assert debt.balance == Decimal('500.00')
        assert Decimal(str(res.data['source_balance'])) == Decimal('880.00')
        assert Decimal(str(res.data['debt_balance'])) == Decimal('500.00')
        assert len(res.data['transactions']) == 3

        principal_tx = Transaction.objects.get(entry_kind=TransactionEntryKind.DEBT_PRINCIPAL)
        interest_tx = Transaction.objects.get(entry_kind=TransactionEntryKind.DEBT_INTEREST)
        fee_tx = Transaction.objects.get(entry_kind=TransactionEntryKind.DEBT_FEE)

        assert principal_tx.amount == Decimal('100.00')
        assert principal_tx.category.name == 'Trả nợ'
        assert interest_tx.amount == Decimal('15.00')
        assert interest_tx.category.name == 'Lãi vay'
        assert fee_tx.amount == Decimal('5.00')
        assert fee_tx.category.name == 'Phí khoản vay'
        assert all(tx.note == 'Ky thanh toan thang 3' for tx in [principal_tx, interest_tx, fee_tx])

    def test_repayment_rejects_principal_over_outstanding_balance(self, auth_client, user, make_account):
        source = make_account(user=user, account_name='VCB Checking', balance='1000.00')
        debt = make_account(user=user, account_name='Car Loan', account_type='loan', balance='80.00')

        res = auth_client.post(self.URL, {
            'source_account_id': str(source.id),
            'debt_account_id': str(debt.id),
            'principal_amount': '100.00',
        }, format='json')

        assert res.status_code == status.HTTP_400_BAD_REQUEST
        assert 'Principal amount cannot exceed outstanding debt balance.' in str(res.data)
