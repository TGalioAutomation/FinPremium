import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.notifications.models import Notification
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_notification_list_and_unread_count_follow_active_workspace(make_user):
    user = make_user(email='notification-user@example.com')
    workspace_a = Workspace.objects.create(name='Workspace A', owner=user)
    workspace_b = Workspace.objects.create(name='Workspace B', owner=user)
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
    Notification.objects.create(
        workspace=workspace_a,
        user=user,
        type='budget_alert',
        title='Workspace A Alert',
    )
    Notification.objects.create(
        workspace=workspace_b,
        user=user,
        type='budget_alert',
        title='Workspace B Alert',
    )

    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    default_response = client.get(reverse('notification-list'))
    assert default_response.status_code == status.HTTP_200_OK
    assert [row['title'] for row in default_response.data['results']] == ['Workspace A Alert']

    scoped_response = client.get(
        reverse('notification-list'),
        HTTP_X_WORKSPACE_ID=str(workspace_b.id),
    )
    assert scoped_response.status_code == status.HTTP_200_OK
    assert [row['title'] for row in scoped_response.data['results']] == ['Workspace B Alert']

    unread_response = client.get(
        reverse('notification-unread-count'),
        HTTP_X_WORKSPACE_ID=str(workspace_b.id),
    )
    assert unread_response.status_code == status.HTTP_200_OK
    assert unread_response.data['unread_count'] == 1


@pytest.mark.django_db
def test_mark_all_notifications_read_only_updates_active_workspace(make_user):
    user = make_user(email='notification-read-user@example.com')
    workspace_a = Workspace.objects.create(name='Workspace Read A', owner=user)
    workspace_b = Workspace.objects.create(name='Workspace Read B', owner=user)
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
    notif_a = Notification.objects.create(
        workspace=workspace_a,
        user=user,
        type='system',
        title='A unread',
    )
    notif_b = Notification.objects.create(
        workspace=workspace_b,
        user=user,
        type='system',
        title='B unread',
    )

    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    response = client.post(
        reverse('notification-mark-all-read'),
        HTTP_X_WORKSPACE_ID=str(workspace_a.id),
    )
    assert response.status_code == status.HTTP_200_OK

    notif_a.refresh_from_db()
    notif_b.refresh_from_db()
    assert notif_a.is_read is True
    assert notif_b.is_read is False
