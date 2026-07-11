import { useState } from "react";
import Editor from "@monaco-editor/react";
import { toast } from "sonner";
import { useWorkspaceFiles, useWriteFile, workspaceKeys } from "@/hooks/queries/useWorkspace";
import { useQuery } from "@tanstack/react-query";
import { workspaceApi } from "@/lib/api/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  File, Folder, Save, Search, GitBranch, Terminal, 
  Settings, Play, Columns, RefreshCw, X, FileCode
} from "lucide-react";

export function BrowserIDE() {
  const [selectedWorkspacePath, setSelectedWorkspacePath] = useState("");
  const { data: files = [], refetch, isLoading } = useWorkspaceFiles(selectedWorkspacePath);

  // Tabs and editor states
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [isSplit, setIsSplit] = useState(false);
  const [activeLeftTab, setActiveLeftTab] = useState<string | null>(null);

  const saveMutation = useWriteFile(selectedWorkspacePath);

  // Read file query helper
  const { data: fileData, isLoading: loadingFile } = useQuery({
    queryKey: workspaceKeys.file(activeTab || "", selectedWorkspacePath),
    queryFn: () => workspaceApi.readFile(activeTab || "", selectedWorkspacePath),
    enabled: Boolean(activeTab) && !editorContent[activeTab || ""],
  });

  // Automatically buffer editor content once loaded
  if (activeTab && fileData && fileData.content !== undefined && editorContent[activeTab] === undefined) {
    setEditorContent((prev) => ({ ...prev, [activeTab]: fileData.content }));
  }

  function handleFileSelect(path: string) {
    if (!openTabs.includes(path)) {
      setOpenTabs((prev) => [...prev, path]);
    }
    setActiveTab(path);
    if (isSplit && !activeLeftTab) {
      setActiveLeftTab(path);
    }
  }

  function closeTab(path: string, e: React.MouseEvent) {
    e.stopPropagation();
    const nextTabs = openTabs.filter((t) => t !== path);
    setOpenTabs(nextTabs);
    if (activeTab === path) {
      setActiveTab(nextTabs[nextTabs.length - 1] || null);
    }
    if (activeLeftTab === path) {
      setActiveLeftTab(nextTabs[0] || null);
    }
  }

  async function handleSave() {
    if (!activeTab || editorContent[activeTab] === undefined) return;
    try {
      await saveMutation.mutateAsync({ path: activeTab, content: editorContent[activeTab] });
      toast.success("File saved successfully");
    } catch {
      toast.error("Failed to save file. Insufficient permissions.");
    }
  }

  function getLanguage(fileName: string) {
    if (fileName.endsWith(".ts") || fileName.endsWith(".tsx")) return "typescript";
    if (fileName.endsWith(".js") || fileName.endsWith(".jsx")) return "javascript";
    if (fileName.endsWith(".java")) return "java";
    if (fileName.endsWith(".json")) return "json";
    if (fileName.endsWith(".html")) return "html";
    if (fileName.endsWith(".css")) return "css";
    if (fileName.endsWith(".md")) return "markdown";
    if (fileName.endsWith(".xml") || fileName.endsWith(".yml") || fileName.endsWith(".yaml")) return "yaml";
    return "plaintext";
  }

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.path.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="surface-panel flex h-[calc(100vh-14rem)] overflow-hidden rounded-xl border border-border bg-background">
      {/* IDE Left Sidebar - Explorer & Search */}
      <div className="w-64 border-r border-border bg-surface-2/20 flex flex-col h-full">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Explorer</span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => void refetch()}>
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>
        
        {/* Search filter */}
        <div className="p-2 border-b border-border">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="pl-8 h-8 text-xs bg-surface border-border/80"
            />
          </div>
        </div>

        {/* Directory Path Selector */}
        <div className="p-2 border-b border-border">
          <Label className="text-[10px] text-muted-foreground uppercase pl-1">Workspace Root Override</Label>
          <Input
            value={selectedWorkspacePath}
            onChange={(e) => setSelectedWorkspacePath(e.target.value)}
            placeholder="Default root"
            className="h-7 text-xs bg-surface mt-1"
          />
        </div>

        {/* Tree List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            <div className="text-xs text-muted-foreground p-2">Scanning workspace...</div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-xs text-muted-foreground p-2">Empty workspace</div>
          ) : (
            filteredFiles.map((node) => (
              <div
                key={node.path}
                onClick={() => !node.isDirectory && handleFileSelect(node.path)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                  node.isDirectory ? "text-muted-foreground cursor-default hover:bg-transparent" : "hover:bg-surface text-foreground"
                } ${activeTab === node.path ? "bg-violet/10 border-l-2 border-violet font-medium text-violet" : ""}`}
              >
                {node.isDirectory ? (
                  <Folder className="h-3.5 w-3.5 text-yellow-600 fill-yellow-600/10" />
                ) : (
                  <FileCode className="h-3.5 w-3.5 text-violet/70" />
                )}
                <span className="truncate">{node.path}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* IDE Main Editor View */}
      <div className="flex-1 flex flex-col h-full bg-surface-2/5">
        {/* Editor Tabs bar */}
        <div className="h-10 border-b border-border bg-surface-2/10 flex items-center justify-between px-2 overflow-x-auto">
          <div className="flex items-center gap-1">
            {openTabs.map((tab) => (
              <div
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-md text-xs border-r border-border transition-colors cursor-pointer ${
                  activeTab === tab ? "bg-background text-foreground font-semibold border-t-2 border-t-violet" : "text-muted-foreground hover:bg-surface/50"
                }`}
              >
                <span>{tab.split("/").pop()}</span>
                <X 
                  className="h-3 w-3 text-muted-foreground hover:text-destructive rounded-full hover:bg-muted p-0.5" 
                  onClick={(e) => closeTab(tab, e)}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className={`h-7 w-7 ${isSplit ? "text-violet bg-violet/10" : "text-muted-foreground"}`}
              onClick={() => setIsSplit(!isSplit)}
              title="Toggle Split Editor"
            >
              <Columns className="h-4 w-4" />
            </Button>
            {activeTab && (
              <Button 
                onClick={handleSave} 
                disabled={saveMutation.isPending}
                size="sm" 
                className="h-7 gap-1 bg-gradient-brand text-primary-foreground text-xs shadow-glow"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </Button>
            )}
          </div>
        </div>

        {/* Workspace Code Panels */}
        <div className="flex-1 flex overflow-hidden">
          {!activeTab ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
              <FileCode className="h-12 w-12 text-border mb-3" />
              <div className="text-sm font-semibold">No File Selected</div>
              <div className="text-xs text-muted-foreground mt-1">Select a file from the explorer to begin editing.</div>
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden">
              {/* Left Pane (Standard/Split Left) */}
              <div className="flex-1 h-full relative">
                {loadingFile && <div className="absolute inset-0 bg-background/50 flex items-center justify-center text-xs text-muted-foreground z-10">Loading file...</div>}
                <Editor
                  theme="vs-dark"
                  language={getLanguage(activeTab)}
                  value={editorContent[activeTab] || ""}
                  onChange={(val) => setEditorContent((prev) => ({ ...prev, [activeTab]: val || "" }))}
                  options={{
                    fontSize: 12,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                  }}
                />
              </div>

              {/* Split Editor Right Pane */}
              {isSplit && activeLeftTab && (
                <div className="flex-1 h-full border-l border-border relative">
                  <Editor
                    theme="vs-dark"
                    language={getLanguage(activeLeftTab)}
                    value={editorContent[activeLeftTab] || ""}
                    onChange={(val) => setEditorContent((prev) => ({ ...prev, [activeLeftTab]: val || "" }))}
                    options={{
                      fontSize: 12,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
