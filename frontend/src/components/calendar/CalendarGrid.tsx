import { useState, useMemo } from "react";
import { useWorkItems } from "@/hooks/queries/useWorkItems";
import { useSprints } from "@/hooks/queries/useSprints";
import { useProjects } from "@/hooks/queries/useProjects";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Filter, Sparkles, Target, AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useUpdateWorkItem } from "@/hooks/queries/useWorkItems";

type ViewMode = "month" | "week" | "day";

const PRIORITY_COLORS: Record<string, string> = {
  urgent: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
};

export function CalendarGrid() {
  const { data: projects = [] } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const { data: workItems = [] } = useWorkItems(selectedProjectId || undefined);
  const { data: sprints = [] } = useSprints(selectedProjectId || undefined);
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const updateWorkItem = useUpdateWorkItem(selectedProjectId);

  // Navigate calendar
  const handlePrev = () => {
    setCurrentDate((d) => {
      const nd = new Date(d);
      if (viewMode === "month") nd.setMonth(d.getMonth() - 1);
      else if (viewMode === "week") nd.setDate(d.getDate() - 7);
      else nd.setDate(d.getDate() - 1);
      return nd;
    });
  };

  const handleNext = () => {
    setCurrentDate((d) => {
      const nd = new Date(d);
      if (viewMode === "month") nd.setMonth(d.getMonth() + 1);
      else if (viewMode === "week") nd.setDate(d.getDate() + 7);
      else nd.setDate(d.getDate() + 1);
      return nd;
    });
  };

  const handleToday = () => setCurrentDate(new Date());

  // Generate calendar days for month view
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = firstDay.getDay(); // 0 is Sunday
    const totalCells = Math.ceil((lastDay.getDate() + startOffset) / 7) * 7;

    const cells: Date[] = [];
    const startDate = new Date(year, month, 1 - startOffset);

    for (let i = 0; i < totalCells; i++) {
      cells.push(new Date(startDate));
      startDate.setDate(startDate.getDate() + 1);
    }
    return cells;
  }, [currentDate]);

  // Week days
  const weekDays = useMemo(() => {
    const day = currentDate.getDay();
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - day);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(startOfWeek));
      startOfWeek.setDate(startOfWeek.getDate() + 1);
    }
    return days;
  }, [currentDate]);

  // Get items due on a specific date (day-precision)
  const getItemsForDate = (date: Date) => {
    const dStr = date.toDateString();
    return workItems.filter((wi) => {
      if (!wi.dueDate) return false;
      return new Date(wi.dueDate).toDateString() === dStr;
    });
  };

  // Get active sprints on a specific date
  const getSprintsForDate = (date: Date) => {
    const t = date.getTime();
    return sprints.filter((s) => {
      if (!s.startDate || !s.endDate) return false;
      const start = new Date(s.startDate).getTime();
      const end = new Date(s.endDate).getTime();
      return t >= start && t <= end;
    });
  };

  // Interactive drop mock to reschedule work item
  const handleReschedule = (itemId: string, newDate: Date) => {
    updateWorkItem.mutate(
      {
        itemId,
        payload: { dueDate: newDate.toISOString() },
      },
      {
        onSuccess: () => {
          toast.success("Work item rescheduled successfully!");
        },
        onError: () => {
          toast.error("Failed to reschedule work item.");
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Calendar Header / Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-lg border border-border">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-48 bg-background">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Projects</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1 bg-background border border-border rounded-md p-1">
            <Button
              variant={viewMode === "month" ? "secondary" : "ghost"}
              size="sm"
              className="text-xs h-7"
              onClick={() => setViewMode("month")}
            >
              Month
            </Button>
            <Button
              variant={viewMode === "week" ? "secondary" : "ghost"}
              size="sm"
              className="text-xs h-7"
              onClick={() => setViewMode("week")}
            >
              Week
            </Button>
            <Button
              variant={viewMode === "day" ? "secondary" : "ghost"}
              size="sm"
              className="text-xs h-7"
              onClick={() => setViewMode("day")}
            >
              Day
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday}>
            <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="text-sm font-semibold min-w-[120px] text-center">
            {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
          </h2>
        </div>
      </div>

      {/* MONTH VIEW */}
      {viewMode === "month" && (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          {/* Days of week */}
          <div className="grid grid-cols-7 border-b border-border bg-muted/40">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground border-r border-border/30 last:border-0">
                {day}
              </div>
            ))}
          </div>

          {/* Date Grid */}
          <div className="grid grid-cols-7 auto-rows-[120px]">
            {monthDays.map((date, idx) => {
              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
              const isToday = date.toDateString() === new Date().toDateString();
              const dayWorkItems = getItemsForDate(date);
              const daySprints = getSprintsForDate(date);

              return (
                <div
                  key={idx}
                  className={`relative p-1.5 border-r border-b border-border/30 last:border-r-0 flex flex-col gap-1 overflow-y-auto ${
                    isCurrentMonth ? "bg-surface" : "bg-muted/10 text-muted-foreground/50"
                  } ${isToday ? "ring-1 ring-violet/50 ring-inset bg-violet/5" : ""}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const itemId = e.dataTransfer.getData("text/plain");
                    if (itemId) handleReschedule(itemId, date);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isToday ? "text-violet font-bold" : ""}`}>
                      {date.getDate()}
                    </span>
                    {daySprints.length > 0 && (
                      <span title={daySprints.map(s => s.name).join(", ")}>
                        <Target className="h-3.5 w-3.5 text-cyan-400" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 mt-1">
                    {dayWorkItems.map((item) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
                        className={`text-[10px] px-1.5 py-0.5 rounded border truncate cursor-grab active:cursor-grabbing ${
                          PRIORITY_COLORS[item.priority ?? "medium"]
                        }`}
                        title={`${item.title} (${item.status})`}
                      >
                        {item.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === "week" && (
        <div className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40">
            {weekDays.map((date, idx) => {
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <div key={idx} className="py-2 text-center border-r border-border/30 last:border-0">
                  <div className="text-[11px] font-semibold text-muted-foreground">
                    {date.toLocaleString("default", { weekday: "short" })}
                  </div>
                  <div className={`text-xs font-bold ${isToday ? "text-violet font-extrabold" : ""}`}>
                    {date.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7 min-h-[300px] divide-x divide-border/30">
            {weekDays.map((date, idx) => {
              const dayWorkItems = getItemsForDate(date);
              const daySprints = getSprintsForDate(date);
              return (
                <div
                  key={idx}
                  className="p-2 flex flex-col gap-2 bg-surface/50 min-h-[300px]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const itemId = e.dataTransfer.getData("text/plain");
                    if (itemId) handleReschedule(itemId, date);
                  }}
                >
                  {daySprints.map((s) => (
                    <div key={s.id} className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1 py-0.5 rounded flex items-center gap-1 font-medium">
                      <Sparkles className="h-2.5 w-2.5 shrink-0" />
                      <span className="truncate">{s.name}</span>
                    </div>
                  ))}

                  {dayWorkItems.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
                      className={`text-[10px] p-1.5 rounded border flex flex-col gap-1 cursor-grab active:cursor-grabbing ${
                        PRIORITY_COLORS[item.priority ?? "medium"]
                      }`}
                    >
                      <div className="font-semibold truncate">{item.title}</div>
                      <div className="text-[9px] opacity-80 capitalize">{item.status}</div>
                    </div>
                  ))}

                  {dayWorkItems.length === 0 && daySprints.length === 0 && (
                    <div className="text-[10px] text-muted-foreground/40 text-center mt-8">
                      No events
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DAY VIEW */}
      {viewMode === "day" && (
        <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Clock className="h-4 w-4 text-violet" />
            <span className="text-sm font-semibold">
              Schedule for {currentDate.toLocaleDateString("default", { weekday: "long", month: "long", day: "numeric" })}
            </span>
          </div>

          <div className="flex flex-col gap-3 min-h-[200px]">
            {getSprintsForDate(currentDate).map((s) => (
              <div key={s.id} className="bg-cyan-500/10 border border-cyan-500/20 rounded-md p-3 flex items-center gap-3">
                <Target className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="text-xs font-semibold text-cyan-300">Active Sprint</div>
                  <div className="text-sm font-bold text-white">{s.name}</div>
                </div>
              </div>
            ))}

            {getItemsForDate(currentDate).map((item) => (
              <div
                key={item.id}
                className={`border rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  PRIORITY_COLORS[item.priority ?? "medium"]
                }`}
              >
                <div>
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-xs opacity-80 mt-1">Status: <span className="capitalize">{item.status}</span></div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="outline" className="capitalize text-[10px]">
                    {item.priority} Priority
                  </Badge>
                </div>
              </div>
            ))}

            {getItemsForDate(currentDate).length === 0 && getSprintsForDate(currentDate).length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
                <AlertCircle className="h-8 w-8 mb-2 opacity-30" />
                No tasks or sprints scheduled for this day.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
