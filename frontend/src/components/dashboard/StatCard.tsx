import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: LucideIcon;
  tone?: "default" | "violet" | "cyan" | "success" | "warning";
}

const tones: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-foreground",
  violet: "text-violet",
  cyan: "text-cyan",
  success: "text-success",
  warning: "text-warning",
};

export function StatCard({ label, value, helper, icon: Icon, tone = "default" }: StatCardProps) {
  return (
    <div className="surface-panel p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
        {Icon && <Icon className={cn("h-4 w-4", tones[tone])} />}
      </div>
      <div className={cn("mt-3 text-3xl font-semibold tracking-tight", tones[tone])}>{value}</div>
      {helper && <div className="mt-1 text-xs text-muted-foreground">{helper}</div>}
    </div>
  );
}
