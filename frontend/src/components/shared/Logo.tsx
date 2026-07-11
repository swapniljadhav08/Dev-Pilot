import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-brand shadow-glow">
        <Terminal className="h-4 w-4 text-primary-foreground" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">DevPilot OS</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Enterprise Workspace
          </div>
        </div>
      )}
    </div>
  );
}
