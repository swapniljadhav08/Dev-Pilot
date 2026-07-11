import { GitPullRequest, Rocket, Sparkles, MessageSquare } from "lucide-react";

interface FeedItem { icon: React.ComponentType<{ className?: string }>; title: string; meta: string; tone: string; }

const mockFeed: FeedItem[] = [
  { icon: GitPullRequest, title: "Merged PR #1042 · Refactor auth flow for performance", meta: "core-api · sarah_dev · 10 mins ago", tone: "text-violet" },
  { icon: Rocket, title: "Successful Deployment · Production v2.4.1", meta: "prod-cluster-us-east · 45 mins ago", tone: "text-success" },
  { icon: Sparkles, title: "AI Analysis Complete · Security scan on main branch", meta: "0 critical, 2 warnings · 2 hours ago", tone: "text-cyan" },
  { icon: MessageSquare, title: "Commented on Issue #89 · “Need to verify edge cases…”", meta: "web-client · 5 hours ago", tone: "text-muted-foreground" },
];

export function ActivityFeed() {
  return (
    <div className="surface-panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold">Recent Activity</div>
        <button className="text-xs text-violet hover:underline">View all</button>
      </div>
      <ul className="space-y-4">
        {mockFeed.map((f, i) => {
          const Icon = f.icon;
          return (
            <li key={i} className="flex gap-3">
              <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-violet" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <Icon className={`h-3.5 w-3.5 ${f.tone}`} />
                  <span className="truncate">{f.title}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{f.meta}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
