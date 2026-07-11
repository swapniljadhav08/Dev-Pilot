import { apiClient, unwrap } from "./client";
import type { Project } from "@/lib/types";

export interface CreateProjectPayload {
  name: string;
  key?: string;
  description?: string;
  organizationId?: string;
}

export interface AddProjectMemberPayload {
  email: string;
  role: string;
}

export const projectsApi = {
  async list(): Promise<Project[]> {
    const res = await apiClient.get("/projects");
    const data = unwrap<Project[] | { items: Project[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async listByOrganization(organizationId: string): Promise<Project[]> {
    const res = await apiClient.get(`/projects/organization/${organizationId}`);
    const data = unwrap<Project[] | { items: Project[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async get(id: string): Promise<Project> {
    const res = await apiClient.get(`/projects/${id}`);
    return unwrap<Project>(res.data);
  },
  async create(payload: CreateProjectPayload): Promise<Project> {
    const res = await apiClient.post("/projects", payload);
    return unwrap<Project>(res.data);
  },
  async listMembers(projectId: string): Promise<any[]> {
    const res = await apiClient.get(`/projects/${projectId}/members`);
    return unwrap<any[]>(res.data) ?? [];
  },
  async addMember(projectId: string, payload: AddProjectMemberPayload): Promise<any> {
    const res = await apiClient.post(`/projects/${projectId}/members`, payload);
    return unwrap<any>(res.data);
  },
  async removeMember(projectId: string, userId: string): Promise<void> {
    await apiClient.delete(`/projects/${projectId}/members/${userId}`);
  },
};
