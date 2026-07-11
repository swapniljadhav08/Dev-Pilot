import { AppLink } from "@/lib/navigation";
import { Plus, Sparkles, GitBranch, ArrowRight } from "lucide-react";
import { ROUTES } from "@/lib/constants";

const actions = [
  { href: ROUTES.projects, label: "Create Project", icon: Plus },
  { href: ROUTES.workspace, label: "Start AI Session", icon: Sparkles },
  { href: ROUTES.repositories, label: "View Repositories", icon: GitBranch },
];

export function QuickActions() {
  return (
    <div className="surface-panel p-5">
      <div className="mb-4 text-sm font-semibold">Quick Actions</div>
      <div className="space-y-2">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <AppLink
              key={a.href + a.label}
              href={a.href}
              className="group flex items-center justify-between rounded-md border border-border bg-surface-2 px-3 py-2.5 text-sm transition-colors hover:border-violet/40 hover:bg-surface"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-violet" />
                {a.label}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </AppLink>
          );
        })}
      </div>
    </div>
  );
}
