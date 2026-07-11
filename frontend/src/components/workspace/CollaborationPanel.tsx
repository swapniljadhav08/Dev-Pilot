import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useProjects } from "@/hooks/queries/useProjects";
import { 
  useChannels, useMessages, useCreateChannel, 
  usePostMessage, collabKeys 
} from "@/hooks/queries/useCollaboration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api/client";
import { 
  Hash, Send, Plus, Search, Calendar, User, MessageSquare, 
  Tv, Radio, Info
} from "lucide-react";

export function CollaborationPanel() {
  const qc = useQueryClient();
  const { data: projects = [] } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // Channels data
  const { data: channels = [], isLoading: loadingChannels } = useChannels(selectedProjectId);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);

  // Messages data
  const { data: messages = [], isLoading: loadingMessages } = useMessages(activeChannelId || "");

  // Text inputs
  const [messageText, setMessageText] = useState("");
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Mutations
  const createChannelMutation = useCreateChannel(selectedProjectId);
  const postMsgMutation = usePostMessage(activeChannelId || "");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Set default project
  if (!selectedProjectId && projects.length > 0) {
    setSelectedProjectId(projects[0].id);
  }

  // Set default channel
  useEffect(() => {
    if (channels.length > 0 && !activeChannelId) {
      setActiveChannelId(channels[0].id);
    }
  }, [channels, activeChannelId]);

  // Real-time EventSource listener
  useEffect(() => {
    if (!activeChannelId) return;

    const base = apiClient.defaults.baseURL || "/api";
    // Avoid double prefixing
    const url = base.endsWith("/api") ? `${base}/collaboration/channels/${activeChannelId}/stream` : `/api/collaboration/channels/${activeChannelId}/stream`;

    const eventSource = new EventSource(url);

    eventSource.addEventListener("message", (e) => {
      try {
        const msg = JSON.parse(e.data);
        qc.setQueryData(collabKeys.messages(activeChannelId), (prev: any) => {
          if (!prev) return [msg];
          if (prev.find((m: any) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      } catch (err) {
        // Handshake or unparsable JSON
      }
    });

    eventSource.onerror = () => {
      // Gracefully handle reconnections without toastspam
    };

    return () => {
      eventSource.close();
    };
  }, [activeChannelId, qc]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleCreateChannel() {
    if (!newChannelName.trim()) return;
    try {
      const created = await createChannelMutation.mutateAsync({
        name: newChannelName.toLowerCase().replace(/\s+/g, "-"),
        description: newChannelDesc,
      });
      toast.success("Channel created!");
      setActiveChannelId(created.id);
      setNewChannelName("");
      setNewChannelDesc("");
      setShowCreateDialog(false);
    } catch {
      toast.error("Failed to create channel");
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!messageText.trim() || !activeChannelId) return;
    const text = messageText;
    setMessageText("");
    try {
      await postMsgMutation.mutateAsync(text);
    } catch {
      toast.error("Failed to send message");
    }
  }

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div className="grid gap-6 lg:grid-cols-4 h-[calc(100vh-14rem)] overflow-hidden">
      {/* Sidebar: Projects and Channel List */}
      <div className="surface-panel p-4 flex flex-col h-full border border-border rounded-xl">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Select Project</label>
        <Select value={selectedProjectId} onValueChange={(val) => { setSelectedProjectId(val); setActiveChannelId(null); }}>
          <SelectTrigger className="w-full bg-surface-2 border-border mb-4">
            <SelectValue placeholder="Choose project..." />
          </SelectTrigger>
          <SelectContent>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-muted-foreground uppercase">Channels</span>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-violet hover:bg-violet/10" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {showCreateDialog && (
          <div className="p-3 mb-3 bg-surface-2 rounded-lg border border-border space-y-2 text-xs">
            <Input
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="channel-name (e.g. general)"
              className="h-8 bg-surface border-border"
            />
            <Input
              value={newChannelDesc}
              onChange={(e) => setNewChannelDesc(e.target.value)}
              placeholder="Description"
              className="h-8 bg-surface border-border"
            />
            <div className="flex justify-end gap-1.5 pt-1">
              <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button size="sm" className="h-7 text-[10px] bg-gradient-brand text-primary-foreground shadow-glow" onClick={handleCreateChannel}>Create</Button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-1">
          {loadingChannels ? (
            <div className="text-xs text-muted-foreground p-2">Loading channels...</div>
          ) : channels.length === 0 ? (
            <div className="text-xs text-muted-foreground p-2 text-center">No channels connected</div>
          ) : (
            channels.map((chan) => (
              <div
                key={chan.id}
                onClick={() => setActiveChannelId(chan.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs transition-colors cursor-pointer ${
                  activeChannelId === chan.id ? "bg-violet/10 text-violet font-semibold border-l-2 border-violet" : "hover:bg-surface text-muted-foreground"
                }`}
              >
                <Hash className="h-3.5 w-3.5" />
                <span className="truncate">{chan.name}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main chat box */}
      <div className="surface-panel lg:col-span-3 flex flex-col h-full border border-border rounded-xl">
        {!activeChannelId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <MessageSquare className="h-12 w-12 text-border mb-3" />
            <div className="text-sm font-semibold">Select a Channel</div>
            <div className="text-xs text-muted-foreground mt-1">Start collaborating in real-time with your engineering team.</div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header info */}
            <div className="p-4 border-b border-border bg-surface-2/10 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-1">
                  <Hash className="h-4 w-4 text-violet" /> {activeChannel?.name}
                </h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">{activeChannel?.description || "No description provided."}</p>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-success bg-success/10 px-2 py-0.5 rounded-full font-semibold">
                <Radio className="h-3 w-3 animate-pulse" /> Live Stream
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {loadingMessages ? (
                <div className="text-xs text-muted-foreground p-2 text-center">Loading message logs...</div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                  <MessageSquare className="h-10 w-10 text-border mb-2" />
                  <div className="text-xs font-semibold">Welcome to #{activeChannel?.name}!</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">This is the start of this channel. Say hello!</div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3 text-xs group">
                    <div className="h-7 w-7 rounded-full bg-violet/20 text-violet flex items-center justify-center font-bold text-[10px] uppercase">
                      {msg.senderEmail.substring(0, 2)}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{msg.senderEmail}</span>
                        <span className="text-[9px] text-muted-foreground">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-muted-foreground break-all">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-surface-2/20 flex gap-2">
              <Input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={`Message #${activeChannel?.name}`}
                className="flex-1 h-9 bg-surface text-xs border-border"
              />
              <Button type="submit" disabled={!messageText.trim()} size="icon" className="h-9 w-9 bg-gradient-brand text-primary-foreground shadow-glow">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
