import { apiClient, unwrap } from './axios';
export const notificationsApi = {
    async list(unreadOnly = false) {
        const { data } = await apiClient.get('/notifications', {
            params: unreadOnly ? { unread_only: true } : undefined,
        });
        return unwrap(data);
    },
    async unreadCount() {
        const { data } = await apiClient.get('/notifications/unread-count');
        return unwrap(data);
    },
    async markAsRead(id) {
        const { data } = await apiClient.post(`/notifications/${id}/read`);
        return unwrap(data);
    },
    async markAllAsRead() {
        const { data } = await apiClient.post('/notifications/read-all');
        return unwrap(data);
    },
};
