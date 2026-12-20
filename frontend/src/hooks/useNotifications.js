import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/api/notifications.api';
export const notificationKeys = {
    all: ['notifications'],
    list: (unreadOnly) => [...notificationKeys.all, 'list', unreadOnly],
    unreadCount: () => [...notificationKeys.all, 'unread-count'],
};
export function useNotificationsList(unreadOnly = false) {
    return useQuery({ queryKey: notificationKeys.list(unreadOnly), queryFn: () => notificationsApi.list(unreadOnly) });
}
export function useUnreadCount() {
    return useQuery({
        queryKey: notificationKeys.unreadCount(),
        queryFn: () => notificationsApi.unreadCount(),
        refetchInterval: 30_000, // poll every 30s -- no broadcast driver wired up in the backend yet
    });
}
export function useMarkNotificationRead() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => notificationsApi.markAsRead(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
    });
}
export function useMarkAllNotificationsRead() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: () => notificationsApi.markAllAsRead(),
        onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
    });
}
