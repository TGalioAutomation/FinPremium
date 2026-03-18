export const ACCESS_TOKEN_KEY = 'access_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';
export const USER_STORAGE_KEY = 'user';
export const ACTIVE_WORKSPACE_STORAGE_KEY = 'active_workspace_id';
export const USER_PROFILE_UPDATED_EVENT = 'finpremium:user-profile-updated';

const LEGACY_ACCESS_TOKEN_KEY = 'accessToken';
const LEGACY_REFRESH_TOKEN_KEY = 'refreshToken';

export const migrateLegacyTokenKeys = () => {
    const legacyAccess = localStorage.getItem(LEGACY_ACCESS_TOKEN_KEY);
    const legacyRefresh = localStorage.getItem(LEGACY_REFRESH_TOKEN_KEY);
    const currentAccess = localStorage.getItem(ACCESS_TOKEN_KEY);
    const currentRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);

    if (!currentAccess && legacyAccess) {
        localStorage.setItem(ACCESS_TOKEN_KEY, legacyAccess);
    }

    if (!currentRefresh && legacyRefresh) {
        localStorage.setItem(REFRESH_TOKEN_KEY, legacyRefresh);
    }

    if (legacyAccess) {
        localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
    }

    if (legacyRefresh) {
        localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
    }
};

export const getAccessToken = (): string | null => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const getActiveWorkspaceId = (): string | null => {
    if (typeof window === 'undefined') {
        return null;
    }
    return window.localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY);
};

export const persistAuthTokens = (tokens: { access: string; refresh: string }) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
    localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
    localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
};

export const persistAccessToken = (access: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
};

export const clearAuthStorage = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
    localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
};

export const notifyUserProfileUpdated = (patch?: { language?: string; currency?: string }) => {
    if (typeof window === 'undefined') {
        return;
    }
    window.dispatchEvent(new CustomEvent(USER_PROFILE_UPDATED_EVENT, { detail: patch || {} }));
};
