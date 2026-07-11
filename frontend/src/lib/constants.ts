export const APP_NAME = "DevPilot";
export const APP_TAGLINE = "The AI-First Operating System for Modern Software Teams";

export const ROUTES = {
  home: "/",
  auth: "/auth",
  dashboard: "/dashboard",
  organizations: "/organizations",
  projects: "/projects",
  workItems: "/work-items",
  repositories: "/repositories",
  workspace: "/workspace",
  notifications: "/notifications",
  analytics: "/analytics",
  timeline: "/timeline",
  calendar: "/calendar",
  profile: "/profile",
  settings: "/settings",
} as const;

export const WORK_ITEM_STATUSES = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "in_review", label: "In Review" },
  { value: "done", label: "Done" },
] as const;

export const WORK_ITEM_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
] as const;
