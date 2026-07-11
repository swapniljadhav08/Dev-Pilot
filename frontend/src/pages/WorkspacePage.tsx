import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ChatInterface } from "@/components/workspace/ChatInterface";
import { DocGenerator } from "@/components/workspace/DocGenerator";
import { BrowserIDE } from "@/components/workspace/BrowserIDE";
import { WikiManager } from "@/components/workspace/WikiManager";
import { CollaborationPanel } from "@/components/workspace/CollaborationPanel";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Code, Sparkles, FileText, BookOpen, MessageSquare } from "lucide-react";

export function WorkspacePage() {
  return (
    <AppShell>
      <PageHeader eyebrow="AI Workspace" title="Assistant & Workspace Tools" description="Develop, read/write files, and maintain your wiki documentation." />
      <div className="mt-6">
        <Tabs defaultValue="ide">
          <TabsList className="bg-surface">
            <TabsTrigger value="ide" className="gap-1.5"><Code className="h-3.5 w-3.5" /> Browser IDE</TabsTrigger>
            <TabsTrigger value="chat" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Chat</TabsTrigger>
            <TabsTrigger value="docs" className="gap-1.5"><FileText className="h-3.5 w-3.5" /> AI Templates</TabsTrigger>
            <TabsTrigger value="wiki" className="gap-1.5"><BookOpen className="h-3.5 w-3.5" /> Project Wiki</TabsTrigger>
            <TabsTrigger value="chat-team" className="gap-1.5"><MessageSquare className="h-3.5 w-3.5" /> Team Chat</TabsTrigger>
          </TabsList>
          <TabsContent value="ide" className="mt-6"><BrowserIDE /></TabsContent>
          <TabsContent value="chat" className="mt-6"><ChatInterface /></TabsContent>
          <TabsContent value="docs" className="mt-6"><DocGenerator /></TabsContent>
          <TabsContent value="wiki" className="mt-6"><WikiManager /></TabsContent>
          <TabsContent value="chat-team" className="mt-6"><CollaborationPanel /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
