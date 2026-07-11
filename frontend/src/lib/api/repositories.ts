import { apiClient, unwrap } from "./client";
import type { Repository, RepositoryConnection, RepositoryLink } from "@/lib/types";

export interface CreateConnectionPayload {
  provider: string;
  accessToken?: string;
  accountName?: string;
}
export interface CreateLinkPayload {
  repositoryId: string;
  projectId: string;
}

export const repositoriesApi = {
  async listConnections(): Promise<RepositoryConnection[]> {
    const res = await apiClient.get("/repositories/connections");
    const data = unwrap<RepositoryConnection[] | { items: RepositoryConnection[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async createConnection(payload: CreateConnectionPayload): Promise<RepositoryConnection> {
    const res = await apiClient.post("/repositories/connections", payload);
    return unwrap<RepositoryConnection>(res.data);
  },
  async listByProject(projectId: string): Promise<Repository[]> {
    const res = await apiClient.get(`/repositories/projects/${projectId}`);
    const data = unwrap<Repository[] | { items: Repository[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async createLink(payload: CreateLinkPayload): Promise<RepositoryLink> {
    const res = await apiClient.post("/repositories/links", payload);
    return unwrap<RepositoryLink>(res.data);
  },
  async syncLink(id: string): Promise<void> {
    await apiClient.post(`/repositories/links/${id}/sync`, {});
  },
};
