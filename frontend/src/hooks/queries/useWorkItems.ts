import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  workItemsApi,
  type CreateWorkItemPayload,
  type UpdateWorkItemPayload,
} from "@/lib/api/workItems";
import type { WorkItem } from "@/lib/types";

export const workItemKeys = {
  all: ["work-items"] as const,
  byProject: (projectId: string) => ["work-items", "project", projectId] as const,
  detail: (id: string) => ["work-items", id] as const,
  comments: (id: string) => ["work-items", id, "comments"] as const,
  activity: (id: string) => ["work-items", id, "activity"] as const,
};

export function useWorkItems() {
  return useQuery({ queryKey: workItemKeys.all, queryFn: () => workItemsApi.list() });
}
export function useWorkItemsByProject(projectId: string | undefined) {
  return useQuery({
    queryKey: workItemKeys.byProject(projectId ?? ""),
    queryFn: () => workItemsApi.listByProject(projectId as string),
    enabled: Boolean(projectId),
  });
}
export function useWorkItem(id: string | undefined) {
  return useQuery({
    queryKey: workItemKeys.detail(id ?? ""),
    queryFn: () => workItemsApi.get(id as string),
    enabled: Boolean(id),
  });
}
export function useCreateWorkItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWorkItemPayload) => workItemsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: workItemKeys.all }),
  });
}
export function useUpdateWorkItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateWorkItemPayload }) =>
      workItemsApi.update(id, payload),
    onMutate: async ({ id, payload }) => {
      await qc.cancelQueries({ queryKey: workItemKeys.all });
      const prev = qc.getQueryData<WorkItem[]>(workItemKeys.all);
      if (prev) {
        qc.setQueryData<WorkItem[]>(
          workItemKeys.all,
          prev.map((w) => (w.id === id ? { ...w, ...payload } : w)),
        );
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(workItemKeys.all, ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: workItemKeys.all }),
  });
}
export function useDeleteWorkItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workItemsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: workItemKeys.all }),
  });
}
export function useWorkItemComments(id: string | undefined) {
  return useQuery({
    queryKey: workItemKeys.comments(id ?? ""),
    queryFn: () => workItemsApi.listComments(id as string),
    enabled: Boolean(id),
  });
}
export function useAddComment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => workItemsApi.addComment(id, content),
    onSuccess: () => qc.invalidateQueries({ queryKey: workItemKeys.comments(id) }),
  });
}
export function useWorkItemActivity(id: string | undefined) {
  return useQuery({
    queryKey: workItemKeys.activity(id ?? ""),
    queryFn: () => workItemsApi.listActivity(id as string),
    enabled: Boolean(id),
  });
}
