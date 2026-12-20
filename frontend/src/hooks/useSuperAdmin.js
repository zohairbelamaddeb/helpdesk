import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { superAdminApi } from '@/api/super-admin.api';
export const superAdminKeys = {
    organizations: (params) => ['super-admin', 'organizations', params],
    users: (params) => ['super-admin', 'users', params],
    stats: ['super-admin', 'stats'],
};
export function useSuperAdminOrganizations(params) {
    return useQuery({
        queryKey: superAdminKeys.organizations(params),
        queryFn: () => superAdminApi.listOrganizations(params),
        placeholderData: (p) => p,
    });
}
export function useSuperAdminUsers(params) {
    return useQuery({
        queryKey: superAdminKeys.users(params),
        queryFn: () => superAdminApi.listUsers(params),
        placeholderData: (p) => p,
    });
}
export function usePlatformStats() {
    return useQuery({ queryKey: superAdminKeys.stats, queryFn: () => superAdminApi.platformStats() });
}
export function useCreateOrganization() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => superAdminApi.createOrganization(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['super-admin', 'organizations'] }),
    });
}
export function useUpdateOrganizationStatus() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }) => superAdminApi.updateOrganizationStatus(id, status),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['super-admin', 'organizations'] }),
    });
}
