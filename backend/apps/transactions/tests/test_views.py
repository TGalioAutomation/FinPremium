import pytest
import datetime
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from apps.transactions.models import Transaction, Category, TransactionEntryKind, TransactionType
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole

@pytest.mark.django_db
class TestCategoryViews:
    def test_list_categories(self, auth_client, system_category, make_category, user):
        make_category(name='My Custom Cat', user=user, is_system=False)
        url = reverse('category-list')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        # Should return both system and user's custom category
        names = [item['name'] for item in response.data['results']]
        assert 'Ăn uống' in names
        assert 'My Custom Cat' in names

    def test_create_category(self, auth_client, user):
        url = reverse('category-list')
        data = {'name': 'New Category', 'color': '#000000', 'icon': 'star'}
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert Category.objects.filter(name='New Category', user=user).exists()


@pytest.mark.django_db
class TestTransactionViews:
    def test_list_transactions(self, auth_client, make_transaction, user, account):
        make_transaction(user=user, account=account, amount='50.00', merchant='Starbucks')
        url = reverse('transaction-list')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['merchant'] == 'Starbucks'
        assert response.data['results'][0]['created_by_name'] == user.full_name
        assert response.data['results'][0]['created_by_email'] == user.email

    def test_create_transaction(self, auth_client, user, account, system_category):
        url = reverse('transaction-list')
        data = {
            'account_id': account.id,
            'category_id': system_category.id,
            'date': '2023-10-01',
            'merchant': 'Target',
            'amount': '120.00',
            'type': TransactionType.DEBIT,
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert Transaction.objects.filter(merchant='Target', user=user).exists()

    def test_list_transactions_filter_by_created_by_in_workspace(self, make_user, make_transaction):
        owner = make_user(email='workspace-owner@example.com', full_name='Workspace Owner')
        member = make_user(email='workspace-member@example.com', full_name='Workspace Member')

        workspace = Workspace.objects.create(name='Shared Finance', owner=owner)
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=owner,
            role=WorkspaceRole.OWNER,
            is_default=True,
            is_active=True,
        )
        WorkspaceMembership.objects.create(
            workspace=workspace,
            user=member,
            role=WorkspaceRole.MEMBER,
            is_default=True,
            is_active=True,
        )

        make_transaction(
            user=owner,
            merchant='Owner Expense',
            amount='40.00',
            type=TransactionType.DEBIT,
            workspace=workspace,
        )
        make_transaction(
            user=member,
            merchant='Member Expense',
            amount='90.00',
            type=TransactionType.DEBIT,
            workspace=workspace,
        )

        client = APIClient()
        refresh = RefreshToken.for_user(owner)
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        url = reverse('transaction-list')
        response = client.get(
            url,
            {'created_by': str(member.id)},
            HTTP_X_WORKSPACE_ID=str(workspace.id),
        )

        assert response.status_code == status.HTTP_200_OK
        assert [row['merchant'] for row in response.data['results']] == ['Member Expense']
        assert response.data['results'][0]['created_by_email'] == member.email


