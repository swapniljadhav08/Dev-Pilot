import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { GanttChart } from "@/components/timeline/GanttChart";

export function TimelinePage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Planning"
        title="Timeline & Gantt"
        description="Visualize project schedules, sprints, milestones, and task dependencies on a timeline grid."
      />
      <div className="mt-8">
        <GanttChart />
      </div>
    </AppShell>
  );
}
