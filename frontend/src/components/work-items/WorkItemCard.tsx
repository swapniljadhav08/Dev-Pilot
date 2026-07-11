import type { WorkItem } from "@/lib/types";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function WorkItemCard({ item, onClick, draggable = false, onDragStart }: {
  item: WorkItem;
  onClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
}) {
  const initials = (item.assigneeName ?? "•").slice(0, 2).toUpperCase();
  return (
    <div
      role="button"
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      className="cursor-grab active:cursor-grabbing rounded-lg border border-border bg-surface-2 p-3 shadow-soft transition-colors hover:border-violet/40"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[11px] text-muted-foreground">{item.key ?? `#${item.id.slice(0, 6)}`}</span>
        <Avatar className="h-5 w-5 border border-border">
          <AvatarFallback className="bg-surface text-[9px]">{initials}</AvatarFallback>
        </Avatar>
      </div>
      <div className="text-sm font-medium leading-snug">{item.title}</div>
      <div className="mt-3 flex items-center gap-1.5">
        {item.labels?.slice(0, 2).map((l) => (
          <Badge key={l} variant="secondary" className="h-4 px-1.5 text-[10px] uppercase">{l}</Badge>
        ))}
        <PriorityBadge priority={item.priority} className="ml-auto h-4 px-1.5 text-[10px]" />
      </div>
    </div>
  );
}
