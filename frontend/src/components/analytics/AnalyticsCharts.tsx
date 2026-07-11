import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnalyticsOverview } from "@/lib/types";

const fallbackTrend = Array.from({ length: 14 }).map((_, i) => ({
  date: `D${i + 1}`,
  value: 40 + Math.round(30 * Math.sin(i / 2) + Math.random() * 30),
}));
const fallbackCategories = [
  { name: "Code Gen", value: 800 },
  { name: "Analysis", value: 400 },
  { name: "Docs", value: 240 },
  { name: "Chat", value: 320 },
];

export function ActivityTrendChart({ data }: { data?: AnalyticsOverview }) {
  const trend = (data?.trend?.length ? data.trend : fallbackTrend).map((t) => ({ date: t.date, value: t.value }));
  return (
    <div className="surface-panel p-5">
      <div className="mb-2 text-sm font-semibold">Activity Trend</div>
      <div className="mb-4 text-xs text-muted-foreground">AI + repository events over time</div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.72 0.19 285)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="oklch(0.72 0.19 285)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
            <XAxis dataKey="date" stroke="oklch(0.66 0.02 260)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="oklch(0.66 0.02 260)" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "oklch(0.22 0.015 260)", border: "1px solid oklch(0.29 0.015 260)", borderRadius: 8, fontSize: 12 }} />
            <Area type="monotone" dataKey="value" stroke="oklch(0.72 0.19 285)" strokeWidth={2} fill="url(#grad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ data }: { data?: AnalyticsOverview }) {
  const cats = data?.categories?.length ? data.categories : fallbackCategories;
  return (
    <div className="surface-panel p-5">
      <div className="mb-2 text-sm font-semibold">AI Usage by Category</div>
      <div className="mb-4 text-xs text-muted-foreground">Token distribution this cycle</div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={cats} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
            <XAxis dataKey="name" stroke="oklch(0.66 0.02 260)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="oklch(0.66 0.02 260)" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "oklch(0.22 0.015 260)", border: "1px solid oklch(0.29 0.015 260)", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="value" fill="oklch(0.78 0.14 210)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
