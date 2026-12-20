import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { departmentsApi } from '@/api/departments.api';
export const departmentKeys = { all: ['departments'] };
export function useDepartments() {
    return useQuery({ queryKey: departmentKeys.all, queryFn: () => departmentsApi.list() });
}
export function useCreateDepartment() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => departmentsApi.create(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
    });
}
export function useUpdateDepartment(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => departmentsApi.update(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
    });
}
export function useDeleteDepartment() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => departmentsApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
    });
}
export function useAssignDepartmentAgents(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (agentIds) => departmentsApi.assignAgents(id, agentIds),
        onSuccess: () => qc.invalidateQueries({ queryKey: departmentKeys.all }),
    });
}
