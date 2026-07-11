import {
  LayoutDashboard, Building2, FolderKanban, ListChecks, GitBranch, Sparkles, Bell, LineChart,
  Settings, HelpCircle, FileText, Plus, GanttChart, CalendarDays, UserCircle,
} from "lucide-react";
import { AppLink, usePathname } from "@/lib/navigation";
import { Logo } from "@/components/shared/Logo";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: "Organizations", href: ROUTES.organizations, icon: Building2 },
  { label: "Projects", href: ROUTES.projects, icon: FolderKanban },
  { label: "Work Items", href: ROUTES.workItems, icon: ListChecks },
  { label: "Timeline", href: ROUTES.timeline, icon: GanttChart },
  { label: "Calendar", href: ROUTES.calendar, icon: CalendarDays },
  { label: "Repositories", href: ROUTES.repositories, icon: GitBranch },
  { label: "AI Workspace", href: ROUTES.workspace, icon: Sparkles },
  { label: "Notifications", href: ROUTES.notifications, icon: Bell },
  { label: "Analytics", href: ROUTES.analytics, icon: LineChart },
];

const footerNav = [
  { label: "Documentation", href: "/workspace", icon: FileText },
  { label: "Profile", href: ROUTES.profile, icon: UserCircle },
  { label: "Settings", href: ROUTES.settings, icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="px-5 pt-5">
        <Logo />
      </div>
      <div className="px-4 pt-5">
        <Button className="w-full justify-center gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </div>
      <nav className="mt-4 flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <AppLink
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("h-4 w-4", active ? "text-violet" : "text-muted-foreground")} />
                  <span className="font-medium">{item.label}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet" />}
                </AppLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <ul className="space-y-0.5">
          {footerNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <li key={item.label}>
                <AppLink
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("h-4 w-4", active ? "text-violet" : "")} />
                  {item.label}
                </AppLink>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
