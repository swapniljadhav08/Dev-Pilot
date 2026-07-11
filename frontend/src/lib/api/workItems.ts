import { apiClient, unwrap } from "./client";
import type { ActivityEntry, Comment, WorkItem, WorkItemPriority, WorkItemStatus } from "@/lib/types";

export interface CreateWorkItemPayload {
  title: string;
  description?: string;
  status?: WorkItemStatus;
  priority?: WorkItemPriority;
  assigneeId?: string;
  projectId?: string;
  dueDate?: string;
  labels?: string[];
  type?: string;
  sprintId?: string;
  epicId?: string;
  storyPoints?: number;
  bugSeverity?: string;
  bugReproductionSteps?: string;
}

export type UpdateWorkItemPayload = Partial<CreateWorkItemPayload>;

export const workItemsApi = {
  async list(): Promise<WorkItem[]> {
    const res = await apiClient.get("/work-items");
    const data = unwrap<WorkItem[] | { items: WorkItem[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async listByProject(projectId: string): Promise<WorkItem[]> {
    const res = await apiClient.get(`/work-items/project/${projectId}`);
    const data = unwrap<WorkItem[] | { items: WorkItem[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async get(id: string): Promise<WorkItem> {
    const res = await apiClient.get(`/work-items/${id}`);
    return unwrap<WorkItem>(res.data);
  },
  async create(payload: CreateWorkItemPayload): Promise<WorkItem> {
    const res = await apiClient.post("/work-items", {
      projectId: payload.projectId,
      title: payload.title,
      description: payload.description,
      type: payload.type ?? "task",
      status: payload.status ?? "todo",
      priority: payload.priority ?? "medium",
      sprintId: payload.sprintId,
      epicId: payload.epicId,
      storyPoints: payload.storyPoints,
      dueDate: payload.dueDate,
      assigneeId: payload.assigneeId,
      bugSeverity: payload.bugSeverity,
      bugReproductionSteps: payload.bugReproductionSteps,
    });
    return unwrap<WorkItem>(res.data);
  },
  async update(id: string, payload: UpdateWorkItemPayload): Promise<WorkItem> {
    const res = await apiClient.put(`/work-items/${id}`, payload);
    return unwrap<WorkItem>(res.data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/work-items/${id}`);
  },
  async listComments(id: string): Promise<Comment[]> {
    const res = await apiClient.get(`/work-items/${id}/comments`);
    const data = unwrap<Comment[] | { items: Comment[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
  async addComment(id: string, content: string): Promise<Comment> {
    const res = await apiClient.post(`/work-items/${id}/comments`, { content });
    return unwrap<Comment>(res.data);
  },
  async listActivity(id: string): Promise<ActivityEntry[]> {
    const res = await apiClient.get(`/work-items/${id}/activity`);
    const data = unwrap<ActivityEntry[] | { items: ActivityEntry[] }>(res.data);
    return Array.isArray(data) ? data : data.items ?? [];
  },
};
