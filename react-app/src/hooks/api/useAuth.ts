import { useAuth as useAuthContext } from '../../contexts/AuthContext';

export const USER_QUERY_KEY = ['currentUser'];

export const useAuth = () => {
    const auth = useAuthContext();

    return {
        user: auth.user,
        isAuthenticated: auth.isAuthenticated,
        isLoading: auth.isLoading,
        isError: false,
        error: null,
        login: auth.login,
        isLoggingIn: false,
        logout: auth.logout,
        isLoggingOut: false,
        register: auth.register,
        isRegistering: false,
    };
};
