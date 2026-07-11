import { apiClient, unwrap } from "./client";

export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
}

export interface FileContent {
  path: string;
  content: string;
}

export const workspaceApi = {
  async listFiles(workspacePath?: string): Promise<FileNode[]> {
    const res = await apiClient.get("/workspace/files", { params: { workspacePath } });
    return unwrap<FileNode[]>(res.data) ?? [];
  },
  async readFile(path: string, workspacePath?: string): Promise<FileContent> {
    const res = await apiClient.get("/workspace/file", { params: { path, workspacePath } });
    return unwrap<FileContent>(res.data);
  },
  async writeFile(path: string, content: string, workspacePath?: string): Promise<void> {
    await apiClient.post("/workspace/file", { path, content }, { params: { workspacePath } });
  },
};
