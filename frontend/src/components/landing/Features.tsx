import { Building2, FolderKanban, Sparkles, GitBranch, ListChecks, LineChart, Bell, FileText, ShieldCheck } from "lucide-react";

const features = [
  { icon: Building2, title: "Organizations", body: "Granular RBAC and global compliance controls for enterprise scale operations." },
  { icon: FolderKanban, title: "Projects", body: "Group repositories, documentation, and wikis into logical initiatives seamlessly." },
  { icon: Sparkles, title: "AI Workspace", body: "Context-aware bug fixing and predictive velocity analytics tailored to your codebase." },
  { icon: GitBranch, title: "Repository Integrations", body: "Native GitHub, GitLab and Bitbucket. Live sync, PR insight, deployment intelligence." },
  { icon: ListChecks, title: "Work Item Management", body: "Kanban, list and roadmap views with real-time collaboration and activity streams." },
  { icon: LineChart, title: "Analytics", body: "Engineering health, velocity, DORA metrics and AI usage — measured, visualized, actionable." },
  { icon: Bell, title: "Smart Notifications", body: "AI-prioritized signal. Cut through the noise with grouped, contextual alerts." },
  { icon: FileText, title: "Documentation Generation", body: "Auto-generated docs from code, PRs, and specs. Always in sync with your repos." },
  { icon: ShieldCheck, title: "Enterprise Security", body: "SOC 2, SSO, audit trails, and least-privilege by default across every surface." },
];

export function Features() {
  return (
    <section id="features" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-medium uppercase tracking-widest text-violet">Platform</div>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight">The Foundation of Engineering</h2>
          <p className="mt-3 text-muted-foreground">Everything you need to manage complex software lifecycles.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="group relative overflow-hidden rounded-xl border border-border bg-surface p-6 transition-colors hover:border-violet/40 hover:bg-surface-2">
                <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-md bg-surface-2 text-violet">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="text-base font-semibold">{f.title}</div>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-violet/10 blur-3xl opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
