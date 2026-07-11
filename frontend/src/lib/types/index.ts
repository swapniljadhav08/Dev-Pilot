// Resilient type layer. Fields optional where the backend contract is uncertain.

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role?: string;
  bio?: string;
  timezone?: string;
  theme?: string;
  notificationPreferences?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface Organization {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  memberCount?: number;
  projectCount?: number;
  createdAt?: string;
  status?: "active" | "archived" | string;
}

export interface Project {
  id: string;
  name: string;
  key?: string;
  description?: string;
  organizationId?: string;
  organizationName?: string;
  repositoryName?: string;
  status?: "active" | "archived" | "paused" | string;
  velocity?: number;
  lastCommitAt?: string;
  createdAt?: string;
}

export type WorkItemStatus = "backlog" | "todo" | "in_progress" | "in_review" | "done" | string;
export type WorkItemPriority = "low" | "medium" | "high" | "urgent" | string;

export interface WorkItem {
  id: string;
  key?: string;
  title: string;
  description?: string;
  status: WorkItemStatus;
  priority?: WorkItemPriority;
  assigneeId?: string;
  assigneeName?: string;
  projectId?: string;
  projectName?: string;
  labels?: string[];
  dueDate?: string;
  sprintId?: string;
  epicId?: string;
  storyPoints?: number;
  bugSeverity?: string;
  bugReproductionSteps?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Comment {
  id: string;
  workItemId: string;
  authorId?: string;
  authorName?: string;
  content: string;
  createdAt?: string;
}

export interface ActivityEntry {
  id: string;
  type: string;
  message: string;
  actorName?: string;
  createdAt?: string;
}

export interface RepositoryConnection {
  id: string;
  provider: "github" | "gitlab" | "bitbucket" | string;
  accountName?: string;
  status?: "connected" | "error" | string;
  createdAt?: string;
}

export interface Repository {
  id: string;
  name: string;
  fullName?: string;
  provider?: string;
  url?: string;
  defaultBranch?: string;
  projectId?: string;
  lastSyncedAt?: string;
  status?: "synced" | "syncing" | "error" | string;
}

export interface RepositoryLink {
  id: string;
  repositoryId: string;
  projectId: string;
  createdAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  body?: string;
  category?: "ai" | "security" | "projects" | "system" | string;
  priority?: "low" | "medium" | "high" | string;
  read?: boolean;
  createdAt?: string;
  href?: string;
}

export interface AnalyticsOverview {
  totalProjects?: number;
  totalWorkItems?: number;
  totalCommits?: number;
  aiTokensUsed?: number;
  trend?: Array<{ date: string; value: number; label?: string }>;
  categories?: Array<{ name: string; value: number }>;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: string;
}

export interface DocsGenerateRequest {
  projectId?: string;
  prompt: string;
  format?: "markdown" | "html";
}

export interface DocsGenerateResponse {
  readme: string;
  apiDoc: string;
  architecture: string;
  classDoc: string;
  methodDoc: string;
  decision: string;
  searchHits: string[];
  /** Concatenation of all doc sections for single-output rendering. */
  content: string;
}

export interface HealthStatus {
  status: "ok" | "degraded" | "down" | string;
  uptime?: number;
  version?: string;
}

export interface Paginated<T> {
  items: T[];
  total?: number;
  page?: number;
  pageSize?: number;
}

export interface Team {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  createdAt?: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
  createdAt?: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
  createdAt?: string;
}
