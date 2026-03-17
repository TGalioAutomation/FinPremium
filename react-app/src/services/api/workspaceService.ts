import apiClient from './apiClient';

export type WorkspaceRole = 'owner' | 'admin' | 'member';
export type WorkspaceInvitationStatus = 'pending' | 'accepted' | 'revoked';

export interface Workspace {
    id: string;
    name: string;
    owner: string;
    owner_email: string;
    created_at: string;
    updated_at: string;
}

export interface WorkspaceMembership {
    id: string;
    workspace: Workspace;
    user: string;
    user_email: string;
    user_name: string;
    role: WorkspaceRole;
    is_default: boolean;
    is_active: boolean;
    joined_at: string;
}

export interface WorkspaceInvitation {
    id: string;
    workspace: Workspace;
    email: string;
    role: Exclude<WorkspaceRole, 'owner'>;
    status: WorkspaceInvitationStatus;
    invited_by: string;
    invited_by_email: string;
    accepted_by: string | null;
    accepted_by_email: string | null;
    created_at: string;
    last_sent_at: string;
    responded_at: string | null;
}

export interface InviteWorkspaceMemberPayload {
    email: string;
    role: Exclude<WorkspaceRole, 'owner'>;
}

export interface UpdateWorkspaceMemberPayload {
    role: Exclude<WorkspaceRole, 'owner'>;
}

export interface TransferWorkspaceOwnershipPayload {
    membership_id: string;
}

export const workspaceService = {
    listWorkspaces: async (): Promise<WorkspaceMembership[]> => {
        const response = await apiClient.get<WorkspaceMembership[]>('/users/workspaces/');
        return response.data;
    },

    createWorkspace: async (name: string): Promise<WorkspaceMembership> => {
        const response = await apiClient.post<WorkspaceMembership>('/users/workspaces/', { name });
        return response.data;
    },

    setDefaultWorkspace: async (workspaceId: string): Promise<void> => {
        await apiClient.post(`/users/workspaces/${workspaceId}/set-default/`);
    },

    listWorkspaceMembers: async (workspaceId: string): Promise<WorkspaceMembership[]> => {
        const response = await apiClient.get<WorkspaceMembership[]>(`/users/workspaces/${workspaceId}/members/`);
        return response.data;
    },

    listWorkspaceInvitations: async (workspaceId: string): Promise<WorkspaceInvitation[]> => {
        const response = await apiClient.get<WorkspaceInvitation[]>(`/users/workspaces/${workspaceId}/invitations/`);
        return response.data;
    },

    listMyWorkspaceInvitations: async (): Promise<WorkspaceInvitation[]> => {
        const response = await apiClient.get<WorkspaceInvitation[]>('/users/me/workspace-invitations/');
        return response.data;
    },

    listWorkspaceInvitationsByStatus: async (
        workspaceId: string,
        status: WorkspaceInvitationStatus | 'all',
    ): Promise<WorkspaceInvitation[]> => {
        const response = await apiClient.get<WorkspaceInvitation[]>(
            `/users/workspaces/${workspaceId}/invitations/`,
            { params: { status } },
        );
        return response.data;
    },

    inviteWorkspaceMember: async (
        workspaceId: string,
        payload: InviteWorkspaceMemberPayload,
    ): Promise<WorkspaceMembership | WorkspaceInvitation> => {
        const response = await apiClient.post<WorkspaceMembership | WorkspaceInvitation>(
            `/users/workspaces/${workspaceId}/members/`,
            payload,
        );
        return response.data;
    },

    updateWorkspaceMember: async (
        workspaceId: string,
        membershipId: string,
        payload: UpdateWorkspaceMemberPayload,
    ): Promise<WorkspaceMembership> => {
        const response = await apiClient.patch<WorkspaceMembership>(
            `/users/workspaces/${workspaceId}/members/${membershipId}/`,
            payload,
        );
        return response.data;
    },

    removeWorkspaceMember: async (workspaceId: string, membershipId: string): Promise<void> => {
        await apiClient.delete(`/users/workspaces/${workspaceId}/members/${membershipId}/`);
    },

    revokeWorkspaceInvitation: async (workspaceId: string, invitationId: string): Promise<void> => {
        await apiClient.delete(`/users/workspaces/${workspaceId}/invitations/${invitationId}/`);
    },

    resendWorkspaceInvitation: async (workspaceId: string, invitationId: string): Promise<WorkspaceInvitation> => {
        const response = await apiClient.post<WorkspaceInvitation>(
            `/users/workspaces/${workspaceId}/invitations/${invitationId}/resend/`,
        );
        return response.data;
    },

    acceptMyWorkspaceInvitation: async (invitationId: string): Promise<WorkspaceMembership> => {
        const response = await apiClient.post<WorkspaceMembership>(
            `/users/me/workspace-invitations/${invitationId}/accept/`,
        );
        return response.data;
    },

    leaveWorkspace: async (workspaceId: string): Promise<void> => {
        await apiClient.post(`/users/workspaces/${workspaceId}/leave/`);
    },

    transferWorkspaceOwnership: async (
        workspaceId: string,
        payload: TransferWorkspaceOwnershipPayload,
    ): Promise<void> => {
        await apiClient.post(`/users/workspaces/${workspaceId}/transfer-ownership/`, payload);
    },

    deleteWorkspace: async (workspaceId: string): Promise<void> => {
        await apiClient.delete(`/users/workspaces/${workspaceId}/`);
    },
};
