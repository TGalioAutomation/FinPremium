import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountService } from '../../services/api/accountService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type {
    BankAccount,
    AccountTotals,
    PaymentMethod,
    CreatePaymentMethodPayload,
    UpdateAccountPayload,
    RepayDebtPayload,
} from '../../services/api/accountService';
import { useAuth } from './useAuth';
import type { PaginatedResponse } from '../../services/api/pagination';
import {
    TRANSACTIONS_QUERY_KEY,
    DASHBOARD_KPI_QUERY_KEY,
    SPENDING_CATEGORY_QUERY_KEY,
    MONTHLY_TREND_QUERY_KEY,
} from './useTransactions';

export const ACCOUNTS_QUERY_KEY = ['accounts'];
export const ACCOUNT_TOTALS_QUERY_KEY = ['accounts', 'totals'];
export const PAYMENT_METHODS_QUERY_KEY = ['accounts', 'payment-methods'];

export const useAccounts = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const accountsQuery = useQuery<PaginatedResponse<BankAccount>, Error>({
        queryKey: [...ACCOUNTS_QUERY_KEY, activeWorkspaceId],
        queryFn: accountService.getAccounts,
        enabled: isAuthenticated,
    });

    const totalsQuery = useQuery<AccountTotals, Error>({
        queryKey: [...ACCOUNT_TOTALS_QUERY_KEY, activeWorkspaceId],
        queryFn: accountService.getAccountTotals,
        enabled: isAuthenticated,
    });

    return {
        accounts: accountsQuery.data?.results || [],
        accountCount: accountsQuery.data?.count || 0,
        isLoadingAccounts: accountsQuery.isLoading,
        isErrorAccounts: accountsQuery.isError,

        totals: totalsQuery.data,
        isLoadingTotals: totalsQuery.isLoading,
        isErrorTotals: totalsQuery.isError,

        refetchAll: () => {
            accountsQuery.refetch();
            totalsQuery.refetch();
        }
    };
};

export const useLinkAccount = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: accountService.linkAccount,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ACCOUNTS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: ACCOUNT_TOTALS_QUERY_KEY });
            // Invalidate dashboard/transactions as account additions effect totals
            queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
        },
    });
};

export const useUpdateAccount = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateAccountPayload }) =>
            accountService.updateAccount(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ACCOUNTS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: ACCOUNT_TOTALS_QUERY_KEY });
        },
    });
};

export const usePaymentMethods = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery<PaginatedResponse<PaymentMethod>, Error>({
        queryKey: [...PAYMENT_METHODS_QUERY_KEY, activeWorkspaceId],
        queryFn: accountService.getPaymentMethods,
        enabled: isAuthenticated,
    });

    return {
        ...query,
        paymentMethods: query.data?.results || [],
        paymentMethodCount: query.data?.count || 0,
    };
};

export const useCreatePaymentMethod = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreatePaymentMethodPayload) => accountService.createPaymentMethod(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: PAYMENT_METHODS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: ['subscription', 'overview'] });
        },
    });
};

export const useRepayDebt = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: RepayDebtPayload) => accountService.repayDebt(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ACCOUNTS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: ACCOUNT_TOTALS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: DASHBOARD_KPI_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: SPENDING_CATEGORY_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: MONTHLY_TREND_QUERY_KEY });
        },
    });
};
