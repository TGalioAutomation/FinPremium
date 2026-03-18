import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import apiClient from '../services/api/apiClient';
import {
    ACTIVE_WORKSPACE_STORAGE_KEY,
    clearAuthStorage,
    getAccessToken,
    getRefreshToken,
    migrateLegacyTokenKeys,
    notifyUserProfileUpdated,
    persistAuthTokens,
    USER_STORAGE_KEY,
} from '../services/api/storage';

interface User {
    id: string;
    email: string;
    full_name: string;
    plan: string;
    currency?: string;
    language?: string;
    timezone?: string;
    active_workspace_id?: string | null;
}

interface LoginCredentials {
    email: string;
    password: string;
}

interface RegisterPayload {
    email: string;
    full_name: string;
    password: string;
    password2?: string;
    password_confirm?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (userData: RegisterPayload) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const applyUserProfile = (profile: User) => {
        setUser(profile);
        setIsAuthenticated(true);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
        if (profile.active_workspace_id) {
            localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, profile.active_workspace_id);
        } else {
            localStorage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
        }
        notifyUserProfileUpdated({ language: profile.language, currency: profile.currency });
    };

    useEffect(() => {
        const initializeAuth = async () => {
            migrateLegacyTokenKeys();

            try {
                const storedUser = localStorage.getItem(USER_STORAGE_KEY);
                const token = getAccessToken();

                if (!token) {
                    setUser(null);
                    setIsAuthenticated(false);
                    return;
                }

                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as User;
                        applyUserProfile(parsedUser);
                    } catch {
                        // Invalid stale data in localStorage should not break token-based rehydration.
                        localStorage.removeItem(USER_STORAGE_KEY);
                    }
                }

                try {
                    const res = await apiClient.get<User>('/users/me/');
                    applyUserProfile(res.data);
                } catch {
                    clearAuthStorage();
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } catch (error) {
                console.error('Auth initialization failed', error);
                clearAuthStorage();
                setUser(null);
                setIsAuthenticated(false);
            } finally {
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, []);

    const login = async (credentials: LoginCredentials) => {
        const response = await apiClient.post('/auth/login/', credentials);
        const { user: profile, access, refresh } = response.data as {
            user?: User;
            access: string;
            refresh: string;
        };

        persistAuthTokens({ access, refresh });
        if (profile) {
            applyUserProfile(profile);
            return;
        }

        const meResponse = await apiClient.get<User>('/users/me/');
        applyUserProfile(meResponse.data);
    };

    const register = async (userData: RegisterPayload) => {
        const payload = {
            email: userData.email,
            full_name: userData.full_name,
            password: userData.password,
            password2: userData.password2 || userData.password_confirm || '',
        };
        const response = await apiClient.post('/auth/register/', payload);
        const { user: profile, access, refresh } = response.data as {
            user?: User;
            access: string;
            refresh: string;
        };

        persistAuthTokens({ access, refresh });
        if (profile) {
            applyUserProfile(profile);
            return;
        }

        const meResponse = await apiClient.get<User>('/users/me/');
        applyUserProfile(meResponse.data);
    };

    const logout = async () => {
        try {
            const refresh = getRefreshToken();
            if (refresh) {
                await apiClient.post('/auth/logout/', { refresh });
            }
        } catch (e) {
            console.error('Logout request failed', e);
        } finally {
            clearAuthStorage();
            setUser(null);
            setIsAuthenticated(false);
            window.location.href = '/login';
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background-light">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
