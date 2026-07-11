import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sprintsApi, epicsApi, type Sprint, type Epic } from "@/lib/api/sprints";

export const sprintKeys = {
  all: (projectId: string) => ["projects", projectId, "sprints"] as const,
  burndown: (sprintId: string) => ["sprints", sprintId, "burndown"] as const,
  velocity: (projectId: string) => ["projects", projectId, "velocity"] as const,
  epics: (projectId: string) => ["projects", projectId, "epics"] as const,
};

export function useSprints(projectId: string) {
  return useQuery({
    queryKey: sprintKeys.all(projectId),
    queryFn: () => sprintsApi.list(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Sprint>) => sprintsApi.create(projectId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: sprintKeys.all(projectId) }),
  });
}

export function useUpdateSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sprintId, payload }: { sprintId: string; payload: Partial<Sprint> }) => sprintsApi.update(sprintId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: sprintKeys.all(projectId) }),
  });
}

export function useBurndown(sprintId: string) {
  return useQuery({
    queryKey: sprintKeys.burndown(sprintId),
    queryFn: () => sprintsApi.burndown(sprintId),
    enabled: Boolean(sprintId),
  });
}

export function useSprintVelocity(projectId: string) {
  return useQuery({
    queryKey: sprintKeys.velocity(projectId),
    queryFn: () => sprintsApi.velocity(projectId),
    enabled: Boolean(projectId),
  });
}

export function useEpics(projectId: string) {
  return useQuery({
    queryKey: sprintKeys.epics(projectId),
    queryFn: () => epicsApi.list(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateEpic(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Epic>) => epicsApi.create(projectId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: sprintKeys.epics(projectId) }),
  });
}

export function useUpdateEpic(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ epicId, payload }: { epicId: string; payload: Partial<Epic> }) => epicsApi.update(epicId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: sprintKeys.epics(projectId) }),
  });
}
