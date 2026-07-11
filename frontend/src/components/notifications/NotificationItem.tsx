import type { Notification } from "@/lib/types";
import { AlertTriangle, Sparkles, GitBranch, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap = { ai: Sparkles, security: AlertTriangle, projects: GitBranch, system: Bell } as const;

const toneMap: Record<string, string> = {
  ai: "text-violet",
  security: "text-destructive",
  projects: "text-cyan",
  system: "text-muted-foreground",
};

export function NotificationItem({ notif, onRead }: { notif: Notification; onRead?: () => void }) {
  const Icon = iconMap[(notif.category ?? "system") as keyof typeof iconMap] ?? Bell;
  const tone = toneMap[notif.category ?? "system"] ?? "text-muted-foreground";
  return (
    <button
      onClick={onRead}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border border-border bg-surface p-4 text-left transition-colors hover:border-violet/40",
        !notif.read && "border-l-2 border-l-violet",
      )}
    >
      <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-2", tone)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate text-sm font-semibold">{notif.title}</div>
          <div className="shrink-0 text-xs text-muted-foreground">{notif.createdAt ? new Date(notif.createdAt).toLocaleString() : ""}</div>
        </div>
        {notif.body && <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">{notif.body}</div>}
      </div>
    </button>
  );
}
