import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";

export function CalendarPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Planning"
        title="Calendar"
        description="Manage work items, milestones, sprints, and due dates on an interactive calendar schedule."
      />
      <div className="mt-8">
        <CalendarGrid />
      </div>
    </AppShell>
  );
}
