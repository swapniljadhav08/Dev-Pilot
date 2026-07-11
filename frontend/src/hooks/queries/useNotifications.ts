import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/lib/api/notifications";

export const notifKeys = {
  all: ["notifications"] as const,
  unread: ["notifications", "unread"] as const,
};

export function useNotifications() {
  return useQuery({ queryKey: notifKeys.all, queryFn: () => notificationsApi.list() });
}
export function useUnreadCount() {
  return useQuery({
    queryKey: notifKeys.unread,
    queryFn: () => notificationsApi.unreadCount(),
    refetchInterval: 60_000,
  });
}
export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notifKeys.all });
      qc.invalidateQueries({ queryKey: notifKeys.unread });
    },
  });
}

export function useNotificationSettings() {
  return useQuery({
    queryKey: ["notifications", "settings"],
    queryFn: () => notificationsApi.getSettings(),
  });
}

export function useUpdateNotificationSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { emailEnabled: boolean; inAppEnabled: boolean }) =>
      notificationsApi.updateSettings(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications", "settings"] });
    },
  });
}
