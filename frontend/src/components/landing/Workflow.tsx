import { GitPullRequest, Sparkles, Rocket } from "lucide-react";

export function Workflow() {
  const steps = [
    { icon: GitPullRequest, title: "Connect & Sync", body: "Link your repos in seconds. DevPilot indexes code, PRs, issues and CI signals in real time." },
    { icon: Sparkles, title: "Ask & Automate", body: "The AI workspace answers, refactors, generates docs, and drafts work items from your context." },
    { icon: Rocket, title: "Ship with Confidence", body: "Deploy pipelines, kanban boards, and analytics keep the whole team aligned end to end." },
  ];
  return (
    <section id="workflow" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-medium uppercase tracking-widest text-cyan">Workflow</div>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight">From idea to production, in one loop</h2>
          <p className="mt-3 text-muted-foreground">A developer-first workflow that respects your tools and eliminates the busywork.</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="relative rounded-xl border border-border bg-gradient-panel p-6">
                <div className="absolute -top-3 left-6 rounded-md bg-gradient-brand px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                  Step {i + 1}
                </div>
                <Icon className="h-6 w-6 text-violet" />
                <div className="mt-4 text-lg font-semibold">{s.title}</div>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
