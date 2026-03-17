import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/api/settingsService';
import type {
    ChangePasswordPayload,
    UserSettings,
    UserSession,
    SubscriptionHistoryEvent,
    SubscriptionOverview,
} from '../../services/api/settingsService';
import type { PaginatedResponse } from '../../services/api/pagination';

export const SUBSCRIPTION_OVERVIEW_QUERY_KEY = ['subscription', 'overview'];
export const SUBSCRIPTION_HISTORY_QUERY_KEY = ['subscription', 'history'];

export const useUserSettings = () => {
    const query = useQuery({
        queryKey: ['settings'],
        queryFn: settingsService.getSettings,
    });

    return {
        ...query,
        settings: query.data,
    };
};

export const useUpdateSettings = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: Partial<UserSettings>) => settingsService.updateSettings(payload),
        onSuccess: (data) => {
            queryClient.setQueryData(['settings'], data);
        },
    });
};

export const useUserSessions = () => {
    const query = useQuery<PaginatedResponse<UserSession>>({
        queryKey: ['sessions'],
        queryFn: settingsService.getSessions,
    });

    return {
        ...query,
        sessions: query.data?.results ?? [],
        count: query.data?.count ?? 0,
    };
};

export const useRevokeSession = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (sessionId: string) => settingsService.revokeSession(sessionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sessions'] });
        },
    });
};

export const useSubscriptionHistory = () => {
    const query = useQuery<PaginatedResponse<SubscriptionHistoryEvent>>({
        queryKey: SUBSCRIPTION_HISTORY_QUERY_KEY,
        queryFn: settingsService.getSubscriptionHistory,
    });

    return {
        ...query,
        history: query.data?.results ?? [],
        count: query.data?.count ?? 0,
    };
};

export const useSubscriptionOverview = () => {
    const query = useQuery<SubscriptionOverview>({
        queryKey: SUBSCRIPTION_OVERVIEW_QUERY_KEY,
        queryFn: settingsService.getSubscriptionOverview,
    });

    return {
        ...query,
        overview: query.data,
    };
};

export const useChangePassword = () => {
    return useMutation({
        mutationFn: (payload: ChangePasswordPayload) => settingsService.changePassword(payload),
    });
};
