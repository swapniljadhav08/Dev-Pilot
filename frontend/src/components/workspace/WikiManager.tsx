import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { useProjects } from "@/hooks/queries/useProjects";
import { 
  useWikiPages, useCreateWikiPage, useUpdateWikiPage, 
  useDeleteWikiPage, useWikiVersions 
} from "@/hooks/queries/useWiki";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, FolderPlus, Edit, Eye, Save, Trash2, History, 
  ChevronRight, ChevronDown, Plus, Search, Calendar, User
} from "lucide-react";

export function WikiManager() {
  const { data: projects = [] } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // Wiki Pages data
  const { data: pages = [], isLoading } = useWikiPages(selectedProjectId);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Version History states
  const [showHistory, setShowHistory] = useState(false);
  const { data: versions = [] } = useWikiVersions(selectedPageId || "");

  // Mutations
  const createMutation = useCreateWikiPage(selectedProjectId);
  const updateMutation = useUpdateWikiPage(selectedProjectId);
  const deleteMutation = useDeleteWikiPage(selectedProjectId);

  // Automatically select first project if none selected
  if (!selectedProjectId && projects.length > 0) {
    setSelectedProjectId(projects[0].id);
  }

  const selectedPage = pages.find((p) => p.id === selectedPageId);

  function handleSelectPage(pageId: string) {
    const page = pages.find((p) => p.id === pageId);
    if (page) {
      setSelectedPageId(pageId);
      setEditTitle(page.title);
      setEditContent(page.content);
      setIsEditing(false);
      setShowHistory(false);
    }
  }

  async function handleCreatePage(parentId: string | null = null) {
    try {
      const page = await createMutation.mutateAsync({
        title: "New Documentation Page",
        content: "# New Page\nWrite markdown here...",
        parentId,
      });
      toast.success("Wiki Page created!");
      handleSelectPage(page.id);
      setIsEditing(true);
    } catch {
      toast.error("Failed to create page");
    }
  }

  async function handleSave() {
    if (!selectedPageId) return;
    try {
      await updateMutation.mutateAsync({
        pageId: selectedPageId,
        title: editTitle,
        content: editContent,
        parentId: selectedPage?.parentId || null,
      });
      toast.success("Page updated successfully!");
      setIsEditing(false);
    } catch {
      toast.error("Save failed");
    }
  }

  async function handleDelete() {
    if (!selectedPageId) return;
    if (!confirm("Are you sure you want to delete this wiki page?")) return;
    try {
      await deleteMutation.mutateAsync(selectedPageId);
      toast.success("Page deleted");
      setSelectedPageId(null);
    } catch {
      toast.error("Delete failed");
    }
  }

  function handleRevertVersion(versionContent: string) {
    setEditContent(versionContent);
    if (!isEditing) {
      setIsEditing(true);
    }
    toast.info("Previewing selected version revision in the editor. Click Save to commit.");
  }

  // Hierarchy builder
  const rootPages = pages.filter((p) => !p.parentId && p.title.toLowerCase().includes(searchQuery.toLowerCase()));
  
  function getChildren(parentId: string) {
    return pages.filter((p) => p.parentId === parentId);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-4 h-[calc(100vh-14rem)] overflow-hidden">
      {/* Sidebar: Projects & Tree Selector */}
      <div className="surface-panel p-4 flex flex-col h-full border border-border rounded-xl">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Select Project</label>
        <Select value={selectedProjectId} onValueChange={(val) => { setSelectedProjectId(val); setSelectedPageId(null); }}>
          <SelectTrigger className="w-full bg-surface-2 border-border mb-4">
            <SelectValue placeholder="Choose project..." />
          </SelectTrigger>
          <SelectContent>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative mb-3">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wiki titles..."
            className="pl-8 h-8 text-xs bg-surface-2 border-border"
          />
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-muted-foreground uppercase">Wiki Hierarchy</span>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-violet hover:bg-violet/10" onClick={() => handleCreatePage(null)} title="Add Root Page">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Hierarchical Tree Render */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {isLoading ? (
            <div className="text-xs text-muted-foreground p-2">Loading wiki pages...</div>
          ) : rootPages.length === 0 ? (
            <div className="text-xs text-muted-foreground p-2 text-center">No pages found</div>
          ) : (
            rootPages.map((page) => (
              <div key={page.id} className="space-y-1">
                <div
                  onClick={() => handleSelectPage(page.id)}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer group ${
                    selectedPageId === page.id ? "bg-violet/10 text-violet border-l-2 border-violet" : "hover:bg-surface text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <FileText className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{page.title}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 opacity-0 group-hover:opacity-100 hover:bg-violet/20 text-violet"
                    onClick={(e) => { e.stopPropagation(); handleCreatePage(page.id); }}
                    title="Add nested child"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                {/* Render children nested */}
                <div className="pl-4 border-l border-border/60 ml-3 space-y-1">
                  {getChildren(page.id).map((child) => (
                    <div
                      key={child.id}
                      onClick={() => handleSelectPage(child.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                        selectedPageId === child.id ? "bg-violet/10 text-violet border-l border-violet" : "hover:bg-surface text-muted-foreground"
                      }`}
                    >
                      <FileText className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{child.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Content Pane */}
      <div className={`surface-panel flex flex-col h-full border border-border rounded-xl ${showHistory ? "lg:col-span-2" : "lg:col-span-3"}`}>
        {!selectedPageId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <FileText className="h-12 w-12 text-border mb-3" />
            <div className="text-sm font-semibold">Select a Documentation Page</div>
            <div className="text-xs text-muted-foreground mt-1">Or click the '+' button to spawn a new workspace wiki root node.</div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-surface-2/10">
              <div className="flex items-center gap-4">
                {isEditing ? (
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="h-8 text-sm font-semibold bg-surface w-64 border-border"
                  />
                ) : (
                  <h3 className="text-sm font-semibold">{selectedPage?.title}</h3>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 gap-1" onClick={() => setIsEditing(!isEditing)}>
                  {isEditing ? <Eye className="h-3.5 w-3.5" /> : <Edit className="h-3.5 w-3.5" />}
                  {isEditing ? "View Preview" : "Edit Page"}
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1" onClick={() => setShowHistory(!showHistory)}>
                  <History className="h-3.5 w-3.5" /> Versions
                </Button>
                {isEditing && (
                  <Button onClick={handleSave} size="sm" className="h-8 gap-1 bg-gradient-brand text-primary-foreground shadow-glow">
                    <Save className="h-3.5 w-3.5" /> Save
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Display Body */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
              {isEditing ? (
                <div className="grid gap-4 lg:grid-cols-2 h-full">
                  <div className="flex flex-col h-full">
                    <label className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Markdown Source</label>
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="flex-1 font-mono text-xs bg-surface border-border resize-none p-4 min-h-[300px]"
                    />
                  </div>
                  <div className="flex flex-col h-full">
                    <label className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Live Render Preview</label>
                    <div className="flex-1 overflow-y-auto border border-border rounded-md bg-surface-2 p-4 prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown>{editContent}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{selectedPage?.content}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* History Sidebar */}
      {showHistory && selectedPageId && (
        <div className="surface-panel p-4 flex flex-col h-full border border-border rounded-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <History className="h-4 w-4 text-violet" /> Revision History
          </span>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {versions.map((ver) => (
              <div key={ver.id} className="p-2.5 rounded-lg border border-border bg-surface-2/30 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between font-semibold">
                  <span>Version #{ver.versionNumber}</span>
                  <Button variant="ghost" size="sm" className="h-5 px-1.5 text-violet hover:bg-violet/10 text-[10px]" onClick={() => handleRevertVersion(ver.content)}>
                    Revert
                  </Button>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span className="truncate">{ver.authorEmail}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(ver.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
