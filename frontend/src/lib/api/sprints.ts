import { apiClient, unwrap } from "./client";

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  status: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

export interface Epic {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  status: string;
  createdAt: string;
}

export interface BurndownDataPoint {
  date: string;
  idealRemaining: number;
  actualRemaining: number;
}

export interface SprintVelocity {
  sprintId: string;
  sprintName: string;
  pointsCompleted: number;
}

export const sprintsApi = {
  async list(projectId: string): Promise<Sprint[]> {
    const res = await apiClient.get(`/projects/${projectId}/sprints`);
    return unwrap<Sprint[]>(res.data) ?? [];
  },
  async create(projectId: string, payload: Partial<Sprint>): Promise<Sprint> {
    const res = await apiClient.post(`/projects/${projectId}/sprints`, payload);
    return unwrap<Sprint>(res.data);
  },
  async update(sprintId: string, payload: Partial<Sprint>): Promise<Sprint> {
    const res = await apiClient.put(`/projects/sprints/${sprintId}`, payload);
    return unwrap<Sprint>(res.data);
  },
  async burndown(sprintId: string): Promise<BurndownDataPoint[]> {
    const res = await apiClient.get(`/projects/sprints/${sprintId}/burndown`);
    return unwrap<BurndownDataPoint[]>(res.data) ?? [];
  },
  async velocity(projectId: string): Promise<SprintVelocity[]> {
    const res = await apiClient.get(`/projects/${projectId}/velocity`);
    return unwrap<SprintVelocity[]>(res.data) ?? [];
  },
};

export const epicsApi = {
  async list(projectId: string): Promise<Epic[]> {
    const res = await apiClient.get(`/projects/${projectId}/epics`);
    return unwrap<Epic[]>(res.data) ?? [];
  },
  async create(projectId: string, payload: Partial<Epic>): Promise<Epic> {
    const res = await apiClient.post(`/projects/${projectId}/epics`, payload);
    return unwrap<Epic>(res.data);
  },
  async update(epicId: string, payload: Partial<Epic>): Promise<Epic> {
    const res = await apiClient.put(`/projects/epics/${epicId}`, payload);
    return unwrap<Epic>(res.data);
  },
};
