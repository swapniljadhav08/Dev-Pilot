import type { WorkItem } from "@/lib/types";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";

export function WorkItemList({ items }: { items: WorkItem[] }) {
  return (
    <div className="surface-panel overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-2/40 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left">Key</th>
            <th className="px-4 py-3 text-left">Title</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Priority</th>
            <th className="px-4 py-3 text-left">Assignee</th>
            <th className="px-4 py-3 text-left">Due</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id} className="border-b border-border last:border-0 hover:bg-surface-2/40">
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{i.key ?? `#${i.id.slice(0, 6)}`}</td>
              <td className="px-4 py-3">{i.title}</td>
              <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
              <td className="px-4 py-3"><PriorityBadge priority={i.priority} /></td>
              <td className="px-4 py-3 text-muted-foreground">{i.assigneeName ?? "Unassigned"}</td>
              <td className="px-4 py-3 text-muted-foreground">{i.dueDate ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
