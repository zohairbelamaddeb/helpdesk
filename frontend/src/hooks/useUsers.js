import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
export const userKeys = {
    all: ['users'],
    list: (params) => [...userKeys.all, 'list', params],
    detail: (id) => [...userKeys.all, 'detail', id],
};
export function useUsersList(params) {
    return useQuery({ queryKey: userKeys.list(params), queryFn: () => usersApi.list(params), placeholderData: (p) => p });
}
export function useUser(id) {
    return useQuery({ queryKey: userKeys.detail(id ?? 0), queryFn: () => usersApi.get(id), enabled: !!id });
}
export function useUpdateUser(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => usersApi.update(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: userKeys.all });
        },
    });
}
export function useDeleteUser() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => usersApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
    });
}
export function useUpdateProfile() {
    return useMutation({ mutationFn: (payload) => usersApi.updateProfile(payload) });
}
