import { apiClient, unwrap } from './axios';
export const slaApi = {
    async list() {
        const { data } = await apiClient.get('/sla');
        return unwrap(data);
    },
    async upsert(payload) {
        const { data } = await apiClient.post('/sla', payload);
        return unwrap(data);
    },
};
