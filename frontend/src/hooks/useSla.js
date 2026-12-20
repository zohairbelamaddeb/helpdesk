import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { slaApi } from '@/api/sla.api';
export const slaKeys = { all: ['sla'] };
export function useSlaConfigurations() {
    return useQuery({ queryKey: slaKeys.all, queryFn: () => slaApi.list() });
}
export function useUpsertSla() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => slaApi.upsert(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: slaKeys.all }),
    });
}
