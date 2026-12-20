import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { knowledgeBaseApi } from '@/api/knowledge-base.api';
export const kbKeys = {
    all: ['knowledge-base'],
    list: (params) => [...kbKeys.all, 'list', params],
    detail: (id) => [...kbKeys.all, 'detail', id],
};
export function useArticles(params) {
    return useQuery({ queryKey: kbKeys.list(params), queryFn: () => knowledgeBaseApi.list(params), placeholderData: (p) => p });
}
export function useArticle(id) {
    return useQuery({ queryKey: kbKeys.detail(id ?? 0), queryFn: () => knowledgeBaseApi.get(id), enabled: !!id });
}
export function useCreateArticle() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => knowledgeBaseApi.create(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: kbKeys.all }),
    });
}
export function useUpdateArticle(id) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload) => knowledgeBaseApi.update(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: kbKeys.all }),
    });
}
export function useDeleteArticle() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id) => knowledgeBaseApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: kbKeys.all }),
    });
}
