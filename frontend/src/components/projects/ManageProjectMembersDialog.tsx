import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Trash2, Shield, UserPlus } from "lucide-react";
import { useProjectMembers, useAddProjectMember, useRemoveProjectMember } from "@/hooks/queries/useProjects";
import type { Project } from "@/lib/types";

export function ManageProjectMembersDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const { data: members = [], isLoading } = useProjectMembers(project.id);
  const addMember = useAddProjectMember(project.id);
  const removeMember = useRemoveProjectMember(project.id);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("DEVELOPER");

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await addMember.mutateAsync({ email, role });
      toast.success("Member added to project");
      setEmail("");
    } catch {
      toast.error("Failed to add member. Ensure user exists in database.");
    }
  }

  async function handleRemove(userId: string) {
    try {
      await removeMember.mutateAsync(userId);
      toast.success("Member removed from project");
    } catch {
      toast.error("Failed to remove member");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2 border-border/80 hover:bg-surface/50">
          <Users className="h-4 w-4" /> Manage Members
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg h-[500px] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Project Members — {project.name}</DialogTitle>
          <DialogDescription>Assign role-based access for this specific project.</DialogDescription>
        </DialogHeader>

        {/* Members List */}
        <div className="flex-1 overflow-y-auto space-y-2 my-4 pr-1">
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading members...</div>
          ) : members.length === 0 ? (
            <div className="text-sm text-muted-foreground py-4 text-center">No members assigned to this project yet.</div>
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
              <option value="DEVELOPER">Developer</option>
              <option value="LEAD">Lead</option>
              <option value="VIEWER">Viewer</option>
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
      </DialogContent>
    </Dialog>
  );
}
