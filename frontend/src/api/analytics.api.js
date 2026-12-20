import { apiClient, unwrap } from './axios';
export const analyticsApi = {
    async dashboard(params = {}) {
        const { data } = await apiClient.get('/analytics/dashboard', { params });
        return unwrap(data);
    },
    /** Streams a CSV file and triggers a browser download. */
    async exportCsv(params = {}) {
        const response = await apiClient.get('/analytics/export', { params, responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `tickets-export-${Date.now()}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },
};
