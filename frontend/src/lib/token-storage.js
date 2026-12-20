/**
 * Centralizes where the Sanctum bearer token lives client-side. This is a
 * token API (not cookie/session-based Sanctum SPA auth), so the token must
 * be persisted somewhere accessible to JS to be re-attached on reload --
 * localStorage is the pragmatic choice here. It is never logged, never
 * rendered in the UI, and is only ever read by the axios interceptor and
 * the auth bootstrap routine.
 */
const TOKEN_KEY = 'helpdesk_token';
export const tokenStorage = {
    get() {
        try {
            return localStorage.getItem(TOKEN_KEY);
        }
        catch {
            return null;
        }
    },
    set(token) {
        try {
            localStorage.setItem(TOKEN_KEY, token);
        }
        catch {
            // Storage unavailable (private browsing, quota) -- the session simply
            // won't survive a reload; nothing else to do here.
        }
    },
    clear() {
        try {
            localStorage.removeItem(TOKEN_KEY);
        }
        catch {
            // ignore
        }
    },
};
