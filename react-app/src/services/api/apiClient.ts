import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
    ACTIVE_WORKSPACE_STORAGE_KEY,
    clearAuthStorage,
    getAccessToken,
    getRefreshToken,
    migrateLegacyTokenKeys,
    persistAccessToken,
} from './storage';
import { APP_LANGUAGE_STORAGE_KEY, DEFAULT_LANGUAGE, resolveLanguageFromValue } from '../../i18n/config';

const normalizeBaseUrl = () => {
    const configuredApiUrl = import.meta.env.VITE_API_URL;
    if (configuredApiUrl) {
        return configuredApiUrl.replace(/\/+$/, '');
    }

    const configuredHost = import.meta.env.VITE_API_BASE_URL;
    const host = (configuredHost || 'http://localhost:8000').replace(/\/+$/, '');
    return `${host}/api/v1`;
};

const BASE_URL = normalizeBaseUrl();
migrateLegacyTokenKeys();

const apiClient: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        const storedLanguage = typeof window !== 'undefined'
            ? resolveLanguageFromValue(window.localStorage.getItem(APP_LANGUAGE_STORAGE_KEY))
            : undefined;
        if (config.headers) {
            config.headers['Accept-Language'] = storedLanguage || DEFAULT_LANGUAGE;
        }
        const activeWorkspaceId = window.localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY);
        if (activeWorkspaceId && config.headers) {
            config.headers['X-Workspace-ID'] = activeWorkspaceId;
        }
        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        return apiClient(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = getRefreshToken();

            if (!refreshToken) {
                isRefreshing = false;
                clearAuthStorage();
                window.location.href = '/login';
                return Promise.reject(error);
            }

            try {
                const response = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
                    refresh: refreshToken,
                });

                const { access } = response.data;
                persistAccessToken(access);

                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${access}`;
                }

                processQueue(null, access);
                isRefreshing = false;

                return apiClient(originalRequest);
            } catch (err) {
                processQueue(err as AxiosError, null);
                isRefreshing = false;

                clearAuthStorage();
                window.location.href = '/login';

                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
