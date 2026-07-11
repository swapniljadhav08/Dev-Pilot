import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { OrgCard } from "@/components/organizations/OrgCard";
import { CreateOrgDialog } from "@/components/organizations/CreateOrgDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingGrid } from "@/components/shared/LoadingState";
import { Input } from "@/components/ui/input";
import { useOrganizations } from "@/hooks/queries/useOrganizations";
import { Building2, Search } from "lucide-react";

export function OrganizationsPage() {
  const [query, setQuery] = useState("");
  const orgs = useOrganizations();

  const filtered = useMemo(() => {
    const list = orgs.data ?? [];
    return list.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()));
  }, [orgs.data, query]);

  return (
    <AppShell>
      <PageHeader
        title="Organizations & Projects"
        description="Manage workspaces, teams, and repositories."
        actions={<CreateOrgDialog />}
      />
      <div className="mt-6 flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Filter organizations…" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="mt-6">
        {orgs.isLoading ? (
          <LoadingGrid />
        ) : orgs.isError ? (
          <ErrorState onRetry={() => orgs.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Building2} title="No organizations yet" description="Create your first organization to group projects and repositories." action={<CreateOrgDialog />} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((o) => <OrgCard key={o.id} org={o} />)}
          </div>
        )}
      </div>
    </AppShell>
  );
}
