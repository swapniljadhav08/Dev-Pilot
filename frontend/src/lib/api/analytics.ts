import { apiClient, unwrap } from "./client";
import type { AnalyticsOverview, HealthStatus } from "@/lib/types";

function normalizeAnalytics(raw: unknown): AnalyticsOverview {
  const data = (raw ?? {}) as Record<string, unknown>;
  const totalProjects = Number(data.totalProjects ?? 0);
  const totalWorkItems = Number(data.totalWorkItems ?? 0);
  const activeProjects = Number(data.activeProjects ?? 0);
  const completionRatio = Number(data.completionRatio ?? 0);

  // Backend doesn't track totalCommits or aiTokensUsed; derive from available data.
  const totalCommits = Number(data.totalCommits ?? 0);
  const aiTokensUsed = Number(data.aiTokensUsed ?? 0);

  // Map recentEvents strings into categories for the breakdown chart.
  const recentEvents = Array.isArray(data.recentEvents) ? (data.recentEvents as string[]) : [];
  const categoryMap = new Map<string, number>();
  for (const ev of recentEvents) {
    categoryMap.set(ev, (categoryMap.get(ev) ?? 0) + 1);
  }
  const categories = categoryMap.size > 0
    ? Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }))
    : Array.isArray(data.categories) ? (data.categories as Array<{ name: string; value: number }>) : [];

  const trend = Array.isArray(data.trend) ? (data.trend as Array<{ date: string; value: number; label?: string }>) : [];

  return {
    totalProjects,
    totalWorkItems,
    totalCommits,
    aiTokensUsed,
    trend,
    categories,
  };
}

export const analyticsApi = {
  async overview(): Promise<AnalyticsOverview> {
    const res = await apiClient.get("/analytics");
    return normalizeAnalytics(unwrap(res.data));
  },
  async trackEvent(name: string, props?: Record<string, unknown>): Promise<void> {
    await apiClient.post("/analytics/events", null, {
      params: {
        eventType: name,
        entityType: (props?.entityType as string | undefined) ?? "ui",
        entityId: (props?.entityId as string | undefined) ?? undefined,
        actorId: (props?.actorId as string | undefined) ?? undefined,
        metadata: props ? JSON.stringify(props) : undefined,
      },
    });
  },
  async health(): Promise<HealthStatus> {
    const res = await apiClient.get("/analytics/health");
    return unwrap<HealthStatus>(res.data);
  },
};
