import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subscriptionsApi } from '@/api/subscriptions.api';
export const subscriptionKeys = {
    current: ['subscriptions', 'current'],
    plans: ['subscriptions', 'plans'],
};
export function useCurrentPlan() {
    return useQuery({ queryKey: subscriptionKeys.current, queryFn: () => subscriptionsApi.currentPlan() });
}
export function usePlans() {
    return useQuery({ queryKey: subscriptionKeys.plans, queryFn: () => subscriptionsApi.listPlans() });
}
export function useCreatePlan() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => subscriptionsApi.createPlan(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: subscriptionKeys.plans }),
    });
}
export function useUpdatePlan(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => subscriptionsApi.updatePlan(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: subscriptionKeys.plans }),
    });
}
export function useAssignPlanToOrganization() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => subscriptionsApi.assignPlanToOrganization(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['super-admin', 'organizations'] }),
    });
}
