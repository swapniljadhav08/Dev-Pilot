import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuthStore } from "@/stores/auth";
import { useUpdatePreferences } from "@/hooks/queries/useAuth";
import { useRepositoryConnections, useCreateConnection } from "@/hooks/queries/useRepositories";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Bell, Shield, Github, Sparkles, Sliders, Moon, Sun, Monitor, AlertTriangle } from "lucide-react";

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const updatePreferences = useUpdatePreferences();
  const { data: connections = [], refetch: refetchConnections } = useRepositoryConnections();
  const createConnection = useCreateConnection();

  const [theme, setTheme] = useState(user?.theme || "dark");
  const [gitToken, setGitToken] = useState("");

  // Parse notification preferences JSON
  const [notifSettings, setNotifSettings] = useState({
    aiAlerts: true,
    securityAlerts: true,
    projectUpdates: true,
    sprintDeadlines: true,
  });

  useEffect(() => {
    if (user?.theme) {
      setTheme(user.theme);
    }
    if (user?.notificationPreferences) {
      try {
        setNotifSettings(JSON.parse(user.notificationPreferences));
      } catch (e) {
        // use default
      }
    }
  }, [user]);

  const handleSavePreferences = () => {
    updatePreferences.mutate(
      {
        theme,
        notificationPreferences: JSON.stringify(notifSettings),
      },
      {
        onSuccess: () => {
          toast.success("Preferences updated successfully!");
        },
        onError: () => {
          toast.error("Failed to update preferences.");
        },
      }
    );
  };

  const handleConnectGithub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gitToken.trim()) {
      toast.error("Please enter a valid GitHub token.");
      return;
    }
    createConnection.mutate(
      {
        provider: "github",
        accessToken: gitToken,
      },
      {
        onSuccess: () => {
          toast.success("Successfully connected GitHub account!");
          setGitToken("");
          refetchConnections();
        },
        onError: () => {
          toast.error("Failed to connect GitHub account.");
        },
      }
    );
  };

  const hasGithub = connections.some((c) => c.provider === "github");

  return (
    <AppShell>
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Configure your workspace environment, connected accounts, and notifications."
      />

      <div className="mt-8">
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="bg-surface border border-border/70 p-1 w-full max-w-md flex justify-start gap-1">
            <TabsTrigger value="general" className="text-xs gap-1.5 py-1.5 flex-1">
              <Sliders className="h-3.5 w-3.5" /> General
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs gap-1.5 py-1.5 flex-1">
              <Bell className="h-3.5 w-3.5" /> Notifications
            </TabsTrigger>
            <TabsTrigger value="github" className="text-xs gap-1.5 py-1.5 flex-1">
              <Github className="h-3.5 w-3.5" /> GitHub
            </TabsTrigger>
          </TabsList>

          {/* GENERAL SETTINGS */}
          <TabsContent value="general" className="mt-6 space-y-6">
            <Card className="bg-surface border-border/70">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-violet" /> Appearance
                </CardTitle>
                <CardDescription>Customize the application theme preference.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/20 pb-4">
                  <div>
                    <Label className="text-sm">Theme Preference</Label>
                    <p className="text-xs text-muted-foreground">Select light, dark, or system theme mode.</p>
                  </div>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger className="w-40 bg-background border-border/70">
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">
                        <span className="flex items-center gap-2 text-xs"><Moon className="h-3.5 w-3.5" /> Dark Mode</span>
                      </SelectItem>
                      <SelectItem value="light">
                        <span className="flex items-center gap-2 text-xs"><Sun className="h-3.5 w-3.5" /> Light Mode</span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end pt-0 pb-6 pr-6">
                <Button onClick={handleSavePreferences} className="bg-gradient-brand">
                  Save Appearance
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* NOTIFICATION SETTINGS */}
          <TabsContent value="notifications" className="mt-6">
            <Card className="bg-surface border-border/70">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Bell className="h-4 w-4 text-cyan-400" /> Notification Channels
                </CardTitle>
                <CardDescription>Decide which notifications you receive inside the dashboard feed.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between border-b border-border/10 pb-3">
                  <div>
                    <Label className="text-sm font-semibold text-white">AI Assistant Notifications</Label>
                    <p className="text-xs text-muted-foreground">Get updates on workspace index generation and code audits.</p>
                  </div>
                  <Switch
                    checked={notifSettings.aiAlerts}
                    onCheckedChange={(checked) => setNotifSettings((s) => ({ ...s, aiAlerts: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between border-b border-border/10 pb-3">
                  <div>
                    <Label className="text-sm font-semibold text-white">Security Advisories</Label>
                    <p className="text-xs text-muted-foreground">Immediate alerts on critical vulnerabilities or compromised tokens.</p>
                  </div>
                  <Switch
                    checked={notifSettings.securityAlerts}
                    onCheckedChange={(checked) => setNotifSettings((s) => ({ ...s, securityAlerts: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between border-b border-border/10 pb-3">
                  <div>
                    <Label className="text-sm font-semibold text-white">Project Activity Updates</Label>
                    <p className="text-xs text-muted-foreground">Updates on repository syncs, pull requests, and commit logs.</p>
                  </div>
                  <Switch
                    checked={notifSettings.projectUpdates}
                    onCheckedChange={(checked) => setNotifSettings((s) => ({ ...s, projectUpdates: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between pb-2">
                  <div>
                    <Label className="text-sm font-semibold text-white">Sprint & Work Items</Label>
                    <p className="text-xs text-muted-foreground">Alerts on work items status changes, reassignments, or sprint milestones.</p>
                  </div>
                  <Switch
                    checked={notifSettings.sprintDeadlines}
                    onCheckedChange={(checked) => setNotifSettings((s) => ({ ...s, sprintDeadlines: checked }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end pt-0 pb-6 pr-6">
                <Button onClick={handleSavePreferences} className="bg-gradient-brand">
                  Save Notification Options
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* GITHUB INTEGRATION */}
          <TabsContent value="github" className="mt-6 space-y-6">
            <Card className="bg-surface border-border/70">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Github className="h-4 w-4 text-green-400" /> Connect GitHub
                </CardTitle>
                <CardDescription>Provide a Personal Access Token (PAT) to enable automatic repository syncing.</CardDescription>
              </CardHeader>
              <form onSubmit={handleConnectGithub}>
                <CardContent className="space-y-4">
                  {hasGithub ? (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-lg flex items-center gap-3">
                      <Github className="h-6 w-6" />
                      <div>
                        <div className="text-xs font-bold text-white">Connection Status: ACTIVE</div>
                        <div className="text-[11px] text-muted-foreground">Your GitHub developer credentials are connected and encrypted using AES-GCM.</div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-orange-500/10 border border-orange-500/20 text-orange-400 p-4 rounded-lg flex items-center gap-3">
                      <AlertTriangle className="h-6 w-6" />
                      <div>
                        <div className="text-xs font-bold text-white">GitHub Connection Missing</div>
                        <div className="text-[11px] text-muted-foreground">Please enter a GitHub Personal Access Token to synchronize project commit logs and pull requests.</div>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-2">
                    <Label htmlFor="gitToken">GitHub Personal Access Token (PAT)</Label>
                    <Input
                      id="gitToken"
                      type="password"
                      placeholder="ghp_xxxxxxxxxxxx"
                      value={gitToken}
                      onChange={(e) => setGitToken(e.target.value)}
                      className="bg-background border-border/70"
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end pt-0 pb-6 pr-6 gap-2">
                  <Button type="submit" disabled={createConnection.isPending} className="bg-gradient-brand">
                    {createConnection.isPending ? "Connecting…" : "Connect Token"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
