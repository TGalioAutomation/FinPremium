import datetime

import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.recurring.models import RecurringPayment, RecurringFrequency, RecurringStatus
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_workspace_member_can_list_shared_recurring_payments(make_user):
    owner = make_user(email='recurring-owner@example.com')
    member = make_user(email='recurring-member@example.com')

    workspace = Workspace.objects.create(name='Recurring Workspace', owner=owner)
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
    RecurringPayment.objects.create(
        workspace=workspace,
        user=owner,
        merchant='Shared Netflix',
        amount='15.99',
        frequency=RecurringFrequency.MONTHLY,
        next_due_date=datetime.date(2026, 3, 20),
        status=RecurringStatus.ACTIVE,
    )

    client = APIClient()
    refresh = RefreshToken.for_user(member)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    response = client.get(reverse('recurring-list'))
    assert response.status_code == status.HTTP_200_OK
    assert [row['merchant'] for row in response.data['results']] == ['Shared Netflix']


@pytest.mark.django_db
def test_workspace_member_can_read_shared_recurring_summary(make_user):
    owner = make_user(email='recurring-summary-owner@example.com')
    member = make_user(email='recurring-summary-member@example.com')

    workspace = Workspace.objects.create(name='Recurring Summary Workspace', owner=owner)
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
    RecurringPayment.objects.create(
        workspace=workspace,
        user=owner,
        merchant='Shared Rent',
        amount='1200.00',
        frequency=RecurringFrequency.MONTHLY,
        next_due_date=datetime.date.today(),
        status=RecurringStatus.ACTIVE,
    )

    client = APIClient()
    refresh = RefreshToken.for_user(member)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    response = client.get(reverse('recurring-summary'))
    assert response.status_code == status.HTTP_200_OK
    assert response.data['active_count'] == 1
