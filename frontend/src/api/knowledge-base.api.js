import { apiClient, unwrap } from './axios';
export const knowledgeBaseApi = {
    async list(params = {}) {
        const { data } = await apiClient.get('/knowledge-base', {
            params,
        });
        return unwrap(data);
    },
    async get(id) {
        const { data } = await apiClient.get(`/knowledge-base/${id}`);
        return unwrap(data);
    },
    async create(payload) {
        const { data } = await apiClient.post('/knowledge-base', payload);
        return unwrap(data);
    },
    async update(id, payload) {
        const { data } = await apiClient.put(`/knowledge-base/${id}`, payload);
        return unwrap(data);
    },
    async remove(id) {
        const { data } = await apiClient.delete(`/knowledge-base/${id}`);
        return unwrap(data);
    },
};
