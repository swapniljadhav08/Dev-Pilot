import { FolderKanban, GitBranch } from "lucide-react";
import type { Project } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { ManageProjectMembersDialog } from "@/components/projects/ManageProjectMembersDialog";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="surface-panel group cursor-pointer p-5 transition-colors hover:border-violet/40">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-surface-2 text-violet">
            <FolderKanban className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold">{project.name}</div>
            {project.organizationName && (
              <div className="text-xs text-muted-foreground">{project.organizationName}</div>
            )}
          </div>
        </div>
        <StatusBadge status={project.status ?? "active"} className="h-5 px-1.5 text-[10px]" />
      </div>
      {project.description && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><GitBranch className="h-3.5 w-3.5" /> {project.repositoryName ?? "no repo"}</span>
          <span>Velocity {project.velocity ?? 0}</span>
        </div>
        <Progress value={Math.min(100, project.velocity ?? 0)} className="h-1.5" />
      </div>
      <div className="mt-4 pt-2 border-t border-border/50">
        <ManageProjectMembersDialog project={project} />
      </div>
    </div>
  );
}
