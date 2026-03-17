import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { insightService } from '../../services/api/insightService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type { AIInsight } from '../../services/api/insightService';
import { useAuth } from './useAuth';

export const INSIGHTS_QUERY_KEY = ['insights'];

export const useInsights = (params?: { limit?: number; offset?: number; type?: string }) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<{ count: number; results: AIInsight[] }, Error>({
        queryKey: [...INSIGHTS_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => insightService.getInsights(params),
        enabled: isAuthenticated,
    });

    return {
        insights: query.data?.results || [],
        totalCount: query.data?.count || 0,
        ...query,
    };
};

export const useGenerateInsights = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: insightService.generateInsights,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: INSIGHTS_QUERY_KEY });
        },
    });
};

export const useDismissInsight = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: insightService.dismissInsight,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: INSIGHTS_QUERY_KEY });
        },
    });
};
