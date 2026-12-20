import { apiClient, unwrap } from './axios';
/**
 * Every call here can reject with an ApiError whose `status` is 503 when
 * the AI provider isn't configured or the request to it failed -- see
 * API_DOCUMENTATION.md §19. Callers must display that message as-is
 * rather than retrying silently or fabricating a result.
 */
export const aiApi = {
    async classifyTicket(ticketId) {
        const { data } = await apiClient.post(`/ai/tickets/${ticketId}/classify`);
        return unwrap(data);
    },
    async correctClassification(ticketId, category) {
        const { data } = await apiClient.post(`/ai/tickets/${ticketId}/classify/correct`, {
            category,
        });
        return unwrap(data);
    },
    async suggestPriority(ticketId) {
        const { data } = await apiClient.post(`/ai/tickets/${ticketId}/suggest-priority`);
        return unwrap(data);
    },
    async analyzeSentiment(messageId) {
        const { data } = await apiClient.post(`/ai/messages/${messageId}/analyze-sentiment`);
        return unwrap(data);
    },
    async suggestReply(ticketId) {
        const { data } = await apiClient.post(`/ai/tickets/${ticketId}/suggest-reply`);
        return unwrap(data);
    },
    async summarizeTicket(ticketId) {
        const { data } = await apiClient.post(`/ai/tickets/${ticketId}/summarize`);
        return unwrap(data);
    },
    async searchKnowledgeBase(problem) {
        const { data } = await apiClient.post('/ai/search-knowledge-base', {
            problem,
        });
        return unwrap(data);
    },
    async similarResolutions(ticketId) {
        const { data } = await apiClient.get(`/ai/tickets/${ticketId}/similar-resolutions`);
        return unwrap(data);
    },
    async ticketInsights() {
        const { data } = await apiClient.get('/ai/ticket-insights');
        return unwrap(data);
    },
    async usage() {
        const { data } = await apiClient.get('/ai/usage');
        return unwrap(data);
    },
};
