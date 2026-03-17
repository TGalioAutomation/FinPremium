import apiClient from './apiClient';

export interface UserProfile {
    id: string;
    email: string;
    full_name: string;
    phone_number: string;
    bio: string;
    avatar: string | null;
    plan: 'free' | 'premium';
    billing_cycle: 'monthly' | 'annual' | null;
    plan_expires_at: string | null;
    currency: string;
    language: string;
    timezone: string;
    two_factor_enabled: boolean;
    is_premium: boolean;
    active_workspace_id?: string | null;
    created_at: string;
    updated_at: string;
}

export type UpdateUserProfilePayload = Partial<Pick<
    UserProfile,
    'full_name' | 'phone_number' | 'bio' | 'currency' | 'language' | 'timezone'
>>;

export interface OnboardingProgress {
    current_step: number;
    completed_at: string | null;
    skipped: boolean;
    metadata: Record<string, unknown>;
    updated_at: string;
    is_complete: boolean;
}

export interface UpgradePlanPayload {
    plan: 'free' | 'premium';
    billing_cycle?: 'monthly' | 'annual';
    payment_ref?: string;
}

export const userService = {
    getMe: async (): Promise<UserProfile> => {
        const response = await apiClient.get<UserProfile>('/users/me/');
        return response.data;
    },

    updateMe: async (payload: UpdateUserProfilePayload): Promise<UserProfile> => {
        const response = await apiClient.patch<UserProfile>('/users/me/', payload);
        return response.data;
    },

    deleteMe: async (): Promise<void> => {
        await apiClient.delete('/users/me/delete/');
    },

    getOnboardingProgress: async (): Promise<OnboardingProgress> => {
        const response = await apiClient.get<OnboardingProgress>('/users/me/onboarding/');
        return response.data;
    },

    updateOnboardingProgress: async (payload: Partial<OnboardingProgress>): Promise<OnboardingProgress> => {
        const response = await apiClient.patch<OnboardingProgress>('/users/me/onboarding/', payload);
        return response.data;
    },

    upgradePlan: async (payload: UpgradePlanPayload): Promise<UserProfile> => {
        const response = await apiClient.post<UserProfile>('/users/me/subscription/upgrade/', payload);
        return response.data;
    },
};
