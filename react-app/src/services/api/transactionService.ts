import apiClient from './apiClient';
import { toPaginatedResponse } from './pagination';

export interface Category {
    id: string;
    name: string;
    type?: 'INCOME' | 'EXPENSE' | 'TRANSFER';
    icon?: string | null;
    color?: string | null;
}

export interface Transaction {
    id: string;
    amount: number | string;
    currency?: string | null;
    date: string;
    description: string;
    merchant: string;
    merchant_name?: string | null;
    type: 'debit' | 'credit';
    entry_kind?: 'standard' | 'debt_principal' | 'debt_interest' | 'debt_fee';
    status: 'completed' | 'pending' | 'failed' | 'cancelled';
    category: Category | null;
    account: string | null;
    created_by_name?: string | null;
    created_by_email?: string | null;
}

export interface DashboardKPIs {
    monthly_spend: number;
    monthly_income: number;
    daily_average: number;
    month: string;
}

export interface SpendingByCategory {
    category_id: string;
    category_name: string;
    category_color: string;
    total: number;
    count: number;
    percentage: number;
}

export interface MonthlyTrend {
    month: string;
    income: number;
    expenses: number;
    net: number;
}

export type TrendGroupBy = 'day' | 'month';

interface RawTransaction {
    id: string;
    amount: number | string;
    account_currency?: string | null;
    date: string;
    description: string;
    merchant?: string;
    merchant_name?: string | null;
    type: string;
    entry_kind?: string;
    status: string;
    category?: string | Category | null;
    category_name?: string;
    category_color?: string;
    account?: string | null;
    created_by_name?: string | null;
    created_by_email?: string | null;
}

const toBackendTxType = (value: string): 'debit' | 'credit' => {
    const normalized = value.toLowerCase();
    if (normalized === 'income' || normalized === 'credit') return 'credit';
    return 'debit';
};

const normalizeTypeFilter = (value?: string): 'debit' | 'credit' | undefined => {
    if (!value) return undefined;
    const normalized = value.toLowerCase();
    if (normalized === 'expense' || normalized === 'debit') return 'debit';
    if (normalized === 'income' || normalized === 'credit') return 'credit';
    return undefined;
};

const normalizeCategory = (raw: RawTransaction): Category | null => {
    if (!raw.category && !raw.category_name) return null;

    if (typeof raw.category === 'object' && raw.category !== null) {
        return {
            id: raw.category.id,
            name: raw.category.name,
            type: raw.category.type,
            icon: raw.category.icon || 'category',
            color: raw.category.color || raw.category_color || '#9CA3AF',
        };
    }

    return {
        id: typeof raw.category === 'string' ? raw.category : 'unknown',
        name: raw.category_name || 'Uncategorized',
        icon: 'category',
        color: raw.category_color || '#9CA3AF',
    };
};

const normalizeTransaction = (raw: RawTransaction): Transaction => {
    const merchant = raw.merchant || raw.merchant_name || 'Unknown merchant';
    return {
        id: raw.id,
        amount: raw.amount,
        currency: raw.account_currency ?? null,
        date: raw.date,
        description: raw.description,
        merchant,
        merchant_name: raw.merchant_name || raw.merchant || null,
        type: toBackendTxType(raw.type),
        entry_kind: (raw.entry_kind || 'standard').toLowerCase() as Transaction['entry_kind'],
        status: (raw.status || 'pending').toLowerCase() as Transaction['status'],
        category: normalizeCategory(raw),
        account: raw.account || null,
        created_by_name: raw.created_by_name || null,
        created_by_email: raw.created_by_email || null,
    };
};

export const transactionService = {
    /**
     * Get paginated transactions with advanced filtering
     */
    getTransactions: async (params?: { 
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
    }): Promise<{ count: number; results: Transaction[] }> => {
        const backendType = normalizeTypeFilter(params?.type);
        const requestParams = {
            ...params,
            ...(backendType ? { type: backendType } : {}),
        };

        if (!backendType) {
            delete requestParams.type;
        }

        const response = await apiClient.get('/transactions/', { params: requestParams });
        const paginated = toPaginatedResponse<RawTransaction>(response.data);
        return {
            count: paginated.count,
            results: paginated.results.map(normalizeTransaction),
        };
    },

    /**
     * Get categories list
     */
    getCategories: async (): Promise<Category[]> => {
        const response = await apiClient.get('/transactions/categories/');
        return toPaginatedResponse<Category>(response.data).results;
    },

    /**
     * Get dashboard KPIs (current month income/spend)
     */
    getDashboardKPIs: async (): Promise<DashboardKPIs> => {
        const response = await apiClient.get<DashboardKPIs>('/transactions/analytics/dashboard/');
        return response.data;
    },

    /**
     * Get spending grouped by category
     */
    getSpendingByCategory: async (params?: { date_from?: string; date_to?: string }): Promise<SpendingByCategory[]> => {
        const response = await apiClient.get<SpendingByCategory[]>('/transactions/analytics/by-category/', { params });
        return response.data;
    },

    /**
     * Get monthly income/expense trend
     */
    getMonthlyTrend: async (
        params?: { months?: number; date_from?: string; date_to?: string; group_by?: TrendGroupBy },
    ): Promise<MonthlyTrend[]> => {
        const response = await apiClient.get<MonthlyTrend[]>('/transactions/analytics/monthly-trend/', { params });
        return response.data;
    },

    /**
     * Create a new transaction
     */
    createTransaction: async (data: {
        amount: number;
        date: string;
        description: string;
        merchant_name?: string;
        type: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'debit' | 'credit';
        category_id?: string; // Optional category UUID (resolved from budget for expenses)
        account_id: string; // The selected UUID account
    }): Promise<Transaction> => {
        const response = await apiClient.post('/transactions/', {
            amount: data.amount,
            date: data.date,
            merchant: data.merchant_name || data.description || 'Expense',
            description: data.description,
            type: toBackendTxType(data.type),
            ...(data.category_id ? { category: data.category_id } : {}),
            account: data.account_id,
        });
        return normalizeTransaction(response.data as RawTransaction);
    },

    /**
     * Update an existing transaction
     */
    updateTransaction: async (id: string, data: Partial<Transaction>): Promise<Transaction> => {
        const response = await apiClient.patch(`/transactions/${id}/`, data);
        return normalizeTransaction(response.data as RawTransaction);
    },

    /**
     * Delete a transaction
     */
    deleteTransaction: async (id: string): Promise<void> => {
        await apiClient.delete(`/transactions/${id}/`);
    },

    /**
     * Delete a category
     */
    deleteCategory: async (id: string): Promise<void> => {
        await apiClient.delete(`/transactions/categories/${id}/`);
    },

    /**
     * Create a new category
     */
    createCategory: async (data: { name: string; icon?: string; color?: string }): Promise<Category> => {
        const response = await apiClient.post<Category>('/transactions/categories/', data);
        return response.data;
    },

    /**
     * Update an existing custom category
     */
    updateCategory: async (
        id: string,
        data: { name?: string; icon?: string; color?: string },
    ): Promise<Category> => {
        const response = await apiClient.patch<Category>(`/transactions/categories/${id}/`, data);
        return response.data;
    },
};
