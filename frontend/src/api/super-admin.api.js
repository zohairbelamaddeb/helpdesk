import { apiClient, unwrap } from './axios';
export const superAdminApi = {
    async listOrganizations(params = {}) {
        const { data } = await apiClient.get('/super-admin/organizations', {
            params,
        });
        return unwrap(data);
    },
    async createOrganization(payload) {
        const { data } = await apiClient.post('/super-admin/organizations', payload);
        return unwrap(data);
    },
    async updateOrganizationStatus(id, status) {
        const { data } = await apiClient.patch(`/super-admin/organizations/${id}/status`, {
            status,
        });
        return unwrap(data);
    },
    async listUsers(params = {}) {
        const { data } = await apiClient.get('/super-admin/users', { params });
        return unwrap(data);
    },
    async platformStats() {
        const { data } = await apiClient.get('/super-admin/stats');
        return unwrap(data);
    },
};
