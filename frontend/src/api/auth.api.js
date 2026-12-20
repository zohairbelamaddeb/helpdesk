import { apiClient, unwrap } from './axios';
export const authApi = {
    async registerOrganization(payload) {
        const { data } = await apiClient.post('/auth/register-organization', payload);
        return unwrap(data);
    },
    async registerClient(payload) {
        const { data } = await apiClient.post('/auth/register-client', payload);
        return unwrap(data);
    },
    async login(payload) {
        const { data } = await apiClient.post('/auth/login', payload);
        return unwrap(data);
    },
    async logout() {
        const { data } = await apiClient.post('/auth/logout');
        return unwrap(data);
    },
    async me() {
        const { data } = await apiClient.get('/auth/me');
        return unwrap(data);
    },
    async forgotPassword(email) {
        const { data } = await apiClient.post('/auth/forgot-password', { email });
        return unwrap(data);
    },
    async resetPassword(payload) {
        const { data } = await apiClient.post('/auth/reset-password', payload);
        return unwrap(data);
    },
    async resendVerificationEmail() {
        const { data } = await apiClient.post('/auth/email/verification-notification');
        return unwrap(data);
    },
    /** Verifies an email using Laravel's signed URL; no session is required. */
    async verifyEmail(id, hash, queryString) {
        const { data } = await apiClient.get(`/auth/email/verify/${id}/${hash}${queryString}`);
        return unwrap(data);
    },
    async acceptInvitation(token, payload) {
        const { data } = await apiClient.post(`/invitations/${token}/accept`, payload);
        return unwrap(data);
    },
};
