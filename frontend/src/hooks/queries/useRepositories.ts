import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  repositoriesApi,
  type CreateConnectionPayload,
  type CreateLinkPayload,
} from "@/lib/api/repositories";

export const repoKeys = {
  connections: ["repositories", "connections"] as const,
  byProject: (projectId: string) => ["repositories", "project", projectId] as const,
};

export function useRepositoryConnections() {
  return useQuery({ queryKey: repoKeys.connections, queryFn: () => repositoriesApi.listConnections() });
}
export function useCreateConnection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: CreateConnectionPayload) => repositoriesApi.createConnection(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: repoKeys.connections }),
  });
}
export function useProjectRepositories(projectId: string | undefined) {
  return useQuery({
    queryKey: repoKeys.byProject(projectId ?? ""),
    queryFn: () => repositoriesApi.listByProject(projectId as string),
    enabled: Boolean(projectId),
  });
}
export function useCreateRepoLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: CreateLinkPayload) => repositoriesApi.createLink(p),
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: repoKeys.byProject(v.projectId) }),
  });
}
export function useSyncRepoLink() {
  return useMutation({ mutationFn: (id: string) => repositoriesApi.syncLink(id) });
}
