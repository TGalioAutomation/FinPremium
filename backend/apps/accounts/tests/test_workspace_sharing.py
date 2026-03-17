import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.test import APIClient

from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_shared_workspace_account_visible_to_multiple_users(make_user, make_account):
    owner = make_user(email='owner@example.com')
    member = make_user(email='member@example.com')

    workspace = Workspace.objects.create(name='Shared Team', owner=owner)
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

    make_account(
        user=owner,
        account_name='Shared Checking',
        account_type='checking',
        balance='1200.00',
        workspace=workspace,
    )

    client = APIClient()
    refresh = RefreshToken.for_user(member)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    url = reverse('account-list')
    response = client.get(url)
    assert response.status_code == status.HTTP_200_OK
    account_names = [row['account_name'] for row in response.data]
    assert 'Shared Checking' in account_names
