import { apiClient, unwrap } from './axios';
export const organizationsApi = {
    async getPublicPortal(slug) {
        const { data } = await apiClient.get(`/portal/${encodeURIComponent(slug)}`);
        return unwrap(data);
    },
    async getCurrent() {
        const { data } = await apiClient.get('/organizations/current');
        return unwrap(data);
    },
    async updateCurrent(payload) {
        const { data } = await apiClient.put('/organizations/current', payload);
        return unwrap(data);
    },
    async uploadLogo(file) {
        const form = new FormData();
        form.append('logo', file);
        const { data } = await apiClient.post('/organizations/current/logo', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return unwrap(data);
    },
};
