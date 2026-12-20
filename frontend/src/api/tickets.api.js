import { apiClient, unwrap } from './axios';
export const ticketsApi = {
    async list(params = {}) {
        const { data } = await apiClient.get('/tickets', { params });
        return unwrap(data);
    },
    async get(id) {
        const { data } = await apiClient.get(`/tickets/${id}`);
        return unwrap(data);
    },
    async create(payload) {
        const { data } = await apiClient.post('/tickets', payload);
        return unwrap(data);
    },
    async update(id, payload) {
        const { data } = await apiClient.put(`/tickets/${id}`, payload);
        return unwrap(data);
    },
    async remove(id) {
        const { data } = await apiClient.delete(`/tickets/${id}`);
        return unwrap(data);
    },
    async assign(id, agentId) {
        const { data } = await apiClient.post(`/tickets/${id}/assign`, { agent_id: agentId });
        return unwrap(data);
    },
    async claim(id) {
        const { data } = await apiClient.post(`/tickets/${id}/claim`);
        return unwrap(data);
    },
    async history(id) {
        const { data } = await apiClient.get(`/tickets/${id}/history`);
        return unwrap(data);
    },
    async submitFeedback(id, payload) {
        const { data } = await apiClient.post(`/tickets/${id}/feedback`, payload);
        return unwrap(data);
    },
    async listMessages(id) {
        const { data } = await apiClient.get(`/tickets/${id}/messages`);
        return unwrap(data);
    },
    async sendMessage(id, payload) {
        const form = new FormData();
        form.append('body', payload.body);
        if (payload.is_internal_note)
            form.append('is_internal_note', '1');
        payload.attachments?.forEach((file) => form.append('attachments[]', file));
        const { data } = await apiClient.post(`/tickets/${id}/messages`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return unwrap(data);
    },
    /** Downloads an attachment as a Blob and triggers a browser save -- a
     * plain <a href> wouldn't carry the Authorization header this endpoint
     * requires. */
    async downloadAttachment(attachmentId, filename) {
        const response = await apiClient.get(`/attachments/${attachmentId}/download`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },
};
