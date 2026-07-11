export interface CreateProjectRequest {
  name: string;
  description?: string;
  organizationId: string;
}

export interface ProjectResponse {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
}
