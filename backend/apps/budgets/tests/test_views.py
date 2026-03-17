import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from apps.budgets.models import Budget, SavingsGoal
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole

@pytest.mark.django_db
class TestBudgetViews:
    def test_list_budgets(self, auth_client, user, system_category):
        Budget.objects.create(
            user=user, 
            category=system_category, 
            name='Food Budget',
            amount='500.00',
            start_date='2023-10-01',
            end_date='2023-10-31'
        )
        url = reverse('budget-list')
        response = auth_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['name'] == 'Food Budget'

    def test_create_budget(self, auth_client, user, system_category):
        url = reverse('budget-list')
        data = {
            'category_id': system_category.id,
            'name': 'New Budget',
            'amount': '250.00',
            'start_date': '2023-11-01',
            'end_date': '2023-11-30'
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert Budget.objects.filter(name='New Budget', user=user).exists()

    def test_cannot_create_budget_for_debt_principal_category(self, auth_client, user, make_category):
        debt_category = make_category(user=user, name='Trả nợ xe')
        url = reverse('budget-list')
        data = {
            'category': str(debt_category.id),
            'name': 'Debt Budget',
            'amount': '250.00',
            'start_date': '2026-03-01',
            'end_date': '2026-03-31',
        }

        response = auth_client.post(url, data)

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'Debt principal repayment categories cannot be used for budgets.' in str(response.data)

    def test_workspace_member_can_list_shared_budgets(self, make_user, make_category):
        owner = make_user(email='budget-owner@example.com')
        member = make_user(email='budget-member@example.com')
        category = make_category(user=owner, name='Shared Budget Category')

        workspace = Workspace.objects.create(name='Budget Workspace', owner=owner)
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
        Budget.objects.create(
            workspace=workspace,
            user=owner,
            category=category,
            name='Shared Food Budget',
            amount='450.00',
            start_date='2026-03-01',
            end_date='2026-03-31',
        )

        client = APIClient()
        refresh = RefreshToken.for_user(member)
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        response = client.get(reverse('budget-list'))
        assert response.status_code == status.HTTP_200_OK
        assert [row['name'] for row in response.data['results']] == ['Shared Food Budget']


@pytest.mark.django_db
class TestSavingsGoalViews:
    def test_create_savings_goal(self, auth_client, user, make_account):
        savings_account = make_account(
            user=user,
            account_name='Emergency Savings',
            account_type='savings',
            balance='500.00',
        )
        url = reverse('goal-list')
        data = {
            'name': 'Vacation Fund',
            'target_amount': '2000.00',
            'current_amount': '500.00',
            'deadline': '2026-12-01',
            'savings_account': str(savings_account.id),
        }
        response = auth_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        created = SavingsGoal.objects.get(name='Vacation Fund', user=user)
        assert str(created.savings_account_id) == str(savings_account.id)

    def test_contribute_to_goal(self, auth_client, user, make_account):
        source_account = make_account(
            user=user,
            account_name='Main Checking',
            account_type='checking',
            balance='1000.00',
        )
        destination_savings = make_account(
            user=user,
            account_name='Goal Savings',
            account_type='savings',
            balance='200.00',
        )
        goal = SavingsGoal.objects.create(
            user=user,
            name='Emergency Fund',
            target_amount=1000.00,
            current_amount=200.00,
            savings_account=destination_savings,
        )
        
        url = reverse('goal-contribute', kwargs={'pk': str(goal.id)})
        data = {
            'amount': '150.00',
            'source_account_id': str(source_account.id),
        }
        response = auth_client.post(url, data)
        
        assert response.status_code == status.HTTP_200_OK
        goal.refresh_from_db()
        source_account.refresh_from_db()
        destination_savings.refresh_from_db()
        assert float(goal.current_amount) == 350.0
        assert float(source_account.balance) == 850.0
        assert float(destination_savings.balance) == 350.0
