from django.urls import path
from apps.users.views import (
    MeView, MeDeleteView, UserSettingsView, OnboardingView,
    UserSessionListView, RevokeSessionView,
    SubscriptionHistoryListView, SubscriptionOverviewView, UpgradePlanView,
    MyWorkspaceInvitationsView, MyWorkspaceInvitationAcceptView,
    WorkspaceListCreateView, WorkspaceSetDefaultView, WorkspaceMembersView, WorkspaceMemberDetailView,
    WorkspaceInvitationsView, WorkspaceInvitationDetailView, WorkspaceInvitationResendView,
    WorkspaceLeaveView, WorkspaceTransferOwnershipView, WorkspaceDeleteView,
)

urlpatterns = [
    path('me/', MeView.as_view(), name='user-me'),
    path('me/delete/', MeDeleteView.as_view(), name='user-me-delete'),
    path('me/settings/', UserSettingsView.as_view(), name='user-settings'),
    path('me/onboarding/', OnboardingView.as_view(), name='user-onboarding'),
    path('me/sessions/', UserSessionListView.as_view(), name='user-sessions'),
    path('me/sessions/<uuid:pk>/', RevokeSessionView.as_view(), name='user-session-revoke'),
    path('me/workspace-invitations/', MyWorkspaceInvitationsView.as_view(), name='my-workspace-invitations'),
    path('me/workspace-invitations/<uuid:invitation_id>/accept/', MyWorkspaceInvitationAcceptView.as_view(), name='my-workspace-invitation-accept'),
    path('me/subscription/overview/', SubscriptionOverviewView.as_view(), name='subscription-overview'),
    path('me/subscription/history/', SubscriptionHistoryListView.as_view(), name='subscription-history'),
    path('me/subscription/upgrade/', UpgradePlanView.as_view(), name='subscription-upgrade'),
    path('workspaces/', WorkspaceListCreateView.as_view(), name='workspace-list-create'),
    path('workspaces/<uuid:workspace_id>/set-default/', WorkspaceSetDefaultView.as_view(), name='workspace-set-default'),
    path('workspaces/<uuid:workspace_id>/members/', WorkspaceMembersView.as_view(), name='workspace-members'),
    path('workspaces/<uuid:workspace_id>/members/<uuid:membership_id>/', WorkspaceMemberDetailView.as_view(), name='workspace-member-detail'),
    path('workspaces/<uuid:workspace_id>/invitations/', WorkspaceInvitationsView.as_view(), name='workspace-invitations'),
    path('workspaces/<uuid:workspace_id>/invitations/<uuid:invitation_id>/', WorkspaceInvitationDetailView.as_view(), name='workspace-invitation-detail'),
    path('workspaces/<uuid:workspace_id>/invitations/<uuid:invitation_id>/resend/', WorkspaceInvitationResendView.as_view(), name='workspace-invitation-resend'),
    path('workspaces/<uuid:workspace_id>/leave/', WorkspaceLeaveView.as_view(), name='workspace-leave'),
    path('workspaces/<uuid:workspace_id>/transfer-ownership/', WorkspaceTransferOwnershipView.as_view(), name='workspace-transfer-ownership'),
    path('workspaces/<uuid:workspace_id>/', WorkspaceDeleteView.as_view(), name='workspace-delete'),
]
