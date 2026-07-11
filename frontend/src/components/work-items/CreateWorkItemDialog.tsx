import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useCreateWorkItem } from "@/hooks/queries/useWorkItems";
import { useProjects } from "@/hooks/queries/useProjects";
import { useSprints, useEpics } from "@/hooks/queries/useSprints";
import { WORK_ITEM_PRIORITIES, WORK_ITEM_STATUSES } from "@/lib/constants";
import type { WorkItemPriority, WorkItemStatus } from "@/lib/types";

export function CreateWorkItemDialog() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<WorkItemStatus>("todo");
  const [priority, setPriority] = useState<WorkItemPriority>("medium");
  const [type, setType] = useState("task");
  const [projectId, setProjectId] = useState<string | undefined>();
  const [sprintId, setSprintId] = useState<string | undefined>("none");
  const [epicId, setEpicId] = useState<string | undefined>("none");
  const [storyPoints, setStoryPoints] = useState<string>("");
  const [bugSeverity, setBugSeverity] = useState("MEDIUM");
  const [bugReproductionSteps, setBugReproductionSteps] = useState("");

  const create = useCreateWorkItem();
  const projects = useProjects();
  const selectedProjectId = projectId ?? projects.data?.[0]?.id;

  const { data: sprints = [] } = useSprints(selectedProjectId ?? "");
  const { data: epics = [] } = useEpics(selectedProjectId ?? "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId) {
      toast.error("Create a project before adding a work item");
      return;
    }
    try {
      await create.mutateAsync({
        title,
        description,
        status,
        priority,
        type,
        projectId: selectedProjectId,
        sprintId: sprintId === "none" ? undefined : sprintId,
        epicId: epicId === "none" ? undefined : epicId,
        storyPoints: storyPoints ? parseInt(storyPoints, 10) : undefined,
        bugSeverity: type === "bug" ? bugSeverity : undefined,
        bugReproductionSteps: type === "bug" ? bugReproductionSteps : undefined,
      });
      toast.success("Work item created");
      setOpen(false);
      setTitle("");
      setDescription("");
      setStoryPoints("");
      setBugReproductionSteps("");
    } catch {
      toast.error("Failed to create work item");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
          <Plus className="h-4 w-4" /> New Item
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create work item</DialogTitle>
          <DialogDescription>Track tasks, bugs, and features with sprints, story points, and epics.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Project</Label>
              <Select value={projectId || (projects.data?.[0]?.id ?? "")} onValueChange={setProjectId}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {(projects.data ?? []).map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="task">Task</SelectItem>
                  <SelectItem value="feature">Feature</SelectItem>
                  <SelectItem value="bug">Bug</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Implement Redis caching for API rate limiting" required />
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as WorkItemStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{WORK_ITEM_STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as WorkItemPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{WORK_ITEM_PRIORITIES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Story Points</Label>
              <Input type="number" value={storyPoints} onChange={(e) => setStoryPoints(e.target.value)} placeholder="e.g. 5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Sprint</Label>
              <Select value={sprintId} onValueChange={setSprintId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Sprint</SelectItem>
                  {sprints.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Epic</Label>
              <Select value={epicId} onValueChange={setEpicId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Epic</SelectItem>
                  {epics.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {type === "bug" && (
            <div className="border-t border-border pt-3 mt-3 space-y-3">
              <div className="space-y-1.5">
                <Label>Bug Severity</Label>
                <Select value={bugSeverity} onValueChange={setBugSeverity}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Reproduction Steps</Label>
                <Textarea
                  value={bugReproductionSteps}
                  onChange={(e) => setBugReproductionSteps(e.target.value)}
                  placeholder="1. Go to settings&#10;2. Click save without changing fields&#10;3. Observe crash"
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending || !title}
              className="bg-gradient-brand text-primary-foreground hover:opacity-95">
              {create.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
