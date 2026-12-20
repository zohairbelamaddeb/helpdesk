import { apiClient, unwrap } from './axios';
export const subscriptionsApi = {
    async currentPlan() {
        const { data } = await apiClient.get('/subscriptions/current');
        return unwrap(data);
    },
    // --- Super Admin plan management -----------------------------------
    async listPlans() {
        const { data } = await apiClient.get('/super-admin/plans');
        return unwrap(data);
    },
    async createPlan(payload) {
        const { data } = await apiClient.post('/super-admin/plans', payload);
        return unwrap(data);
    },
    async updatePlan(id, payload) {
        const { data } = await apiClient.patch(`/super-admin/plans/${id}`, payload);
        return unwrap(data);
    },
    async assignPlanToOrganization(payload) {
        const { data } = await apiClient.post('/super-admin/subscriptions', payload);
        return unwrap(data);
    },
};
