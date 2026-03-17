import apiClient from './apiClient';

export interface Category {
    id: string;
    name: string;
    type: 'INCOME' | 'EXPENSE';
    icon: string;
    color: string;
}

export interface Budget {
    id: string;
    name: string;
    amount: string;
    period: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    start_date: string;
    end_date: string;
    status: 'on_track' | 'at_risk' | 'over_budget' | 'completed';
    category?: Category | string | null;
    category_name?: string;
    spent?: number;
    remaining?: number;
    progress_percent?: number;
    created_at: string;
    updated_at: string;
}

export interface CreateBudgetPayload {
    name: string;
    amount: string | number;
    period?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    start_date: string;
    end_date: string;
    category?: string | null;
}

export interface BudgetQueryParams {
    scope?: 'current' | 'previous';
    period?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    status?: 'on_track' | 'at_risk' | 'over_budget' | 'completed';
    category?: string;
}

export interface SavingsGoal {
    id: string;
    name: string;
    description: string;
    target_amount: string;
    current_amount: string;
    deadline: string | null;
    status: 'in_progress' | 'completed' | 'paused';
    icon: string;
    color: string;
    savings_account?: string | null;
    savings_account_name?: string;
    created_at: string;
    updated_at: string;
    progress_percent?: number;
    remaining_amount?: number;
}

export interface CreateSavingsGoalPayload {
    name: string;
    description?: string;
    target_amount: string | number;
    deadline?: string | null;
    savings_account?: string;
    icon?: string;
    color?: string;
}

export interface ContributeGoalPayload {
    amount: string | number;
    source_account_id?: string;
    note?: string;
}

export const budgetService = {
    // ---- Budgets ----
    getBudgets: async (params?: BudgetQueryParams): Promise<{ count: number; results: Budget[] }> => {
        const response = await apiClient.get<{ count: number; results: Budget[] }>('/budgets/', { params });
        return response.data;
    },

    getBudget: async (id: string): Promise<Budget> => {
        const response = await apiClient.get<Budget>(`/budgets/${id}/`);
        return response.data;
    },

    createBudget: async (payload: CreateBudgetPayload): Promise<Budget> => {
        const response = await apiClient.post<Budget>('/budgets/', payload);
        return response.data;
    },

    updateBudget: async (id: string, payload: Partial<CreateBudgetPayload>): Promise<Budget> => {
        const response = await apiClient.patch<Budget>(`/budgets/${id}/`, payload);
        return response.data;
    },

    deleteBudget: async (id: string): Promise<void> => {
        await apiClient.delete(`/budgets/${id}/`);
    },

    // ---- Savings Goals ----
    getSavingsGoals: async (): Promise<{ count: number; results: SavingsGoal[] }> => {
        const response = await apiClient.get<{ count: number; results: SavingsGoal[] }>('/budgets/goals/');
        return response.data;
    },

    getSavingsGoal: async (id: string): Promise<SavingsGoal> => {
        const response = await apiClient.get<SavingsGoal>(`/budgets/goals/${id}/`);
        return response.data;
    },

    createSavingsGoal: async (payload: CreateSavingsGoalPayload): Promise<SavingsGoal> => {
        const response = await apiClient.post<SavingsGoal>('/budgets/goals/', payload);
        return response.data;
    },

    updateSavingsGoal: async (id: string, payload: Partial<CreateSavingsGoalPayload>): Promise<SavingsGoal> => {
        const response = await apiClient.patch<SavingsGoal>(`/budgets/goals/${id}/`, payload);
        return response.data;
    },

    contributeToGoal: async (id: string, payload: ContributeGoalPayload): Promise<SavingsGoal> => {
        const response = await apiClient.post<SavingsGoal>(`/budgets/goals/${id}/contribute/`, payload);
        return response.data;
    },

    deleteSavingsGoal: async (id: string): Promise<void> => {
        await apiClient.delete(`/budgets/goals/${id}/`);
    }
};
