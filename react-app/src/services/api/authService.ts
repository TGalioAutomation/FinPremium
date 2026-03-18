import apiClient from './apiClient';
import {
    clearAuthStorage,
    getRefreshToken,
    notifyUserProfileUpdated,
    persistAuthTokens,
    USER_STORAGE_KEY,
} from './storage';

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface LoginResponse extends AuthTokens {
    user: User;
}

export interface User {
    id: string;
    email: string;
    full_name: string;
    plan: string;
    currency?: string;
    language?: string;
}

export interface RegisterRequest {
    email: string;
    full_name: string;
    password: string;
    password2?: string;
    password_confirm?: string;
}

export const authService = {
    /**
     * Login to the application
     */
    login: async (email: string, password: string): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>('/auth/login/', { email, password });

        persistAuthTokens({
            access: response.data.access,
            refresh: response.data.refresh,
        });
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data.user));
        notifyUserProfileUpdated({ language: response.data.user?.language, currency: response.data.user?.currency });

        return response.data;
    },

    /**
     * Register a new user
     */
    register: async (userData: RegisterRequest): Promise<LoginResponse> => {
        const payload = {
            ...userData,
            password2: userData.password2 || userData.password_confirm || '',
        };
        const response = await apiClient.post<LoginResponse>('/auth/register/', payload);

        persistAuthTokens({
            access: response.data.access,
            refresh: response.data.refresh,
        });
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data.user));
        notifyUserProfileUpdated({ language: response.data.user?.language, currency: response.data.user?.currency });

        return response.data;
    },

    /**
     * Logout user
     */
    logout: async (): Promise<void> => {
        const refresh = getRefreshToken();
        if (refresh) {
            try {
                await apiClient.post('/auth/logout/', { refresh });
            } catch (error) {
                console.error('Logout failed:', error);
            }
        }
        clearAuthStorage();
        window.location.href = '/login';
    },

    /**
     * Use jwt-decode (or equivalent) in a real scenario, or fetch current user profile
     */
    getCurrentUser: async (): Promise<User> => {
        const response = await apiClient.get<User>('/users/me/');
        return response.data;
    }
};
