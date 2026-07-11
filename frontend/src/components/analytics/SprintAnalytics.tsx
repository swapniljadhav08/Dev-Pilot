import { useState } from "react";
import { useSprints, useBurndown, useSprintVelocity } from "@/hooks/queries/useSprints";
import { useProjects } from "@/hooks/queries/useProjects";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from "recharts";
import { TrendingUp, Award } from "lucide-react";

export function SprintAnalytics() {
  const { data: projects = [] } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  const activeProjectId = selectedProjectId || projects[0]?.id || "";
  const { data: sprints = [] } = useSprints(activeProjectId);
  const [selectedSprintId, setSelectedSprintId] = useState<string>("");

  const activeSprintId = selectedSprintId || sprints[0]?.id || "";
  const { data: burndownData = [], isLoading: loadingBurndown } = useBurndown(activeSprintId);
  const { data: velocityData = [], isLoading: loadingVelocity } = useSprintVelocity(activeProjectId);

  return (
    <div className="space-y-6 mt-8">
      <div className="flex flex-wrap gap-4 items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Sprint Analytics</h2>
          <p className="text-xs text-muted-foreground">Monitor sprint burndown progress and team delivery velocity.</p>
        </div>
        <div className="flex gap-3">
          <div className="w-48">
            <Select value={activeProjectId} onValueChange={(val) => { setSelectedProjectId(val); setSelectedSprintId(""); }}>
              <SelectTrigger className="h-9 bg-surface"><SelectValue placeholder="Select Project" /></SelectTrigger>
              <SelectContent>
                {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {sprints.length > 0 && (
            <div className="w-48">
              <Select value={activeSprintId} onValueChange={setSelectedSprintId}>
                <SelectTrigger className="h-9 bg-surface"><SelectValue placeholder="Select Sprint" /></SelectTrigger>
                <SelectContent>
                  {sprints.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Burndown Chart */}
        <Card className="border-border bg-surface-2/20">
          <CardHeader>
            <div className="flex items-center gap-2 text-violet">
              <TrendingUp className="h-4 w-4" />
              <CardTitle className="text-sm font-semibold">Sprint Burndown</CardTitle>
            </div>
            <CardDescription className="text-xs">Ideal vs. actual story points remaining.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {loadingBurndown ? (
              <div className="text-xs text-muted-foreground flex h-full items-center justify-center">Loading burndown data...</div>
            ) : burndownData.length === 0 ? (
              <div className="text-xs text-muted-foreground flex h-full items-center justify-center">No burndown details available. Ensure sprint has work items.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={burndownData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#1e1b4b", borderColor: "#4338ca" }} labelStyle={{ color: "#fff" }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="idealRemaining" name="Ideal Burndown" stroke="#8b5cf6" strokeDasharray="5 5" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="actualRemaining" name="Actual Remaining" stroke="#10b981" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Velocity Chart */}
        <Card className="border-border bg-surface-2/20">
          <CardHeader>
            <div className="flex items-center gap-2 text-success">
              <Award className="h-4 w-4" />
              <CardTitle className="text-sm font-semibold">Team Velocity</CardTitle>
            </div>
            <CardDescription className="text-xs">Completed story points per sprint.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {loadingVelocity ? (
              <div className="text-xs text-muted-foreground flex h-full items-center justify-center">Loading velocity data...</div>
            ) : velocityData.length === 0 ? (
              <div className="text-xs text-muted-foreground flex h-full items-center justify-center">No completed sprints recorded.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={velocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="sprintName" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#1e1b4b", borderColor: "#4338ca" }} labelStyle={{ color: "#fff" }} />
                  <Bar dataKey="pointsCompleted" name="Points Completed" fill="url(#velocityColor)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="velocityColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.2}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
