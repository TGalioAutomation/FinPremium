import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { USER_STORAGE_KEY, clearAuthStorage, notifyUserProfileUpdated } from '../../services/api/storage';
import { userService } from '../../services/api/userService';
import type {
    OnboardingProgress,
    UpdateUserProfilePayload,
    UpgradePlanPayload,
    UserProfile,
} from '../../services/api/userService';
import { useAuth } from './useAuth';

export const USER_ME_QUERY_KEY = ['users', 'me'];
export const USER_ONBOARDING_QUERY_KEY = ['users', 'onboarding'];

const persistAuthProfile = (profile: UserProfile) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        plan: profile.plan,
        currency: profile.currency,
        language: profile.language,
        timezone: profile.timezone,
        active_workspace_id: profile.active_workspace_id ?? null,
    }));
    notifyUserProfileUpdated({ language: profile.language, currency: profile.currency });
};

export const useMe = () => {
    const { isAuthenticated } = useAuth();

    const query = useQuery<UserProfile, Error>({
        queryKey: USER_ME_QUERY_KEY,
        queryFn: userService.getMe,
        enabled: isAuthenticated,
    });

    return {
        ...query,
        profile: query.data,
    };
};

export const useUpdateMe = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateUserProfilePayload) => userService.updateMe(payload),
        onSuccess: (profile) => {
            queryClient.setQueryData(USER_ME_QUERY_KEY, profile);
            persistAuthProfile(profile);
        },
    });
};

export const useOnboardingProgress = () => {
    const { isAuthenticated } = useAuth();

    const query = useQuery<OnboardingProgress, Error>({
        queryKey: USER_ONBOARDING_QUERY_KEY,
        queryFn: userService.getOnboardingProgress,
        enabled: isAuthenticated,
    });

    return {
        ...query,
        progress: query.data,
    };
};

export const useUpdateOnboardingProgress = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: Partial<OnboardingProgress>) => userService.updateOnboardingProgress(payload),
        onSuccess: (progress) => {
            queryClient.setQueryData(USER_ONBOARDING_QUERY_KEY, progress);
        },
    });
};

export const useUpgradePlan = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpgradePlanPayload) => userService.upgradePlan(payload),
        onSuccess: (profile) => {
            queryClient.setQueryData(USER_ME_QUERY_KEY, profile);
            queryClient.invalidateQueries({ queryKey: ['subscription', 'overview'] });
            queryClient.invalidateQueries({ queryKey: ['subscription', 'history'] });
            persistAuthProfile(profile);
        },
    });
};

export const useDeleteMe = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => userService.deleteMe(),
        onSuccess: () => {
            clearAuthStorage();
            queryClient.clear();
            window.location.href = '/login';
        },
    });
};
