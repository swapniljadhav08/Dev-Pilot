import { GitBranch, RefreshCw } from "lucide-react";
import type { RepositoryConnection } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";

export function RepoConnectionCard({ conn, onSync }: { conn: RepositoryConnection; onSync?: () => void }) {
  return (
    <div className="surface-panel flex items-center justify-between gap-4 p-5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-cyan">
          <GitBranch className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold capitalize">{conn.provider}</div>
          <div className="truncate text-xs text-muted-foreground">{conn.accountName ?? "—"}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={conn.status ?? "connected"} />
        <Button variant="outline" size="sm" onClick={onSync} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Sync
        </Button>
      </div>
    </div>
  );
}
