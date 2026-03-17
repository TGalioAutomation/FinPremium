import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionService } from '../../services/api/transactionService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type {
    Transaction,
    DashboardKPIs,
    SpendingByCategory,
    MonthlyTrend,
    Category,
    TrendGroupBy,
} from '../../services/api/transactionService';
import { useAuth } from './useAuth';

export const TRANSACTIONS_QUERY_KEY = ['transactions'];
export const CATEGORIES_QUERY_KEY = ['categories'];
export const DASHBOARD_KPI_QUERY_KEY = ['dashboardKPIs'];
export const SPENDING_CATEGORY_QUERY_KEY = ['spendingByCategory'];
export const MONTHLY_TREND_QUERY_KEY = ['monthlyTrend'];

export const useTransactions = (params?: { 
    limit?: number; 
    offset?: number; 
    category?: string; 
    type?: string;
    created_by?: string;
    date_from?: string;
    date_to?: string;
    amount_min?: number;
    amount_max?: number;
    status?: string;
    search?: string;
}) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<{ count: number; results: Transaction[] }, Error>({
        queryKey: [...TRANSACTIONS_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => transactionService.getTransactions(params),
        enabled: isAuthenticated,
    });

    return {
        transactions: query.data?.results || [],
        totalCount: query.data?.count || 0,
        ...query,
    };
};

export const useCategories = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<Category[], Error>({
        queryKey: [...CATEGORIES_QUERY_KEY, activeWorkspaceId],
        queryFn: transactionService.getCategories,
        enabled: isAuthenticated,
    });

    return {
        categories: query.data || [],
        ...query,
    };
};

export const useDashboardKPIs = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<DashboardKPIs, Error>({
        queryKey: [...DASHBOARD_KPI_QUERY_KEY, activeWorkspaceId],
        queryFn: transactionService.getDashboardKPIs,
        enabled: isAuthenticated,
    });

    return {
        summary: query.data,
        ...query,
    };
};

export const useSpendingByCategory = (params?: { date_from?: string; date_to?: string }) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<SpendingByCategory[], Error>({
        queryKey: [...SPENDING_CATEGORY_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => transactionService.getSpendingByCategory(params),
        enabled: isAuthenticated,
    });

    return {
        spendingByCategory: query.data || [],
        ...query,
    };
};

export const useMonthlyTrend = (params?: { months?: number; date_from?: string; date_to?: string; group_by?: TrendGroupBy }) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<MonthlyTrend[], Error>({
        queryKey: [...MONTHLY_TREND_QUERY_KEY, activeWorkspaceId, params],
        queryFn: () => transactionService.getMonthlyTrend(params),
        enabled: isAuthenticated,
    });

    return {
        monthlyTrend: query.data || [],
        ...query,
    };
};

export const useCreateTransaction = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionService.createTransaction,
        onSuccess: () => {
            // Invalidate current cached list to trigger refetch
            queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: DASHBOARD_KPI_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: MONTHLY_TREND_QUERY_KEY });
        },
    });
};

export const useDeleteTransaction = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionService.deleteTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: DASHBOARD_KPI_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: MONTHLY_TREND_QUERY_KEY });
        },
    });
};

export const useBulkDeleteTransactions = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (ids: string[]) => {
            return Promise.all(ids.map(id => transactionService.deleteTransaction(id)));
        },
        onSuccess: () => {
            // Invalidate current cached list to trigger refetch
            queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: DASHBOARD_KPI_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: MONTHLY_TREND_QUERY_KEY });
        },
    });
};

export const useDeleteCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionService.deleteCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
            // Deleting a category might cascade or affect transactions/dashboard
            queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: DASHBOARD_KPI_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: MONTHLY_TREND_QUERY_KEY });
        },
    });
};

export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionService.createCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
        },
    });
};

export const useUpdateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: { name?: string; icon?: string; color?: string } }) =>
            transactionService.updateCategory(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
        },
    });
};
