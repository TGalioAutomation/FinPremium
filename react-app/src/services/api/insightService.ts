import apiClient from './apiClient';

export interface AIInsight {
    id: string;
    type: 'spending_trend' | 'budget_suggestion' | 'saving_opportunity' | 'unusual_activity' | 'subscription_review' | 'category_breakdown';
    title: string;
    body: string;
    cta_label: string;
    cta_url: string;
    is_dismissed: boolean;
    score: number;
    generated_at: string;
    expires_at: string | null;
}

export const insightService = {
    /**
     * Get active paginated AI insights
     */
    getInsights: async (params?: { limit?: number; offset?: number; type?: string }): Promise<{ count: number; results: AIInsight[] }> => {
        const response = await apiClient.get<{ count: number; results: AIInsight[] }>('/insights/', { params });
        return response.data;
    },

    /**
     * Queue a celery task to generate new insights for the current user
     */
    generateInsights: async (): Promise<{ detail: string }> => {
        const response = await apiClient.post<{ detail: string }>('/insights/generate/');
        return response.data;
    },

    /**
     * Dismiss a specific insight so it stops showing in the active feed
     */
    dismissInsight: async (id: string): Promise<void> => {
        await apiClient.post(`/insights/${id}/dismiss/`);
    }
};
