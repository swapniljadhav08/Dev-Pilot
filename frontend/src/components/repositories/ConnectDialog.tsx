import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useCreateConnection } from "@/hooks/queries/useRepositories";

export function ConnectRepoDialog() {
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState("github");
  const [accountName, setAccountName] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const create = useCreateConnection();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await create.mutateAsync({ provider, accountName, accessToken });
      toast.success("Connection created");
      setOpen(false); setAccountName(""); setAccessToken("");
    } catch { toast.error("Failed to connect"); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
          <Plus className="h-4 w-4" /> Connect Provider
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect a Git provider</DialogTitle>
          <DialogDescription>DevPilot syncs repos, PRs, and CI events in real time.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label>Provider</Label>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="github">GitHub</SelectItem>
                <SelectItem value="gitlab">GitLab</SelectItem>
                <SelectItem value="bitbucket">Bitbucket</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Account / Org</Label>
            <Input value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="acme" />
          </div>
          <div className="space-y-1.5">
            <Label>Access Token</Label>
            <Input type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder="ghp_…" />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending} className="bg-gradient-brand text-primary-foreground hover:opacity-95">
              {create.isPending ? "Connecting…" : "Connect"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
