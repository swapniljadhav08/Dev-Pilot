import { useState, useMemo, useRef, useCallback } from "react";
import { useWorkItems } from "@/hooks/queries/useWorkItems";
import { useSprints } from "@/hooks/queries/useSprints";
import { useProjects } from "@/hooks/queries/useProjects";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Calendar, Target, Filter,
} from "lucide-react";

type ZoomLevel = "week" | "month" | "quarter";

const PRIORITY_COLORS: Record<string, string> = {
  urgent: "rgb(239 68 68)",
  high: "rgb(249 115 22)",
  medium: "rgb(168 85 247)",
  low: "rgb(59 130 246)",
};

const STATUS_OPACITY: Record<string, number> = {
  done: 0.5,
  in_review: 0.85,
  in_progress: 1,
  todo: 0.7,
  backlog: 0.5,
};

function daysBetween(start: Date, end: Date): number {
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function GanttChart() {
  const { data: projects = [] } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const { data: allWorkItems = [] } = useWorkItems(selectedProjectId || undefined);
  const { data: sprints = [] } = useSprints(selectedProjectId || undefined);
  const [zoom, setZoom] = useState<ZoomLevel>("month");
  const [viewOffset, setViewOffset] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine date range
  const now = new Date();
  const zoomDays = zoom === "week" ? 28 : zoom === "month" ? 90 : 365;
  const viewStart = addDays(now, viewOffset - Math.floor(zoomDays * 0.25));
  const viewEnd = addDays(viewStart, zoomDays);
  const totalDays = daysBetween(viewStart, viewEnd);
  const dayWidth = zoom === "week" ? 40 : zoom === "month" ? 14 : 4;

  // Filter work items
  const workItems = useMemo(() => {
    let items = allWorkItems;
    if (statusFilter !== "all") {
      items = items.filter((wi) => wi.status === statusFilter);
    }
    return items.filter((wi) => wi.dueDate);
  }, [allWorkItems, statusFilter]);

  // Generate date headers
  const dateHeaders = useMemo(() => {
    const headers: { label: string; days: number; isToday: boolean }[] = [];
    const d = new Date(viewStart);
    while (d < viewEnd) {
      const isToday = d.toDateString() === now.toDateString();
      if (zoom === "week") {
        headers.push({ label: `${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`, days: 1, isToday });
        d.setDate(d.getDate() + 1);
      } else if (zoom === "month") {
        const weekStart = new Date(d);
        d.setDate(d.getDate() + 7);
        headers.push({
          label: `${weekStart.getDate()} ${weekStart.toLocaleString("default", { month: "short" })}`,
          days: 7,
          isToday: false,
        });
      } else {
        const monthStart = new Date(d);
        d.setMonth(d.getMonth() + 1);
        headers.push({
          label: monthStart.toLocaleString("default", { month: "short", year: "2-digit" }),
          days: daysBetween(monthStart, d),
          isToday: false,
        });
      }
    }
    return headers;
  }, [viewStart, viewEnd, zoom, now]);

  // Calculate today marker position
  const todayOffset = daysBetween(viewStart, now);
  const todayPx = todayOffset * dayWidth;

  const handleZoomIn = () => setZoom((z) => (z === "quarter" ? "month" : z === "month" ? "week" : z));
  const handleZoomOut = () => setZoom((z) => (z === "week" ? "month" : z === "month" ? "quarter" : z));
  const navigate = (dir: number) => setViewOffset((o) => o + dir * Math.floor(zoomDays / 3));

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Projects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Projects</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <Filter className="mr-1 h-3 w-3" />
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="backlog">Backlog</SelectItem>
            <SelectItem value="todo">Todo</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="in_review">In Review</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setViewOffset(0)}>
            <Calendar className="mr-1 h-3 w-3" /> Today
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="mx-2 h-6 w-px bg-border" />
          <Button variant="ghost" size="icon" onClick={handleZoomIn} disabled={zoom === "week"}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Badge variant="outline" className="pointer-events-none text-[10px] uppercase">
            {zoom}
          </Badge>
          <Button variant="ghost" size="icon" onClick={handleZoomOut} disabled={zoom === "quarter"}>
            <ZoomOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Gantt chart */}
      <div
        ref={containerRef}
        className="relative overflow-x-auto rounded-lg border border-border bg-surface"
        style={{ minHeight: 300 }}
      >
        <div style={{ width: totalDays * dayWidth, minWidth: "100%" }}>
          {/* Date header row */}
          <div className="sticky top-0 z-10 flex border-b border-border bg-background/90 backdrop-blur-sm">
            {dateHeaders.map((h, i) => (
              <div
                key={i}
                className="shrink-0 border-r border-border/30 px-2 py-2 text-xs text-muted-foreground"
                style={{ width: h.days * dayWidth }}
              >
                {h.label}
              </div>
            ))}
          </div>

          {/* Today marker */}
          {todayPx > 0 && todayPx < totalDays * dayWidth && (
            <div
              className="absolute top-0 z-20 w-px bg-red-500"
              style={{ left: todayPx, height: "100%" }}
            >
              <div className="absolute -left-1 -top-0 h-2 w-2 rounded-full bg-red-500" />
            </div>
          )}

          {/* Sprint rows */}
          {sprints.length > 0 && (
            <div className="border-b border-border/50">
              {sprints.map((sprint) => {
                if (!sprint.startDate || !sprint.endDate) return null;
                const start = new Date(sprint.startDate);
                const end = new Date(sprint.endDate);
                const leftDays = daysBetween(viewStart, start);
                const widthDays = daysBetween(start, end);
                if (leftDays + widthDays < 0 || leftDays > totalDays) return null;

                return (
                  <div key={sprint.id} className="relative flex h-8 items-center px-2">
                    <div
                      className="absolute h-5 rounded-full bg-gradient-to-r from-violet/30 to-cyan-500/30 border border-violet/40"
                      style={{
                        left: Math.max(0, leftDays * dayWidth),
                        width: Math.max(40, widthDays * dayWidth),
                      }}
                    >
                      <span className="absolute inset-0 flex items-center px-3 text-[10px] font-medium text-violet truncate">
                        <Target className="mr-1 h-3 w-3 shrink-0" />
                        {sprint.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Work item rows */}
          {workItems.length === 0 && (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              No work items with due dates found. Assign due dates to see them on the timeline.
            </div>
          )}
          {workItems.map((wi) => {
            const dueDate = new Date(wi.dueDate!);
            const startDate = wi.createdAt ? new Date(wi.createdAt) : addDays(dueDate, -7);
            const leftDays = daysBetween(viewStart, startDate);
            const widthDays = Math.max(1, daysBetween(startDate, dueDate));
            const color = PRIORITY_COLORS[wi.priority ?? "medium"] ?? "rgb(168 85 247)";
            const opacity = STATUS_OPACITY[wi.status] ?? 0.8;

            return (
              <div key={wi.id} className="relative flex h-9 items-center border-b border-border/20 hover:bg-surface/80">
                <div
                  className="absolute h-6 rounded-md shadow-sm transition-all hover:shadow-md"
                  style={{
                    left: Math.max(0, leftDays * dayWidth),
                    width: Math.max(dayWidth * 2, widthDays * dayWidth),
                    backgroundColor: color,
                    opacity,
                  }}
                >
                  <span className="absolute inset-0 flex items-center px-2 text-[11px] font-medium text-white truncate">
                    {wi.title}
                  </span>
                </div>
                {/* Due date diamond milestone marker */}
                <div
                  className="absolute z-10 h-3 w-3 rotate-45 border-2 border-white/80 shadow-sm"
                  style={{
                    left: daysBetween(viewStart, dueDate) * dayWidth - 6,
                    backgroundColor: color,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {Object.entries(PRIORITY_COLORS).map(([priority, color]) => (
          <span key={priority} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
            {priority.charAt(0).toUpperCase() + priority.slice(1)}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rotate-45 border border-muted-foreground/50 bg-muted" />
          Due Date
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-px w-4 bg-red-500" />
          Today
        </span>
      </div>
    </div>
  );
}
