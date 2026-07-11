import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectsApi, type CreateProjectPayload } from "@/lib/api/projects";

export const projectKeys = {
  all: ["projects"] as const,
  byOrg: (orgId: string) => ["projects", "org", orgId] as const,
  detail: (id: string) => ["projects", id] as const,
};

export function useProjects() {
  return useQuery({ queryKey: projectKeys.all, queryFn: () => projectsApi.list() });
}
export function useProjectsByOrganization(orgId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.byOrg(orgId ?? ""),
    queryFn: () => projectsApi.listByOrganization(orgId as string),
    enabled: Boolean(orgId),
  });
}
export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: projectKeys.detail(id ?? ""),
    queryFn: () => projectsApi.get(id as string),
    enabled: Boolean(id),
  });
}
export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export const projectMemberKeys = {
  members: (projectId: string) => ["projects", "members", projectId] as const,
};

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: projectMemberKeys.members(projectId),
    queryFn: () => projectsApi.listMembers(projectId),
    enabled: Boolean(projectId),
  });
}

export function useAddProjectMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; role: string }) => projectsApi.addMember(projectId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: projectMemberKeys.members(projectId) }),
  });
}

export function useRemoveProjectMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => projectsApi.removeMember(projectId, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: projectMemberKeys.members(projectId) }),
  });
}
