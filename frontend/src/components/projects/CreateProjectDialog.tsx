import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useCreateProject } from "@/hooks/queries/useProjects";
import { useOrganizations } from "@/hooks/queries/useOrganizations";

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [organizationId, setOrganizationId] = useState<string | undefined>();
  const create = useCreateProject();
  const orgs = useOrganizations();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const selectedOrganizationId = organizationId ?? orgs.data?.[0]?.id;
    if (!selectedOrganizationId) {
      toast.error("Create an organization before adding a project");
      return;
    }
    try {
      await create.mutateAsync({ name, key, description, organizationId: selectedOrganizationId });
      toast.success("Project created");
      setOpen(false); setName(""); setKey(""); setDescription(""); setOrganizationId(undefined);
    } catch { toast.error("Failed to create project"); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>
          <DialogDescription>Group repos, work items, and docs under one initiative.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Core API Services" required />
            </div>
            <div className="space-y-1.5">
              <Label>Key</Label>
              <Input value={key} onChange={(e) => setKey(e.target.value.toUpperCase())} placeholder="DEV" maxLength={6} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Organization</Label>
            <Select value={organizationId} onValueChange={setOrganizationId}>
              <SelectTrigger><SelectValue placeholder="Select organization" /></SelectTrigger>
              <SelectContent>
                {(orgs.data ?? []).map((o) => (
                  <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending || !name}
              className="bg-gradient-brand text-primary-foreground hover:opacity-95">
              {create.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
