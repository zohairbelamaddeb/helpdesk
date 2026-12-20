import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { registerUnauthorizedHandler } from '@/api/axios';
import { tokenStorage } from '@/lib/token-storage';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const queryClient = useQueryClient();
    const [user, setUserState] = useState(null);
    const [isBootstrapping, setIsBootstrapping] = useState(true);
    const clearSession = useCallback(() => {
        tokenStorage.clear();
        queryClient.clear();
        setUserState(null);
    }, [queryClient]);
    const setSession = useCallback((sessionUser, token) => {
        queryClient.clear();
        tokenStorage.set(token);
        setUserState(sessionUser);
    }, [queryClient]);
    // Restore session on first load if a token is already stored.
    useEffect(() => {
        const token = tokenStorage.get();
        if (!token) {
            setIsBootstrapping(false);
            return;
        }
        authApi
            .me()
            .then((restoredUser) => setUserState(restoredUser))
            .catch(() => clearSession())
            .finally(() => setIsBootstrapping(false));
    }, [clearSession]);
    // Any 401 from the API (expired/invalid token) clears the session so
    // ProtectedRoute redirects to /login.
    useEffect(() => {
        registerUnauthorizedHandler(() => clearSession());
    }, [clearSession]);
    const login = useCallback(async (payload) => {
        const { user: loggedInUser, token } = await authApi.login(payload);
        setSession(loggedInUser, token);
        return loggedInUser;
    }, [setSession]);
    const registerOrganization = useCallback(async (payload) => {
        const result = await authApi.registerOrganization(payload);
        setSession(result.user, result.token);
        return result.user;
    }, [setSession]);
    const registerClient = useCallback(async (payload) => {
        const result = await authApi.registerClient(payload);
        setSession(result.user, result.token);
        return result.user;
    }, [setSession]);
    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        }
        finally {
            clearSession();
        }
    }, [clearSession]);
    const refreshUser = useCallback(async () => {
        const freshUser = await authApi.me();
        setUserState(freshUser);
    }, []);
    // Temporary admin access is recalculated by the API. Refresh an acting
    // agent's role when they return to the tab and periodically while it is
    // open, so the UI follows a real admin returning to the organization.
    useEffect(() => {
        if (!user?.is_acting_admin) return;
        const syncActingAdminStatus = () => {
            if (document.visibilityState === 'visible') {
                refreshUser().catch(() => {});
            }
        };
        window.addEventListener('focus', syncActingAdminStatus);
        document.addEventListener('visibilitychange', syncActingAdminStatus);
        const interval = window.setInterval(syncActingAdminStatus, 60_000);
        return () => {
            window.removeEventListener('focus', syncActingAdminStatus);
            document.removeEventListener('visibilitychange', syncActingAdminStatus);
            window.clearInterval(interval);
        };
    }, [refreshUser, user?.is_acting_admin]);
    return (<AuthContext.Provider value={{
            user,
            isBootstrapping,
            isAuthenticated: !!user,
            login,
            registerOrganization,
            registerClient,
            logout,
            setSession,
            setUser: setUserState,
            refreshUser,
        }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be used within an AuthProvider');
    return ctx;
}
