import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ACTIVE_WORKSPACE_STORAGE_KEY } from '../../services/api/storage';
import {
    workspaceService,
    type InviteWorkspaceMemberPayload,
    type UpdateWorkspaceMemberPayload,
    type WorkspaceInvitationStatus,
    type WorkspaceInvitation,
    type WorkspaceMembership,
} from '../../services/api/workspaceService';
import { useAuth } from './useAuth';

export const WORKSPACES_QUERY_KEY = ['workspaces'];
export const WORKSPACE_MEMBERS_QUERY_KEY = ['workspace-members'];
export const WORKSPACE_INVITATIONS_QUERY_KEY = ['workspace-invitations'];
export const MY_WORKSPACE_INVITATIONS_QUERY_KEY = ['my-workspace-invitations'];

export const useWorkspaces = () => {
    const { isAuthenticated } = useAuth();

    const query = useQuery<WorkspaceMembership[], Error>({
        queryKey: WORKSPACES_QUERY_KEY,
        queryFn: workspaceService.listWorkspaces,
        enabled: isAuthenticated,
    });

    return {
        memberships: query.data || [],
        ...query,
    };
};

export const useWorkspaceMembers = (workspaceId?: string) => {
    const { isAuthenticated } = useAuth();
    const query = useQuery<WorkspaceMembership[], Error>({
        queryKey: [...WORKSPACE_MEMBERS_QUERY_KEY, workspaceId],
        queryFn: () => workspaceService.listWorkspaceMembers(workspaceId as string),
        enabled: isAuthenticated && Boolean(workspaceId),
    });

    return {
        members: query.data || [],
        ...query,
    };
};

export const useCreateWorkspace = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (name: string) => workspaceService.createWorkspace(name),
        onSuccess: (membership) => {
            localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, membership.workspace.id);
            queryClient.invalidateQueries();
        },
    });
};

export const useWorkspaceInvitations = (
    workspaceId?: string,
    status: WorkspaceInvitationStatus | 'all' = 'pending',
) => {
    const { isAuthenticated } = useAuth();
    const query = useQuery<WorkspaceInvitation[], Error>({
        queryKey: [...WORKSPACE_INVITATIONS_QUERY_KEY, workspaceId, status],
        queryFn: () => workspaceService.listWorkspaceInvitationsByStatus(workspaceId as string, status),
        enabled: isAuthenticated && Boolean(workspaceId),
    });

    return {
        invitations: query.data || [],
        ...query,
    };
};

export const useMyWorkspaceInvitations = () => {
    const { isAuthenticated } = useAuth();
    const query = useQuery<WorkspaceInvitation[], Error>({
        queryKey: MY_WORKSPACE_INVITATIONS_QUERY_KEY,
        queryFn: workspaceService.listMyWorkspaceInvitations,
        enabled: isAuthenticated,
    });

    return {
        invitations: query.data || [],
        ...query,
    };
};

export const useSetDefaultWorkspace = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (workspaceId: string) => {
            await workspaceService.setDefaultWorkspace(workspaceId);
            return workspaceId;
        },
        onMutate: (workspaceId) => {
            const previousWorkspaceId = localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY);
            localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, workspaceId);
            return { previousWorkspaceId };
        },
        onError: (_error, _workspaceId, context) => {
            if (context?.previousWorkspaceId) {
                localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, context.previousWorkspaceId);
                return;
            }
            localStorage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
        },
        onSuccess: (workspaceId) => {
            localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, workspaceId);
            queryClient.invalidateQueries();
        },
    });
};

export const useInviteWorkspaceMember = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: InviteWorkspaceMemberPayload) =>
            workspaceService.inviteWorkspaceMember(workspaceId as string, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_MEMBERS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_INVITATIONS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useUpdateWorkspaceMember = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ membershipId, payload }: { membershipId: string; payload: UpdateWorkspaceMemberPayload }) =>
            workspaceService.updateWorkspaceMember(workspaceId as string, membershipId, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_MEMBERS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useRemoveWorkspaceMember = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (membershipId: string) => workspaceService.removeWorkspaceMember(workspaceId as string, membershipId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_MEMBERS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useRevokeWorkspaceInvitation = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (invitationId: string) =>
            workspaceService.revokeWorkspaceInvitation(workspaceId as string, invitationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_INVITATIONS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useResendWorkspaceInvitation = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (invitationId: string) =>
            workspaceService.resendWorkspaceInvitation(workspaceId as string, invitationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_INVITATIONS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useAcceptMyWorkspaceInvitation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (invitationId: string) =>
            workspaceService.acceptMyWorkspaceInvitation(invitationId),
        onSuccess: (membership) => {
            localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, membership.workspace.id);
            queryClient.invalidateQueries({ queryKey: MY_WORKSPACE_INVITATIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useLeaveWorkspace = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => workspaceService.leaveWorkspace(workspaceId as string),
        onSuccess: () => {
            if (workspaceId && localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY) === workspaceId) {
                localStorage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
            }
            queryClient.invalidateQueries();
        },
    });
};

export const useTransferWorkspaceOwnership = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (membershipId: string) =>
            workspaceService.transferWorkspaceOwnership(workspaceId as string, { membership_id: membershipId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [...WORKSPACE_MEMBERS_QUERY_KEY, workspaceId] });
            queryClient.invalidateQueries({ queryKey: WORKSPACES_QUERY_KEY });
        },
    });
};

export const useDeleteWorkspace = (workspaceId?: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => workspaceService.deleteWorkspace(workspaceId as string),
        onSuccess: () => {
            if (workspaceId && localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY) === workspaceId) {
                localStorage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
            }
            queryClient.invalidateQueries();
        },
    });
};
