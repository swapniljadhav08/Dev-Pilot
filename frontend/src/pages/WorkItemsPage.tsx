import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateWorkItemDialog } from "@/components/work-items/CreateWorkItemDialog";
import { KanbanBoard } from "@/components/work-items/KanbanBoard";
import { WorkItemList } from "@/components/work-items/WorkItemList";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingList } from "@/components/shared/LoadingState";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useWorkItems } from "@/hooks/queries/useWorkItems";
import { ListChecks, LayoutGrid, List } from "lucide-react";

export function WorkItemsPage() {
  const items = useWorkItems();
  const [view, setView] = useState<"board" | "list">("board");

  return (
    <AppShell>
      <PageHeader eyebrow="Sprint 42" title="Active Sprint" description="Track issues, bugs, and tasks across your team." actions={<CreateWorkItemDialog />} />
      <div className="mt-6">
        <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
          <TabsList className="bg-surface">
            <TabsTrigger value="board" className="gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Board</TabsTrigger>
            <TabsTrigger value="list" className="gap-1.5"><List className="h-3.5 w-3.5" /> List</TabsTrigger>
          </TabsList>
          <TabsContent value="board" className="mt-6">
            {items.isLoading ? <LoadingList /> :
             items.isError ? <ErrorState onRetry={() => items.refetch()} /> :
             (items.data ?? []).length === 0 ? <EmptyState icon={ListChecks} title="No work items" description="Create your first work item to see it on the board." action={<CreateWorkItemDialog />} /> :
             <KanbanBoard items={items.data ?? []} />}
          </TabsContent>
          <TabsContent value="list" className="mt-6">
            {items.isLoading ? <LoadingList /> :
             items.isError ? <ErrorState onRetry={() => items.refetch()} /> :
             (items.data ?? []).length === 0 ? <EmptyState icon={ListChecks} title="No work items" description="Create your first work item." action={<CreateWorkItemDialog />} /> :
             <WorkItemList items={items.data ?? []} />}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
