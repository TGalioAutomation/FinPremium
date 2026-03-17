import apiClient from './apiClient';

export interface Notification {
    id: string;
    type: 'ALERT' | 'UPDATE' | 'REMINDER' | 'SUCCESS';
    title: string;
    message: string;
    action_url: string | null;
    is_read: boolean;
    created_at: string;
}

export const notificationService = {
    /**
     * Get paginated notifications
     */
    getNotifications: async (params?: { limit?: number; offset?: number; is_read?: boolean }): Promise<{ count: number; results: Notification[] }> => {
        const response = await apiClient.get<{ count: number; results: Notification[] }>('/notifications/', { params });
        return response.data;
    },

    /**
     * Get count of unread notifications
     */
    getUnreadCount: async (): Promise<number> => {
        const response = await apiClient.get<{ unread_count: number }>('/notifications/unread-count/');
        return response.data.unread_count;
    },

    /**
     * Mark a single notification as read
     */
    markAsRead: async (id: string): Promise<Notification> => {
        const response = await apiClient.patch<Notification>(`/notifications/${id}/read/`);
        return response.data;
    },

    /**
     * Mark all notifications as read
     */
    markAllAsRead: async (): Promise<void> => {
        await apiClient.post('/notifications/mark-all-read/');
    }
};
