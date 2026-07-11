import { Building2 } from "lucide-react";
import type { Organization } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ManageTeamsDialog } from "@/components/organizations/ManageTeamsDialog";

export function OrgCard({ org }: { org: Organization }) {
  return (
    <div className="surface-panel group cursor-pointer p-5 transition-colors hover:border-violet/40">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gradient-brand/20 text-violet">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-semibold">{org.name}</div>
            <StatusBadge status={org.status ?? "active"} className="mt-1 h-5 px-1.5 text-[10px]" />
          </div>
        </div>
      </div>
      {org.description && <p className="mt-4 text-sm text-muted-foreground line-clamp-2">{org.description}</p>}
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
        <div>
          <div className="text-lg font-semibold">{org.projectCount ?? 0}</div>
          <div className="text-xs text-muted-foreground">Projects</div>
        </div>
        <div>
          <div className="text-lg font-semibold">{org.memberCount ?? 0}</div>
          <div className="text-xs text-muted-foreground">Members</div>
        </div>
      </div>
      <div className="mt-4 pt-2 border-t border-border/50">
        <ManageTeamsDialog org={org} />
      </div>
    </div>
  );
}
