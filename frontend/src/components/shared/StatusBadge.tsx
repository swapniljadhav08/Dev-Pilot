import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  active: "bg-success/15 text-success border-success/30",
  connected: "bg-success/15 text-success border-success/30",
  synced: "bg-success/15 text-success border-success/30",
  done: "bg-success/15 text-success border-success/30",
  in_progress: "bg-cyan/15 text-cyan border-cyan/30",
  syncing: "bg-cyan/15 text-cyan border-cyan/30",
  in_review: "bg-violet/15 text-violet border-violet/30",
  todo: "bg-muted text-muted-foreground border-border",
  backlog: "bg-muted text-muted-foreground border-border",
  archived: "bg-muted text-muted-foreground border-border",
  paused: "bg-warning/15 text-warning border-warning/30",
  error: "bg-destructive/15 text-destructive border-destructive/30",
};

export function StatusBadge({ status, className }: { status?: string; className?: string }) {
  const key = (status ?? "").toLowerCase();
  return (
    <Badge
      variant="outline"
      className={cn("capitalize font-medium", styles[key] ?? "bg-muted text-muted-foreground", className)}
    >
      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {(status ?? "unknown").replace(/_/g, " ")}
    </Badge>
  );
}
