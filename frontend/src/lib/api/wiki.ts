import { apiClient, unwrap } from "./client";

export interface DocPage {
  id: string;
  title: string;
  content: string;
  parentId: string | null;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocVersion {
  id: string;
  pageId: string;
  content: string;
  versionNumber: number;
  authorEmail: string;
  createdAt: string;
}

export const wikiApi = {
  async listForProject(projectId: string): Promise<DocPage[]> {
    const res = await apiClient.get(`/docs/projects/${projectId}`);
    return unwrap<DocPage[]>(res.data) ?? [];
  },
  async getPage(pageId: string): Promise<DocPage> {
    const res = await apiClient.get(`/docs/pages/${pageId}`);
    return unwrap<DocPage>(res.data);
  },
  async createPage(payload: { title: string; content: string; parentId: string | null; projectId: string }): Promise<DocPage> {
    const res = await apiClient.post("/docs/pages", payload);
    return unwrap<DocPage>(res.data);
  },
  async updatePage(pageId: string, payload: { title: string; content: string; parentId: string | null }): Promise<DocPage> {
    const res = await apiClient.put(`/docs/pages/${pageId}`, payload);
    return unwrap<DocPage>(res.data);
  },
  async getVersions(pageId: string): Promise<DocVersion[]> {
    const res = await apiClient.get(`/docs/pages/${pageId}/versions`);
    return unwrap<DocVersion[]>(res.data) ?? [];
  },
  async deletePage(pageId: string): Promise<void> {
    await apiClient.delete(`/docs/pages/${pageId}`);
  },
};
