import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActiveWork } from "@/components/dashboard/ActiveWork";
import { CheckCircle2, Cpu, GitBranch, Sparkles } from "lucide-react";
import { useProjects } from "@/hooks/queries/useProjects";
import { useWorkItems } from "@/hooks/queries/useWorkItems";
import { useAnalyticsOverview } from "@/hooks/queries/useAnalytics";

export function DashboardPage() {
  const projects = useProjects();
  const workItems = useWorkItems();
  const analytics = useAnalyticsOverview();
  const tokens = analytics.data?.aiTokensUsed ?? 1_200_000;

  return (
    <AppShell>
      <PageHeader eyebrow="Overview" title="Dashboard" description="A snapshot of what's happening across your workspace." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="System Health" value="99.99%" helper="All systems operational" icon={CheckCircle2} tone="success" />
        <StatCard label="AI Tokens" value={`${(tokens / 1_000_000).toFixed(1)}M`} helper={`${Math.round((tokens / 5_000_000) * 100)}% of monthly cap`} icon={Sparkles} tone="violet" />
        <StatCard label="Active Projects" value={projects.data?.length ?? 0} helper="Across your organizations" icon={GitBranch} tone="cyan" />
        <StatCard label="Work Items" value={workItems.data?.length ?? 0} helper="Backlog, in progress & review" icon={Cpu} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <ActivityFeed />
          <ActiveWork items={workItems.data ?? []} />
        </div>
        <div className="space-y-4">
          <QuickActions />
        </div>
      </div>
    </AppShell>
  );
}
