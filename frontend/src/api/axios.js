import axios from 'axios';
import { tokenStorage } from '@/lib/token-storage';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1';
export const API_ASSET_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, '') + '/storage';
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        Accept: 'application/json',
    },
});
// Attach the bearer token to every outgoing request.
apiClient.interceptors.request.use((config) => {
    const token = tokenStorage.get();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
/**
 * Fired when a 401 is received so the app can clear the session and
 * redirect to /login. Wired up once, from AuthContext, to avoid a
 * circular import between the axios client and the auth context.
 */
let onUnauthorized = null;
export function registerUnauthorizedHandler(handler) {
    onUnauthorized = handler;
}
apiClient.interceptors.response.use((response) => response, (error) => {
    const normalized = normalizeError(error);
    if (normalized.status === 401) {
        onUnauthorized?.();
    }
    return Promise.reject(normalized);
});
function normalizeError(error) {
    if (!error.response) {
        return {
            status: null,
            message: "Impossible de contacter le serveur. Vérifiez votre connexion réseau.",
            isNetworkError: true,
        };
    }
    const { status, data } = error.response;
    // AI endpoints use our standard response envelope with HTTP 503 when
    // the provider is unavailable or misconfigured. Keep that actionable
    // message instead of replacing it with the generic 5xx fallback.
    if (status === 503 && data && 'success' in data && typeof data.message === 'string') {
        return {
            status,
            message: data.message,
            isNetworkError: false,
            isServerError: true,
        };
    }
    if (status >= 500) {
        return {
            status,
            message: 'Le serveur HelpDesk n’a pas pu traiter votre demande. Réessayez dans un instant.',
            isNetworkError: false,
            isServerError: true,
        };
    }
    // Laravel's default validation shape (422): { message, errors: {field: [msg]} }
    if (status === 422 && data && 'errors' in data && data.errors) {
        return {
            status,
            message: data.message ?? 'Les données envoyées ne sont pas valides.',
            fieldErrors: data.errors,
            isNetworkError: false,
        };
    }
    // Our custom envelope: { success: false, message, errors }
    if (data && 'success' in data) {
        return {
            status,
            message: data.message || fallbackMessageFor(status),
            isNetworkError: false,
        };
    }
    // Laravel default unwrapped shape (401 "Unauthenticated.", 403 abort(), etc.)
    if (data && 'message' in data && typeof data.message === 'string') {
        return { status, message: data.message, isNetworkError: false };
    }
    return { status, message: fallbackMessageFor(status), isNetworkError: false };
}
function fallbackMessageFor(status) {
    switch (status) {
        case 401:
            return 'Votre session a expiré. Veuillez vous reconnecter.';
        case 403:
            return "Vous n'avez pas la permission d'effectuer cette action.";
        case 404:
            return "La ressource demandée est introuvable.";
        case 409:
            return 'Un conflit est survenu avec les données actuelles.';
        case 429:
            return 'Trop de requêtes. Veuillez patienter un instant.';
        case 503:
            return "Ce service est momentanément indisponible.";
        default:
            return "Une erreur inattendue est survenue. Veuillez réessayer.";
    }
}
/** Unwraps our standard `{ success, message, data }` envelope. */
export function unwrap(envelope) {
    return envelope.data;
}
