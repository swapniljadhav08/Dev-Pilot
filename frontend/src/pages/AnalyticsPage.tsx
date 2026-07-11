import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { ActivityTrendChart, CategoryBreakdownChart } from "@/components/analytics/AnalyticsCharts";
import { SprintAnalytics } from "@/components/analytics/SprintAnalytics";
import { useAnalyticsOverview } from "@/hooks/queries/useAnalytics";
import { Activity, GitCommit, ListChecks, Sparkles } from "lucide-react";

export function AnalyticsPage() {
  const overview = useAnalyticsOverview();
  const d = overview.data;

  return (
    <AppShell>
      <PageHeader eyebrow="Analytics" title="Engineering Intelligence" description="Velocity, health, and AI usage across your workspace." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Projects" value={d?.totalProjects ?? 0} icon={ListChecks} tone="cyan" />
        <StatCard label="Work Items" value={d?.totalWorkItems ?? 0} icon={Activity} tone="violet" />
        <StatCard label="Commits" value={d?.totalCommits ?? 0} icon={GitCommit} tone="success" />
        <StatCard label="AI Tokens" value={((d?.aiTokensUsed ?? 0) / 1000).toFixed(1) + "k"} icon={Sparkles} tone="warning" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ActivityTrendChart data={d} />
        <CategoryBreakdownChart data={d} />
      </div>
      <SprintAnalytics />
    </AppShell>
  );
}
