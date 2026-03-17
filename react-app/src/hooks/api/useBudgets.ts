import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetService } from '../../services/api/budgetService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type { 
    BudgetQueryParams,
    CreateBudgetPayload, 
    CreateSavingsGoalPayload, 
    ContributeGoalPayload 
} from '../../services/api/budgetService';
import { useAuth } from './useAuth';

// --- Budgets Hooks ---

export const useBudgets = (params?: BudgetQueryParams) => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery({
        queryKey: ['budgets', activeWorkspaceId, params],
        queryFn: () => budgetService.getBudgets(params),
        enabled: isAuthenticated,
    });

    return {
        ...query,
        budgets: query.data?.results ?? [],
        count: query.data?.count ?? 0,
    };
};

export const useCreateBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateBudgetPayload) => budgetService.createBudget(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['budgets'] });
        },
    });
};

export const useUpdateBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateBudgetPayload> }) => 
            budgetService.updateBudget(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['budgets'] });
        },
    });
};

export const useDeleteBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => budgetService.deleteBudget(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['budgets'] });
        },
    });
};

// --- Savings Goals Hooks ---

export const useSavingsGoals = () => {
    const { isAuthenticated } = useAuth();
    const activeWorkspaceId = getActiveWorkspaceId();

    const query = useQuery({
        queryKey: ['savings-goals', activeWorkspaceId],
        queryFn: budgetService.getSavingsGoals,
        enabled: isAuthenticated,
    });

    return {
        ...query,
        savingsGoals: query.data?.results ?? [],
        count: query.data?.count ?? 0,
    };
};

export const useCreateSavingsGoal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateSavingsGoalPayload) => budgetService.createSavingsGoal(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
        },
    });
};

export const useUpdateGoal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateSavingsGoalPayload> }) => 
            budgetService.updateSavingsGoal(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
        },
    });
};

export const useContributeToGoal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: ContributeGoalPayload }) => 
            budgetService.contributeToGoal(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
        },
    });
};

export const useDeleteGoal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => budgetService.deleteSavingsGoal(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
        },
    });
};
