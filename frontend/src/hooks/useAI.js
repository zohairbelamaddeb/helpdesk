import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiApi } from '@/api/ai.api';
import { ticketKeys } from '@/hooks/useTickets';
// Each AI action is modeled as an explicit, user-triggered mutation rather
// than an automatic query: AI calls can hit a real provider and cost
// tokens, so nothing here fires without the agent/client clicking a
// button. See API_DOCUMENTATION.md §19 -- every one of these can reject
// with a 503 ApiError when the provider isn't configured; components
// must surface that message, never fabricate a result.
export function useClassifyTicket(ticketId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: () => aiApi.classifyTicket(ticketId),
        onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) }),
    });
}
export function useCorrectClassification(ticketId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (category) => aiApi.correctClassification(ticketId, category),
        onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) }),
    });
}
export function useSuggestPriority(ticketId) {
    return useMutation({ mutationFn: () => aiApi.suggestPriority(ticketId) });
}
export function useAnalyzeSentiment() {
    return useMutation({ mutationFn: (messageId) => aiApi.analyzeSentiment(messageId) });
}
export function useSuggestReply(ticketId) {
    return useMutation({ mutationFn: () => aiApi.suggestReply(ticketId) });
}
export function useSummarizeTicket(ticketId) {
    return useMutation({ mutationFn: () => aiApi.summarizeTicket(ticketId) });
}
export function useSearchKnowledgeBaseAI() {
    return useMutation({ mutationFn: (problem) => aiApi.searchKnowledgeBase(problem) });
}
export function useSimilarResolutions(ticketId) {
    return useMutation({ mutationFn: () => aiApi.similarResolutions(ticketId) });
}
export function useTicketInsights() {
    return useQuery({ queryKey: ['ai', 'ticket-insights'], queryFn: () => aiApi.ticketInsights(), enabled: false });
}
export function useAIUsage() {
    return useQuery({ queryKey: ['ai', 'usage'], queryFn: () => aiApi.usage() });
}
