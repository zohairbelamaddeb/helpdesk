import { apiClient, unwrap } from './axios';
export const departmentsApi = {
    async list() {
        const { data } = await apiClient.get('/departments');
        return unwrap(data);
    },
    async create(payload) {
        const { data } = await apiClient.post('/departments', payload);
        return unwrap(data);
    },
    async update(id, payload) {
        const { data } = await apiClient.put(`/departments/${id}`, payload);
        return unwrap(data);
    },
    async remove(id) {
        const { data } = await apiClient.delete(`/departments/${id}`);
        return unwrap(data);
    },
    async assignAgents(id, agentIds) {
        const { data } = await apiClient.post(`/departments/${id}/agents`, {
            agent_ids: agentIds,
        });
        return unwrap(data);
    },
};
