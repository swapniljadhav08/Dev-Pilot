import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Copy, FileText, RefreshCw, Code, ShieldAlert, Sparkles, 
  Binary, Database, Link, Milestone
} from "lucide-react";
import { aiApi } from "@/lib/api/ai";

const GENERATORS = [
  { id: "docs", label: "Documentation", desc: "Markdown docs", icon: FileText },
  { id: "explain", label: "Explain Code", desc: "Walkthrough logic", icon: Code },
  { id: "review", label: "Code Review", desc: "Identify vulnerabilities", icon: ShieldAlert },
  { id: "bugfix", label: "Bug Fixer", desc: "Suggest drop-in repairs", icon: Sparkles },
  { id: "uml", label: "Mermaid UML", desc: "Mermaid UML charts", icon: Milestone },
  { id: "regex", label: "Safe Regex", desc: "ReDoS-safe matching patterns", icon: Binary },
  { id: "sql", label: "SQL Queries", desc: "Optimized DB queries", icon: Database },
  { id: "api", label: "REST Endpoints", desc: "Spring/Express templates", icon: Link },
];

export function DocGenerator() {
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [generatorType, setGeneratorType] = useState("docs");
  const [isPending, setIsPending] = useState(false);

  async function generate() {
    if (!prompt.trim()) return;
    setIsPending(true);
    try {
      const res = await aiApi.chat({
        messages: [{ role: "user", content: prompt }],
        type: generatorType,
      });
      setOutput(res.message.content);
      toast.success("Generation completed!");
    } catch {
      toast.error("Generation failed");
    } finally {
      setIsPending(false);
    }
  }

  function copy() {
    void navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left pane: Generator selection */}
      <div className="surface-panel p-4 flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Select AI Tool</div>
        {GENERATORS.map((gen) => {
          const Icon = gen.icon;
          return (
            <button
              key={gen.id}
              onClick={() => setGeneratorType(gen.id)}
              className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${
                generatorType === gen.id
                  ? "bg-violet/10 border-violet/50 shadow-glow"
                  : "bg-surface hover:bg-surface-2 border-border/50"
              }`}
            >
              <div className={`p-1.5 rounded-md ${generatorType === gen.id ? "bg-violet/20 text-violet" : "bg-muted text-muted-foreground"}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">{gen.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{gen.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Middle pane: Input Prompt */}
      <div className="surface-panel p-4 flex flex-col justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-violet animate-pulse" /> Ask DevPilot Workspace
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={10}
            placeholder="Paste code or describe what to generate..."
            className="bg-surface-2 resize-none"
          />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outline" onClick={generate} className="gap-2" disabled={isPending}>
            <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} /> Regenerate
          </Button>
          <Button onClick={generate} disabled={isPending || !prompt.trim()}
            className="bg-gradient-brand text-primary-foreground hover:opacity-95 shadow-glow">
            {isPending ? "Generating…" : "Generate"}
          </Button>
        </div>
      </div>

      {/* Right pane: Output display */}
      <div className="surface-panel p-4 flex flex-col">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold">Output</div>
          {output && (
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={copy}>
              <Copy className="h-3.5 w-3.5" /> Copy
            </Button>
          )}
        </div>
        <div className="flex-1 min-h-[300px] max-h-[450px] overflow-y-auto rounded-md border border-border bg-surface-2 p-4 text-sm scrollbar-thin">
          {output ? (
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{output}</ReactMarkdown>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-muted-foreground">
              Generated response will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
