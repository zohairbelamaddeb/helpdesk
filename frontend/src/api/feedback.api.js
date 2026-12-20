import { apiClient, unwrap } from './axios';
export const feedbackApi = {
    async stats() {
        const { data } = await apiClient.get('/feedback/stats');
        return unwrap(data);
    },
};
