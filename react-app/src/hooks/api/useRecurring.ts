import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recurringService } from '../../services/api/recurringService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type { CreateRecurringPayload, RecurringPayment } from '../../services/api/recurringService';
import type { PaginatedResponse } from '../../services/api/pagination';
import { useAuth } from './useAuth';

const RECURRING_QUERY_KEY = ['recurring'];
const RECURRING_SUMMARY_QUERY_KEY = ['recurring', 'summary'];

export const useRecurringPayments = (params?: {
    status?: 'active' | 'paused' | 'cancelled';
    frequency?: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
    search?: string;
    category?: string;
    account?: string;
    auto_pay?: boolean;
    ordering?: 'next_due_date' | '-next_due_date' | 'amount' | '-amount' | 'merchant' | '-merchant';
}) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();
    const query = useQuery<PaginatedResponse<RecurringPayment>>({
        queryKey: [...RECURRING_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => recurringService.getRecurringPayments(params),
        enabled: isAuthenticated,
    });

    return {
        ...query,
        payments: query.data?.results ?? [],
        count: query.data?.count ?? 0,
    };
};

export const useRecurringSummary = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();
    const query = useQuery({
        queryKey: [...RECURRING_SUMMARY_QUERY_KEY, activeWorkspaceId],
        queryFn: recurringService.getRecurringSummary,
        enabled: isAuthenticated,
    });

    return {
        ...query,
        summary: query.data,
    };
};

export const useCreateRecurring = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateRecurringPayload) => recurringService.createRecurringPayment(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: RECURRING_SUMMARY_QUERY_KEY });
        },
    });
};

export const useUpdateRecurring = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateRecurringPayload> }) => 
            recurringService.updateRecurringPayment(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: RECURRING_SUMMARY_QUERY_KEY });
        },
    });
};

export const useTogglePauseRecurring = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => recurringService.togglePauseRecurringPayment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: RECURRING_SUMMARY_QUERY_KEY });
        },
    });
};

export const useDeleteRecurring = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => recurringService.deleteRecurringPayment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: RECURRING_SUMMARY_QUERY_KEY });
        },
    });
};
