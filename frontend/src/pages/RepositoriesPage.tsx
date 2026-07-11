import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ConnectRepoDialog } from "@/components/repositories/ConnectDialog";
import { RepoConnectionCard } from "@/components/repositories/RepoCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingList } from "@/components/shared/LoadingState";
import { useRepositoryConnections, useSyncRepoLink } from "@/hooks/queries/useRepositories";
import { GitBranch } from "lucide-react";
import { toast } from "sonner";

export function RepositoriesPage() {
  const conns = useRepositoryConnections();
  const sync = useSyncRepoLink();

  return (
    <AppShell>
      <PageHeader title="Repositories" description="Connect Git providers and sync metadata to projects." actions={<ConnectRepoDialog />} />
      <div className="mt-6">
        {conns.isLoading ? <LoadingList /> :
         conns.isError ? <ErrorState onRetry={() => conns.refetch()} /> :
         (conns.data ?? []).length === 0 ? <EmptyState icon={GitBranch} title="No providers connected" description="Connect GitHub, GitLab, or Bitbucket to bring your repos into DevPilot." action={<ConnectRepoDialog />} /> :
         (
           <div className="grid gap-3 lg:grid-cols-2">
             {(conns.data ?? []).map((c) => (
               <RepoConnectionCard key={c.id} conn={c} onSync={async () => {
                 try { await sync.mutateAsync(c.id); toast.success("Sync started"); }
                 catch { toast.error("Sync failed"); }
               }} />
             ))}
           </div>
         )}
      </div>
    </AppShell>
  );
}
