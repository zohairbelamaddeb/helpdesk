import { useMutation, useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api/analytics.api';
export function useAnalyticsDashboard(params) {
    return useQuery({
        queryKey: ['analytics', 'dashboard', params],
        queryFn: () => analyticsApi.dashboard(params),
    });
}
export function useExportCsv() {
    return useMutation({ mutationFn: (params) => analyticsApi.exportCsv(params) });
}
