import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../../services/api/notificationService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type { Notification } from '../../services/api/notificationService';
import { useAuth } from './useAuth';

export const NOTIFICATIONS_QUERY_KEY = ['notifications'];
export const NOTIFICATIONS_UNREAD_COUNT_KEY = ['notifications_unread_count'];

export const useNotifications = (params?: { limit?: number; offset?: number; is_read?: boolean }) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<{ count: number; results: Notification[] }, Error>({
        queryKey: [...NOTIFICATIONS_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => notificationService.getNotifications(params),
        enabled: isAuthenticated,
    });

    return {
        notifications: query.data?.results || [],
        totalCount: query.data?.count || 0,
        ...query,
    };
};

export const useUnreadNotificationCount = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<number, Error>({
        queryKey: [...NOTIFICATIONS_UNREAD_COUNT_KEY, activeWorkspaceId],
        queryFn: notificationService.getUnreadCount,
        enabled: isAuthenticated,
        // Optional: refetch periodically for real-time feel (e.g., every 60s)
        refetchInterval: 60000,
    });

    return {
        count: query.data || 0,
        ...query,
    };
};

export const useMarkNotificationRead = () => {
    const queryClient = useQueryClient();
    const activeWorkspaceId = getActiveWorkspaceId();
    const unreadCountKey = [...NOTIFICATIONS_UNREAD_COUNT_KEY, activeWorkspaceId];

    return useMutation({
        mutationFn: notificationService.markAsRead,
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
            await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_UNREAD_COUNT_KEY });

            const previousLists = queryClient.getQueriesData<{ count: number; results: Notification[] }>({
                queryKey: NOTIFICATIONS_QUERY_KEY,
            });
            const previousCount = queryClient.getQueryData<number>(unreadCountKey);

            let didChangeUnread = false;
            queryClient.setQueriesData<{ count: number; results: Notification[] }>({
                queryKey: NOTIFICATIONS_QUERY_KEY,
            }, (old) => {
                if (!old) return old;
                const nextResults = old.results.map((notification) => {
                    if (notification.id === id && !notification.is_read) {
                        didChangeUnread = true;
                        return { ...notification, is_read: true };
                    }
                    return notification;
                });
                return { ...old, results: nextResults };
            });

            if (didChangeUnread) {
                queryClient.setQueryData<number>(unreadCountKey, (old) => Math.max((old || 0) - 1, 0));
            }

            return { previousLists, previousCount };
        },
        onError: (_error, _id, context) => {
            if (!context) return;
            for (const [key, value] of context.previousLists) {
                queryClient.setQueryData(key, value);
            }
            if (context.previousCount !== undefined) {
                queryClient.setQueryData(unreadCountKey, context.previousCount);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_UNREAD_COUNT_KEY });
        },
    });
};

export const useMarkAllNotificationsRead = () => {
    const queryClient = useQueryClient();
    const activeWorkspaceId = getActiveWorkspaceId();
    const unreadCountKey = [...NOTIFICATIONS_UNREAD_COUNT_KEY, activeWorkspaceId];

    return useMutation({
        mutationFn: notificationService.markAllAsRead,
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
            await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_UNREAD_COUNT_KEY });

            const previousLists = queryClient.getQueriesData<{ count: number; results: Notification[] }>({
                queryKey: NOTIFICATIONS_QUERY_KEY,
            });
            const previousCount = queryClient.getQueryData<number>(unreadCountKey);

            queryClient.setQueriesData<{ count: number; results: Notification[] }>({
                queryKey: NOTIFICATIONS_QUERY_KEY,
            }, (old) => {
                if (!old) return old;
                return {
                    ...old,
                    results: old.results.map((notification) => ({ ...notification, is_read: true })),
                };
            });
            queryClient.setQueryData(unreadCountKey, 0);

            return { previousLists, previousCount };
        },
        onError: (_error, _variables, context) => {
            if (!context) return;
            for (const [key, value] of context.previousLists) {
                queryClient.setQueryData(key, value);
            }
            if (context.previousCount !== undefined) {
                queryClient.setQueryData(unreadCountKey, context.previousCount);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_UNREAD_COUNT_KEY });
        },
    });
};
