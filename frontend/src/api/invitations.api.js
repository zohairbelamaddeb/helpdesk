import { apiClient, unwrap } from './axios';
export const invitationsApi = {
    async list() {
        const { data } = await apiClient.get('/invitations');
        return unwrap(data);
    },
    async create(payload) {
        const { data } = await apiClient.post('/invitations', payload);
        return unwrap(data);
    },
    async remove(id) {
        const { data } = await apiClient.delete(`/invitations/${id}`);
        return unwrap(data);
    },
};
