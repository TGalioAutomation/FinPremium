import apiClient from './apiClient';
import { toPaginatedResponse, type PaginatedResponse } from './pagination';

export interface UserSettings {
    notif_budget_alerts?: boolean;
    notif_unusual_spending?: boolean;
    notif_bill_reminders?: boolean;
    notif_goal_milestones?: boolean;
    notif_weekly_summary?: boolean;
    notif_email?: boolean;
    notif_push?: boolean;
    theme?: 'light' | 'dark' | 'system';
    date_format?: string;
    number_format?: string;

    currency_preference?: string;
    theme_preference?: 'light' | 'dark' | 'system';
    email_notifications?: boolean;
    push_notifications?: boolean;
    weekly_report?: boolean;
    marketing_emails?: boolean;
    two_factor_enabled?: boolean;
}

export interface UserSession {
    id: string;
    device_name: string;
    ip_address: string | null;
    last_active: string;
    created_at: string;
    expires_at: string;
    is_active: boolean;
}

export interface SubscriptionHistoryEvent {
    id: string;
    event: 'upgraded' | 'downgraded' | 'cancelled' | 'renewed' | 'trial_started';
    from_plan: string | null;
    to_plan: string;
    billing_cycle: 'monthly' | 'annual' | null;
    amount_paid: string | null;
    currency: string;
    payment_ref: string;
    created_at: string;
}

export interface BillingPaymentMethod {
    id: string;
    type: 'credit_card' | 'debit_card' | 'apple_pay' | 'google_pay' | 'bank_transfer' | 'cash' | 'other';
    display_name: string;
    last4: string;
    brand: string;
    is_default: boolean;
    created_at: string;
}

export interface UpcomingInvoice {
    subtotal: string;
    tax: string;
    total: string;
    currency: string;
    due_date: string | null;
}

export interface SubscriptionOverview {
    current_plan: 'free' | 'premium';
    plan_label: string;
    billing_cycle: 'monthly' | 'annual' | null;
    renews_on: string | null;
    billing_email: string;
    autopay_enabled: boolean;
    default_payment_method: BillingPaymentMethod | null;
    upcoming_invoice: UpcomingInvoice;
}

export interface ChangePasswordPayload {
    current_password: string;
    new_password: string;
    new_password2: string;
}

const normalizeUserSettings = (settings: Record<string, unknown>): UserSettings => {
    const theme = settings.theme;
    const notifEmail = settings.notif_email;
    const notifPush = settings.notif_push;
    const notifWeeklySummary = settings.notif_weekly_summary;

    return {
        ...(settings as Partial<UserSettings>),
        theme_preference: theme === 'light' || theme === 'dark' || theme === 'system'
            ? theme
            : undefined,
        email_notifications: typeof notifEmail === 'boolean' ? notifEmail : undefined,
        push_notifications: typeof notifPush === 'boolean' ? notifPush : undefined,
        weekly_report: typeof notifWeeklySummary === 'boolean' ? notifWeeklySummary : undefined,
    };
};

const mapSettingsPatchPayload = (payload: Partial<UserSettings>) => {
    const mapped: Record<string, unknown> = { ...payload };

    if (payload.email_notifications !== undefined) {
        mapped.notif_email = payload.email_notifications;
        delete mapped.email_notifications;
    }

    if (payload.push_notifications !== undefined) {
        mapped.notif_push = payload.push_notifications;
        delete mapped.push_notifications;
    }

    if (payload.weekly_report !== undefined) {
        mapped.notif_weekly_summary = payload.weekly_report;
        delete mapped.weekly_report;
    }

    if (payload.theme_preference !== undefined) {
        mapped.theme = payload.theme_preference;
        delete mapped.theme_preference;
    }

    return mapped;
};

export const settingsService = {
    // Get user preferences
    getSettings: async (): Promise<UserSettings> => {
        const response = await apiClient.get('/users/me/settings/');
        return normalizeUserSettings(response.data);
    },

    // Update user preferences
    updateSettings: async (payload: Partial<UserSettings>): Promise<UserSettings> => {
        const response = await apiClient.patch('/users/me/settings/', mapSettingsPatchPayload(payload));
        return normalizeUserSettings(response.data);
    },

    // Get active user sessions
    getSessions: async (): Promise<PaginatedResponse<UserSession>> => {
        const response = await apiClient.get('/users/me/sessions/');
        return toPaginatedResponse<UserSession>(response.data);
    },

    // Revoke a specific session
    revokeSession: async (sessionId: string): Promise<void> => {
        await apiClient.delete(`/users/me/sessions/${sessionId}/`);
    },

    // Get subscription billing history
    getSubscriptionHistory: async (): Promise<PaginatedResponse<SubscriptionHistoryEvent>> => {
        const response = await apiClient.get('/users/me/subscription/history/');
        return toPaginatedResponse<SubscriptionHistoryEvent>(response.data);
    },

    // Get current subscription and invoice overview
    getSubscriptionOverview: async (): Promise<SubscriptionOverview> => {
        const response = await apiClient.get<SubscriptionOverview>('/users/me/subscription/overview/');
        return response.data;
    },

    changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
        await apiClient.post('/auth/change-password/', payload);
    }
};
