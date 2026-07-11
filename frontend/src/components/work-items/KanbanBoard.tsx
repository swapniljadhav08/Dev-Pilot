import { useState } from "react";
import type { WorkItem, WorkItemStatus } from "@/lib/types";
import { WORK_ITEM_STATUSES } from "@/lib/constants";
import { WorkItemCard } from "./WorkItemCard";
import { MoreHorizontal } from "lucide-react";
import { useUpdateWorkItem } from "@/hooks/queries/useWorkItems";

export function KanbanBoard({ items }: { items: WorkItem[] }) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);
  const update = useUpdateWorkItem();

  function onDrop(status: WorkItemStatus) {
    if (dragId) update.mutate({ id: dragId, payload: { status } });
    setDragId(null);
    setDraggedOverCol(null);
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {WORK_ITEM_STATUSES.map((col) => {
        const colItems = items.filter((i) => (i.status ?? "backlog") === col.value);
        const isDraggedOver = draggedOverCol === col.value;
        return (
          <div
            key={col.value}
            onDragOver={(e) => {
              e.preventDefault();
              setDraggedOverCol(col.value);
            }}
            onDragLeave={() => setDraggedOverCol(null)}
            onDrop={() => onDrop(col.value)}
            className={`min-w-[280px] flex-1 rounded-xl border transition-all duration-200 p-3 ${
              isDraggedOver ? "border-violet/60 bg-violet/5 shadow-glow" : "border-border bg-surface/40"
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-violet" />
                <span className="text-sm font-semibold">{col.label}</span>
                <span className="text-xs text-muted-foreground">{colItems.length}</span>
              </div>
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              {colItems.map((i) => (
                <WorkItemCard
                  key={i.id}
                  item={i}
                  draggable
                  onDragStart={() => setDragId(i.id)}
                />
              ))}
              {colItems.length === 0 && (
                <div className="rounded-md border border-dashed border-border/70 py-8 text-center text-xs text-muted-foreground">
                  Drag items here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
