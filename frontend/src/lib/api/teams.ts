import { apiClient, unwrap } from "./client";
import type { Team, TeamMember } from "@/lib/types";

export interface CreateTeamPayload {
  name: string;
  description?: string;
}

export interface AddTeamMemberPayload {
  email: string;
  role: string;
}

export const teamsApi = {
  async listTeams(orgId: string): Promise<Team[]> {
    const res = await apiClient.get(`/orgs/${orgId}/teams`);
    return unwrap<Team[]>(res.data) ?? [];
  },

  async createTeam(orgId: string, payload: CreateTeamPayload): Promise<Team> {
    const res = await apiClient.post(`/orgs/${orgId}/teams`, payload);
    return unwrap<Team>(res.data);
  },

  async listMembers(teamId: string): Promise<TeamMember[]> {
    const res = await apiClient.get(`/orgs/teams/${teamId}/members`);
    return unwrap<TeamMember[]>(res.data) ?? [];
  },

  async addMember(teamId: string, payload: AddTeamMemberPayload): Promise<TeamMember> {
    const res = await apiClient.post(`/orgs/teams/${teamId}/members`, payload);
    return unwrap<TeamMember>(res.data);
  },

  async removeMember(teamId: string, userId: string): Promise<void> {
    await apiClient.delete(`/orgs/teams/${teamId}/members/${userId}`);
  }
};
