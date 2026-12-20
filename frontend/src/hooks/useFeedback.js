import { useQuery } from '@tanstack/react-query';
import { feedbackApi } from '@/api/feedback.api';
export function useFeedbackStats() {
    return useQuery({ queryKey: ['feedback', 'stats'], queryFn: () => feedbackApi.stats() });
}
