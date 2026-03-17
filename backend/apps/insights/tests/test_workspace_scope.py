import datetime

import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.insights.models import AIInsight, InsightType
from apps.insights.tasks import generate_insights
from apps.transactions.models import Transaction, TransactionType
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_insight_list_and_dismiss_follow_active_workspace(make_user):
    user = make_user(email='insight-user@example.com')
    workspace_a = Workspace.objects.create(name='Insight Workspace A', owner=user)
    workspace_b = Workspace.objects.create(name='Insight Workspace B', owner=user)
    WorkspaceMembership.objects.create(
        workspace=workspace_a,
        user=user,
        role=WorkspaceRole.OWNER,
        is_default=True,
        is_active=True,
    )
    WorkspaceMembership.objects.create(
        workspace=workspace_b,
        user=user,
        role=WorkspaceRole.OWNER,
        is_default=False,
        is_active=True,
    )
    insight_a = AIInsight.objects.create(
        workspace=workspace_a,
        user=user,
        type=InsightType.UNUSUAL_ACTIVITY,
        title='Workspace A Insight',
        body='A',
    )
    AIInsight.objects.create(
        workspace=workspace_b,
        user=user,
        type=InsightType.UNUSUAL_ACTIVITY,
        title='Workspace B Insight',
        body='B',
    )

    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    list_response = client.get(reverse('insight-list'))
    assert list_response.status_code == status.HTTP_200_OK
    assert [row['title'] for row in list_response.data['results']] == ['Workspace A Insight']

    dismiss_response = client.post(
        reverse('insight-dismiss', kwargs={'pk': insight_a.id}),
        HTTP_X_WORKSPACE_ID=str(workspace_a.id),
    )
    assert dismiss_response.status_code == status.HTTP_204_NO_CONTENT

    insight_a.refresh_from_db()
    assert insight_a.is_dismissed is True


@pytest.mark.django_db
def test_generate_insights_assigns_workspace(make_user):
    user = make_user(email='insight-generate-user@example.com')
    workspace_a = Workspace.objects.create(name='Generated Insight Workspace', owner=user)
    WorkspaceMembership.objects.create(
        workspace=workspace_a,
        user=user,
        role=WorkspaceRole.OWNER,
        is_default=True,
        is_active=True,
    )
    Transaction.objects.create(
        workspace=workspace_a,
        user=user,
        date=datetime.date.today(),
        merchant='Large Workspace Purchase',
        amount=900.00,
        type=TransactionType.DEBIT,
        status='completed',
    )

    result = generate_insights(str(user.id), str(workspace_a.id))

    assert result['status'] == 'success'
    assert AIInsight.objects.filter(
        user=user,
        workspace=workspace_a,
        type=InsightType.UNUSUAL_ACTIVITY,
    ).exists()
