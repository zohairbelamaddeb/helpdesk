import { apiClient, unwrap } from './axios';
export const usersApi = {
    async list(params = {}) {
        const { data } = await apiClient.get('/users', { params });
        return unwrap(data);
    },
    async get(id) {
        const { data } = await apiClient.get(`/users/${id}`);
        return unwrap(data);
    },
    async update(id, payload) {
        const { data } = await apiClient.put(`/users/${id}`, payload);
        return unwrap(data);
    },
    async remove(id) {
        const { data } = await apiClient.delete(`/users/${id}`);
        return unwrap(data);
    },
    async updateProfile(payload) {
        const { data } = await apiClient.put('/profile', payload);
        return unwrap(data);
    },
};
