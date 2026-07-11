import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CreateProjectDialog } from "@/components/projects/CreateProjectDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingGrid } from "@/components/shared/LoadingState";
import { Input } from "@/components/ui/input";
import { useProjects } from "@/hooks/queries/useProjects";
import { FolderKanban, Search } from "lucide-react";

export function ProjectsPage() {
  const [query, setQuery] = useState("");
  const projects = useProjects();
  const filtered = useMemo(
    () => (projects.data ?? []).filter((p) => p.name.toLowerCase().includes(query.toLowerCase())),
    [projects.data, query],
  );

  return (
    <AppShell>
      <PageHeader title="Projects" description="Group repositories, docs, and work items into initiatives." actions={<CreateProjectDialog />} />
      <div className="mt-6 flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Filter projects…" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
      </div>
      <div className="mt-6">
        {projects.isLoading ? <LoadingGrid /> :
         projects.isError ? <ErrorState onRetry={() => projects.refetch()} /> :
         filtered.length === 0 ? <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project to organize work." action={<CreateProjectDialog />} /> :
         (
           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
             {filtered.map((p) => <ProjectCard key={p.id} project={p} />)}
           </div>
         )}
      </div>
    </AppShell>
  );
}
