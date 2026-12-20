import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { organizationsApi } from '@/api/organizations.api';
export const organizationKeys = { current: ['organization', 'current'] };
export function useCurrentOrganization() {
    return useQuery({ queryKey: organizationKeys.current, queryFn: () => organizationsApi.getCurrent() });
}
export function useUpdateOrganization() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => organizationsApi.updateCurrent(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: organizationKeys.current }),
    });
}
export function useUploadOrganizationLogo() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (file) => organizationsApi.uploadLogo(file),
        onSuccess: () => qc.invalidateQueries({ queryKey: organizationKeys.current }),
    });
}
