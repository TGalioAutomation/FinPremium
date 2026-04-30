import datetime

import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.family_events.models import FamilyEvent, FamilyEventChecklistKey
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_create_family_event_builds_default_checklist(auth_client):
    response = auth_client.post(
        reverse('family-event-list'),
        {
            'title': 'Automation Family Trip',
            'event_type': 'trip',
            'date': '2026-05-20',
            'location': 'Da Nang',
            'budget': '1200.00',
            'host_name': 'Alex Rivera',
            'attendee_names': ['Alex Rivera', 'Emma Rivera', 'Alex Rivera'],
            'notes': 'Book flights and hotel.',
        },
        format='json',
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data['title'] == 'Automation Family Trip'
    assert response.data['status'] == 'planning'
    assert response.data['attendee_names'] == ['Alex Rivera', 'Emma Rivera']
    assert [item['key'] for item in response.data['checklist']] == list(FamilyEventChecklistKey.values)


@pytest.mark.django_db
def test_workspace_member_can_list_shared_family_events(make_user):
    owner = make_user(email='family-owner@example.com')
    member = make_user(email='family-member@example.com')
    workspace = Workspace.objects.create(name='Family Workspace', owner=owner)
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
    FamilyEvent.objects.create(
        workspace=workspace,
        user=owner,
        title='Shared Reunion',
        event_type='gathering',
        date=datetime.date(2026, 6, 1),
        host_name='Owner User',
    )

    client = APIClient()
    refresh = RefreshToken.for_user(member)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    response = client.get(reverse('family-event-list'))
    assert response.status_code == status.HTTP_200_OK
    assert [row['title'] for row in response.data] == ['Shared Reunion']