@pytest.mark.django_db
class TestAnalyticsViews:
    def test_dashboard_summary(self, auth_client, make_transaction, user):
        today = datetime.date.today()
        # Debit
        make_transaction(user=user, amount='100.00', type=TransactionType.DEBIT, date_val=today)
        # Credit
        make_transaction(user=user, amount='500.00', type=TransactionType.CREDIT, date_val=today)

        url = reverse('analytics-dashboard')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['monthly_spend'] == 100.0
        assert response.data['monthly_income'] == 500.0

    def test_dashboard_summary_excludes_principal_repayments(self, auth_client, make_transaction, user):
        today = datetime.date.today()
        make_transaction(
            user=user,
            amount='250.00',
            type=TransactionType.DEBIT,
            date_val=today,
            entry_kind=TransactionEntryKind.DEBT_PRINCIPAL,
        )
        make_transaction(user=user, amount='80.00', type=TransactionType.DEBIT, date_val=today)

        url = reverse('analytics-dashboard')
        response = auth_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        assert response.data['monthly_spend'] == 80.0

    def test_dashboard_summary_includes_interest_and_fee_payments(self, auth_client, make_transaction, user):
        today = datetime.date.today()
        make_transaction(
            user=user,
            amount='250.00',
            type=TransactionType.DEBIT,
            date_val=today,
            entry_kind=TransactionEntryKind.DEBT_PRINCIPAL,
        )
        make_transaction(
            user=user,
            amount='18.00',
            type=TransactionType.DEBIT,
            date_val=today,
            entry_kind=TransactionEntryKind.DEBT_INTEREST,
        )
        make_transaction(
            user=user,
            amount='7.00',
            type=TransactionType.DEBIT,
            date_val=today,
            entry_kind=TransactionEntryKind.DEBT_FEE,
        )

        url = reverse('analytics-dashboard')
        response = auth_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        assert response.data['monthly_spend'] == 25.0

    def test_monthly_trend_handles_date_aggregation(self, auth_client, make_transaction, user):
        make_transaction(
            user=user,
            amount='100.00',
            type=TransactionType.DEBIT,
            date_val=datetime.date(2026, 2, 10),
        )
        make_transaction(
            user=user,
            amount='350.00',
            type=TransactionType.CREDIT,
            date_val=datetime.date(2026, 2, 20),
        )

        url = reverse('analytics-monthly-trend')
        response = auth_client.get(url, {'months': 6})

        assert response.status_code == status.HTTP_200_OK
        assert response.data == [
            {
                'month': '2026-02-01',
                'income': '350.00',
                'expenses': '100.00',
                'net': '250.00',
            }
        ]

    def test_monthly_trend_supports_day_grouping(self, auth_client, make_transaction, user):
        make_transaction(
            user=user,
            amount='100.00',
            type=TransactionType.DEBIT,
            date_val=datetime.date(2026, 3, 1),
        )
        make_transaction(
            user=user,
            amount='25.00',
            type=TransactionType.CREDIT,
            date_val=datetime.date(2026, 3, 1),
        )
        make_transaction(
            user=user,
            amount='40.00',
            type=TransactionType.DEBIT,
            date_val=datetime.date(2026, 3, 2),
        )

        url = reverse('analytics-monthly-trend')
        response = auth_client.get(url, {
            'group_by': 'day',
            'date_from': '2026-03-01',
            'date_to': '2026-03-07',
        })

        assert response.status_code == status.HTTP_200_OK
        assert response.data == [
            {
                'month': '2026-03-01',
                'income': '25.00',
                'expenses': '100.00',
                'net': '-75.00',
            },
            {
                'month': '2026-03-02',
                'income': '0.00',
                'expenses': '40.00',
                'net': '-40.00',
            },
        ]

    def test_spending_by_category_excludes_principal_repayments(self, auth_client, make_transaction, user, system_category):
        make_transaction(
            user=user,
            category=system_category,
            amount='90.00',
            type=TransactionType.DEBIT,
            entry_kind=TransactionEntryKind.DEBT_PRINCIPAL,
        )
        make_transaction(
            user=user,
            category=system_category,
            amount='25.00',
            type=TransactionType.DEBIT,
        )

        url = reverse('analytics-by-category')
        response = auth_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        assert response.data[0]['total'] == '25.00'

    def test_spending_by_category_includes_interest_and_fee_payments(self, auth_client, make_transaction, user, system_category):
        make_transaction(
            user=user,
            category=system_category,
            amount='40.00',
            type=TransactionType.DEBIT,
            entry_kind=TransactionEntryKind.DEBT_INTEREST,
        )
        make_transaction(
            user=user,
            category=system_category,
            amount='10.00',
            type=TransactionType.DEBIT,
            entry_kind=TransactionEntryKind.DEBT_FEE,
        )

        url = reverse('analytics-by-category')
        response = auth_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        assert response.data[0]['total'] == '50.00'
