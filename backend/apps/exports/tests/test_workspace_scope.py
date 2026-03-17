import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.exports.models import ExportJob, ExportFormat, ExportStatus
from apps.users.models import Workspace, WorkspaceMembership, WorkspaceRole


@pytest.mark.django_db
def test_workspace_member_can_list_shared_export_jobs(make_user):
    owner = make_user(email='export-owner@example.com')
    member = make_user(email='export-member@example.com')

    workspace = Workspace.objects.create(name='Export Workspace', owner=owner)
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
    ExportJob.objects.create(
        workspace=workspace,
        user=owner,
        format=ExportFormat.CSV,
        status=ExportStatus.COMPLETED,
        file_url='https://example.com/shared-export.csv',
    )

    client = APIClient()
    refresh = RefreshToken.for_user(member)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

    response = client.get(reverse('export-list'))
    assert response.status_code == status.HTTP_200_OK
    assert response.data['count'] == 1
    assert response.data['results'][0]['format'] == ExportFormat.CSV
