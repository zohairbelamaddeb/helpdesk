import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invitationsApi } from '@/api/invitations.api';
export const invitationKeys = { all: ['invitations'] };
export function useInvitations() {
    return useQuery({ queryKey: invitationKeys.all, queryFn: () => invitationsApi.list() });
}
export function useCreateInvitation() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => invitationsApi.create(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: invitationKeys.all }),
    });
}
export function useRevokeInvitation() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => invitationsApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: invitationKeys.all }),
    });
}
