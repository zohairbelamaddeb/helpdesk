import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ticketsApi } from '@/api/tickets.api';
export const ticketKeys = {
    all: ['tickets'],
    lists: () => [...ticketKeys.all, 'list'],
    list: (params) => [...ticketKeys.lists(), params],
    details: () => [...ticketKeys.all, 'detail'],
    detail: (id) => [...ticketKeys.details(), id],
    history: (id) => [...ticketKeys.all, 'history', id],
    messages: (id) => [...ticketKeys.all, 'messages', id],
};
export function useTicketsList(params) {
    return useQuery({
        queryKey: ticketKeys.list(params),
        queryFn: () => ticketsApi.list(params),
        placeholderData: (prev) => prev,
    });
}
export function useTicket(id) {
    return useQuery({
        queryKey: ticketKeys.detail(id ?? 0),
        queryFn: () => ticketsApi.get(id),
        enabled: !!id,
    });
}
export function useTicketHistory(id) {
    return useQuery({
        queryKey: ticketKeys.history(id ?? 0),
        queryFn: () => ticketsApi.history(id),
        enabled: !!id,
    });
}
export function useTicketMessages(id) {
    return useQuery({
        queryKey: ticketKeys.messages(id ?? 0),
        queryFn: () => ticketsApi.listMessages(id),
        enabled: !!id,
    });
}
export function useCreateTicket() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => ticketsApi.create(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.lists() }),
    });
}
export function useUpdateTicket(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => ticketsApi.update(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
            qc.invalidateQueries({ queryKey: ticketKeys.lists() });
            qc.invalidateQueries({ queryKey: ticketKeys.history(id) });
        },
    });
}
export function useDeleteTicket() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => ticketsApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.lists() }),
    });
}
export function useAssignTicket(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (agentId) => ticketsApi.assign(id, agentId),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
            qc.invalidateQueries({ queryKey: ticketKeys.lists() });
            qc.invalidateQueries({ queryKey: ticketKeys.history(id) });
        },
    });
}
export function useClaimTicket(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: () => ticketsApi.claim(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
            qc.invalidateQueries({ queryKey: ticketKeys.lists() });
            qc.invalidateQueries({ queryKey: ticketKeys.history(id) });
        },
    });
}
export function useSendMessage(ticketId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => ticketsApi.sendMessage(ticketId, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ticketKeys.messages(ticketId) });
            qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) });
        },
    });
}
export function useSubmitFeedback(ticketId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => ticketsApi.submitFeedback(ticketId, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) }),
    });
}
