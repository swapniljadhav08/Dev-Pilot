import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Trash2, Shield, UserPlus } from "lucide-react";
import { useTeams, useCreateTeam, useTeamMembers, useAddTeamMember, useRemoveTeamMember } from "@/hooks/queries/useTeams";
import type { Organization, Team } from "@/lib/types";

export function ManageTeamsDialog({ org }: { org: Organization }) {
  const [open, setOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  // Hook states
  const { data: teams = [], isLoading: isLoadingTeams } = useTeams(org.id);
  const createTeam = useCreateTeam(org.id);

  // New Team Form
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDesc, setNewTeamDesc] = useState("");

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    try {
      await createTeam.mutateAsync({ name: newTeamName, description: newTeamDesc });
      toast.success("Team created successfully");
      setNewTeamName("");
      setNewTeamDesc("");
    } catch {
      toast.error("Failed to create team");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2 border-border/80 hover:bg-surface/50">
          <Users className="h-4 w-4" /> Manage Teams
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[600px] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Manage Teams — {org.name}</DialogTitle>
          <DialogDescription>Create structural teams and manage developer memberships.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 grid grid-cols-12 gap-6 mt-4 min-h-0">
          {/* Teams List and Create (Left column) */}
          <div className="col-span-5 flex flex-col border-r border-border pr-6 min-h-0">
            <h3 className="text-sm font-semibold mb-3">Teams</h3>
            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {isLoadingTeams ? (
                <div className="text-sm text-muted-foreground">Loading teams...</div>
              ) : teams.length === 0 ? (
                <div className="text-sm text-muted-foreground py-4">No teams created yet.</div>
              ) : (
                teams.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTeam(t)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedTeam?.id === t.id
                        ? "border-violet bg-violet/10 text-violet"
                        : "border-border hover:bg-surface/50 text-foreground"
                    }`}
                  >
                    <div className="font-semibold text-sm">{t.name}</div>
                    {t.description && <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{t.description}</div>}
                  </button>
                ))
              )}
            </div>

            {/* Create Team Form */}
            <form onSubmit={handleCreateTeam} className="border-t border-border pt-4 space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">New Team Name</Label>
                <Input
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. Backend Platform"
                  className="h-8 text-sm"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Input
                  value={newTeamDesc}
                  onChange={(e) => setNewTeamDesc(e.target.value)}
                  placeholder="e.g. Infrastructure and APIs"
                  className="h-8 text-sm"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                className="w-full gap-1 bg-gradient-brand text-primary-foreground"
                disabled={createTeam.isPending}
              >
                <Plus className="h-3.5 w-3.5" /> Create Team
              </Button>
            </form>
          </div>

          {/* Members List and Add (Right column) */}
          <div className="col-span-7 flex flex-col min-h-0">
            {selectedTeam ? (
              <TeamMembersPanel team={selectedTeam} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-xl">
                <Users className="h-8 w-8 text-muted-foreground/60 mb-2" />
                <h4 className="text-sm font-semibold">No Team Selected</h4>
                <p className="text-xs text-muted-foreground mt-1 max-w-[240px]">
                  Select a team from the left sidebar to manage its member permissions.
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TeamMembersPanel({ team }: { team: Team }) {
  const { data: members = [], isLoading } = useTeamMembers(team.id);
  const addMember = useAddTeamMember(team.id);
  const removeMember = useRemoveTeamMember(team.id);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await addMember.mutateAsync({ email, role });
      toast.success("Member added to team");
      setEmail("");
    } catch {
      toast.error("Failed to add member. Ensure user exists in database.");
    }
  }

  async function handleRemove(userId: string) {
    try {
      await removeMember.mutateAsync(userId);
      toast.success("Member removed from team");
    } catch {
      toast.error("Failed to remove member");
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="border-b border-border pb-3 mb-4">
        <h4 className="text-sm font-semibold">{team.name} Members</h4>
        <p className="text-xs text-muted-foreground mt-0.5">{team.description || "No description provided."}</p>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-1">
        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading members...</div>
        ) : members.length === 0 ? (
          <div className="text-sm text-muted-foreground py-4 text-center">No members in this team.</div>
        ) : (
          members.map((m) => (
            <div key={m.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/30">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet/10 text-violet text-xs font-semibold">
                  {m.fullName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold">{m.fullName}</div>
                  <div className="text-xs text-muted-foreground">{m.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase">
                  <Shield className="h-3 w-3" /> {m.role}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:bg-destructive/10"
                  onClick={() => handleRemove(m.userId)}
                  disabled={removeMember.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Member Form */}
      <form onSubmit={handleAddMember} className="border-t border-border pt-4 flex gap-3 items-end">
        <div className="flex-1 space-y-1">
          <Label className="text-xs">Invite Member Email</Label>
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="developer@company.com"
            className="h-8 text-sm"
            required
          />
        </div>
        <div className="w-28 space-y-1">
          <Label className="text-xs">Role</Label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full h-8 px-2 rounded-md border border-input bg-surface text-sm focus:outline-none"
          >
            <option value="MEMBER">Member</option>
            <option value="LEAD">Lead</option>
          </select>
        </div>
        <Button
          type="submit"
          size="sm"
          className="gap-1 bg-gradient-brand text-primary-foreground h-8"
          disabled={addMember.isPending}
        >
          <UserPlus className="h-3.5 w-3.5" /> Add
        </Button>
      </form>
    </div>
  );
}
