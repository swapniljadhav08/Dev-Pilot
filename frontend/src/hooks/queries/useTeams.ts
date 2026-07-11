import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teamsApi, type CreateTeamPayload, type AddTeamMemberPayload } from "@/lib/api/teams";

export const teamKeys = {
  all: (orgId: string) => ["teams", "org", orgId] as const,
  members: (teamId: string) => ["teams", "members", teamId] as const,
};

export function useTeams(orgId: string) {
  return useQuery({
    queryKey: teamKeys.all(orgId),
    queryFn: () => teamsApi.listTeams(orgId),
    enabled: Boolean(orgId),
  });
}

export function useCreateTeam(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeamPayload) => teamsApi.createTeam(orgId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.all(orgId) }),
  });
}

export function useTeamMembers(teamId: string) {
  return useQuery({
    queryKey: teamKeys.members(teamId),
    queryFn: () => teamsApi.listMembers(teamId),
    enabled: Boolean(teamId),
  });
}

export function useAddTeamMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddTeamMemberPayload) => teamsApi.addMember(teamId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.members(teamId) }),
  });
}

export function useRemoveTeamMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => teamsApi.removeMember(teamId, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.members(teamId) }),
  });
}
