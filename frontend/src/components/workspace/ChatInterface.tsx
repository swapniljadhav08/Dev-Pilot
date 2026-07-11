import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatMutation } from "@/hooks/queries/useAI";
import type { ChatMessage } from "@/lib/types";

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const chat = useChatMutation();

  async function send() {
    const content = draft.trim();
    if (!content) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content, createdAt: new Date().toISOString() };
    const next = [...messages, userMsg];
    setMessages(next);
    setDraft("");
    try {
      const res = await chat.mutateAsync({ messages: next.map(({ role, content }) => ({ role, content })) });
      setMessages((m) => [...m, res.message]);
    } catch { toast.error("AI request failed"); }
  }

  return (
    <div className="surface-panel flex h-[calc(100vh-14rem)] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4 text-violet" /> DevPilot Engine v4.0
        </div>
        <span className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[10px] text-success">Connected</span>
      </div>
      <ScrollArea className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Ask anything about your codebase, work items, or docs.
            </div>
          )}
          {messages.map((m) => <MessageBubble key={m.id} message={m} />)}
          {chat.isPending && <MessageBubble message={{ id: "pending", role: "assistant", content: "Thinking…" }} pending />}
        </div>
      </ScrollArea>
      <div className="border-t border-border p-3">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-lg border border-border bg-surface-2 p-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
            placeholder="Ask DevPilot or type '/' for commands…"
            className="min-h-[60px] resize-none border-0 bg-transparent focus-visible:ring-0"
          />
          <Button size="icon" onClick={send} disabled={chat.isPending || !draft.trim()}
            className="bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, pending }: { message: ChatMessage; pending?: boolean }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${isUser ? "bg-surface-2" : "bg-gradient-brand"}`}>
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4 text-primary-foreground" />}
      </div>
      <div className={`max-w-[85%] rounded-lg border border-border px-4 py-3 text-sm ${isUser ? "bg-surface-2" : "bg-surface"} ${pending ? "opacity-70" : ""}`}>
        <div className="mb-1 text-xs font-medium text-muted-foreground">{isUser ? "You" : "DevPilot"}</div>
        <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-background prose-pre:border prose-pre:border-border">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
