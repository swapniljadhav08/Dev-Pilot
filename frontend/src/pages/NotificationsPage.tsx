import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { 
  useMarkNotificationRead, useNotifications, 
  useNotificationSettings, useUpdateNotificationSettings 
} from "@/hooks/queries/useNotifications";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingList } from "@/components/shared/LoadingState";
import { Bell, Mail, Monitor, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import type { Notification } from "@/lib/types";

export function NotificationsPage() {
  const notifs = useNotifications();
  const markRead = useMarkNotificationRead();
  const [filter, setFilter] = useState<"all" | "unread" | "mentions">("all");

  const { data: settings } = useNotificationSettings();
  const updateSettings = useUpdateNotificationSettings();

  const filtered = useMemo(() => {
    const list = notifs.data ?? [];
    if (filter === "unread") return list.filter((n) => !n.read);
    return list;
  }, [notifs.data, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, Notification[]>();
    for (const n of filtered) {
      const key = (n.category ?? "system").toUpperCase();
      const arr = map.get(key) ?? [];
      arr.push(n);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  async function handleToggleEmail(checked: boolean) {
    try {
      await updateSettings.mutateAsync({
        emailEnabled: checked,
        inAppEnabled: settings?.inAppEnabled ?? true,
      });
      toast.success("Preferences updated!");
    } catch {
      toast.error("Failed to update preferences");
    }
  }

  async function handleToggleInApp(checked: boolean) {
    try {
      await updateSettings.mutateAsync({
        emailEnabled: settings?.emailEnabled ?? true,
        inAppEnabled: checked,
      });
      toast.success("Preferences updated!");
    } catch {
      toast.error("Failed to update preferences");
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Notifications"
        description="AI-prioritized signal from your workspace."
        actions={<Button variant="outline">Mark all as read</Button>}
      />

      {/* Preferences Panel */}
      <div className="surface-panel p-4 mt-6 border border-border rounded-xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <Settings className="h-4 w-4 text-violet" /> Alert Preferences
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between p-3 rounded-lg bg-surface border border-border/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-violet/10 text-violet rounded-md">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">Email Alerts</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">Receive build status & task assignments in inbox.</div>
              </div>
            </div>
            <Switch
              checked={settings?.emailEnabled ?? true}
              onCheckedChange={handleToggleEmail}
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-surface border border-border/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-violet/10 text-violet rounded-md">
                <Monitor className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">In-App Live Alerts</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">Watch real-time system alerts pop up instantly.</div>
              </div>
            </div>
            <Switch
              checked={settings?.inAppEnabled ?? true}
              onCheckedChange={handleToggleInApp}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="bg-surface">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="mentions">Mentions</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mt-6 space-y-6">
        {notifs.isLoading ? <LoadingList /> :
         notifs.isError ? <ErrorState onRetry={() => notifs.refetch()} /> :
         grouped.length === 0 ? <EmptyState icon={Bell} title="You're all caught up" description="No new notifications." /> :
         grouped.map(([cat, list]) => (
           <div key={cat}>
             <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{cat}</div>
             <div className="space-y-2">
               {list.map((n) => (
                 <NotificationItem key={n.id} notif={n} onRead={() => markRead.mutate(n.id)} />
               ))}
             </div>
           </div>
         ))}
      </div>
    </AppShell>
  );
}
