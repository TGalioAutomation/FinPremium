import apiClient from './apiClient';
import { toPaginatedResponse, type PaginatedResponse } from './pagination';

export interface RecurringPayment {
    id: string;
    merchant: string;
    description: string;
    amount: string;
    frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
    next_due_date: string;
    last_charged_at: string | null;
    status: 'active' | 'paused' | 'cancelled';
    auto_pay: boolean;
    account: string | null; // Account ID or nested object based on backend serializer
    category: string | null; // Category ID or nested object
    category_name?: string;
    category_color?: string;
    account_name?: string;
    days_until_due?: number;
    created_at: string;
    updated_at: string;
}

export interface RecurringSummary {
    total_monthly: number;
    active_count: number;
    due_this_week: number;
}

export interface CreateRecurringPayload {
    merchant: string;
    description?: string;
    amount: string;
    frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
    next_due_date: string;
    auto_pay?: boolean;
    account_id?: string | null;
    category_id?: string | null;
}

export const recurringService = {
    // List all recurring payments
    getRecurringPayments: async (params?: {
        status?: 'active' | 'paused' | 'cancelled';
        frequency?: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
        search?: string;
        category?: string;
        account?: string;
        auto_pay?: boolean;
        ordering?: 'next_due_date' | '-next_due_date' | 'amount' | '-amount' | 'merchant' | '-merchant';
    }): Promise<PaginatedResponse<RecurringPayment>> => {
        const response = await apiClient.get('/recurring/', { params });
        return toPaginatedResponse<RecurringPayment>(response.data);
    },

    // Get summary of active recurring payments
    getRecurringSummary: async (): Promise<RecurringSummary> => {
        const response = await apiClient.get<RecurringSummary>('/recurring/summary/');
        return response.data;
    },

    // Create a new recurring payment
    createRecurringPayment: async (payload: CreateRecurringPayload): Promise<RecurringPayment> => {
        const response = await apiClient.post<RecurringPayment>('/recurring/', {
            merchant: payload.merchant,
            description: payload.description,
            amount: payload.amount,
            frequency: payload.frequency,
            next_due_date: payload.next_due_date,
            auto_pay: payload.auto_pay,
            account: payload.account_id ?? null,
            category: payload.category_id ?? null,
        });
        return response.data;
    },

    // Update a recurring payment
    updateRecurringPayment: async (id: string, payload: Partial<CreateRecurringPayload>): Promise<RecurringPayment> => {
        const response = await apiClient.patch<RecurringPayment>(`/recurring/${id}/`, {
            ...(typeof payload.merchant !== 'undefined' ? { merchant: payload.merchant } : {}),
            ...(typeof payload.description !== 'undefined' ? { description: payload.description } : {}),
            ...(typeof payload.amount !== 'undefined' ? { amount: payload.amount } : {}),
            ...(typeof payload.frequency !== 'undefined' ? { frequency: payload.frequency } : {}),
            ...(typeof payload.next_due_date !== 'undefined' ? { next_due_date: payload.next_due_date } : {}),
            ...(typeof payload.auto_pay !== 'undefined' ? { auto_pay: payload.auto_pay } : {}),
            ...(typeof payload.account_id !== 'undefined' ? { account: payload.account_id } : {}),
            ...(typeof payload.category_id !== 'undefined' ? { category: payload.category_id } : {}),
        });
        return response.data;
    },

    // Pause/Resume a recurring payment
    togglePauseRecurringPayment: async (id: string): Promise<RecurringPayment> => {
        const response = await apiClient.post<RecurringPayment>(`/recurring/${id}/pause/`);
        return response.data;
    },

    // Delete a recurring payment
    deleteRecurringPayment: async (id: string): Promise<void> => {
        await apiClient.delete(`/recurring/${id}/`);
    }
};
