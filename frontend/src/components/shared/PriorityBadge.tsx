import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const map: Record<string, string> = {
  urgent: "bg-destructive/15 text-destructive border-destructive/30",
  high: "bg-warning/15 text-warning border-warning/30",
  medium: "bg-violet/15 text-violet border-violet/30",
  low: "bg-muted text-muted-foreground border-border",
};

export function PriorityBadge({ priority, className }: { priority?: string; className?: string }) {
  const key = (priority ?? "medium").toLowerCase();
  return (
    <Badge variant="outline" className={cn("capitalize", map[key] ?? map.medium, className)}>
      {priority ?? "medium"}
    </Badge>
  );
}
