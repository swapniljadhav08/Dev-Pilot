import { apiClient, unwrap } from "./client";
import type { Notification } from "@/lib/types";

function normalizeNotification(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? raw.message ?? "Notification"),
    body: (raw.message as string | undefined) ?? (raw.body as string | undefined),
    category: (raw.category as Notification["category"]) ?? (raw.type as Notification["category"]),
    priority: raw.priority as Notification["priority"],
    read: Boolean(raw.read ?? raw.isRead),
    createdAt: (raw.createdAt as string | undefined) ?? undefined,
    href: (raw.href as string | undefined) ?? undefined,
  };
}

export const notificationsApi = {
  async list(): Promise<Notification[]> {
    const res = await apiClient.get("/notifications");
    const data = unwrap<Array<Record<string, unknown>> | { items: Array<Record<string, unknown>> }>(res.data);
    if (Array.isArray(data)) {
      return data.map(normalizeNotification);
    }
    return (data.items ?? []).map(normalizeNotification);
  },
  async unreadCount(): Promise<number> {
    const res = await apiClient.get("/notifications/unread-count");
    const data = unwrap<number | { count: number }>(res.data);
    return typeof data === "number" ? data : data?.count ?? 0;
  },
  async markRead(id: string): Promise<void> {
    await apiClient.post(`/notifications/${id}/read`, {});
  },
  async getSettings(): Promise<{ emailEnabled: boolean; inAppEnabled: boolean }> {
    const res = await apiClient.get("/notifications/settings");
    return unwrap<{ emailEnabled: boolean; inAppEnabled: boolean }>(res.data);
  },
  async updateSettings(payload: { emailEnabled: boolean; inAppEnabled: boolean }): Promise<void> {
    await apiClient.put("/notifications/settings", payload);
  },
};
