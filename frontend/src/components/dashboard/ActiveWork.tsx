import { PriorityBadge } from "@/components/shared/PriorityBadge";
import type { WorkItem } from "@/lib/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { ListChecks } from "lucide-react";

export function ActiveWork({ items }: { items: WorkItem[] }) {
  return (
    <div className="surface-panel p-5">
      <div className="mb-4 text-sm font-semibold">Active Work</div>
      {items.length === 0 ? (
        <EmptyState icon={ListChecks} title="No active work items" description="Create your first work item to see it here." />
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 5).map((w) => (
            <li key={w.id} className="rounded-md border-l-2 border-violet/60 bg-surface-2 px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{w.key ?? `#${w.id.slice(0, 6)}`}</span>
                <span>·</span>
                <PriorityBadge priority={w.priority} className="h-4 px-1.5 text-[10px]" />
              </div>
              <div className="mt-1 truncate text-sm">{w.title}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
