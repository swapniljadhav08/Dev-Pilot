import { useState, useEffect, useCallback } from "react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { useSearch } from "@/hooks/queries/useSearch";
import { useAppRouter } from "@/lib/navigation";
import { FileText, ListChecks, GitBranch, Search, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearchDialog({ open, onOpenChange }: GlobalSearchDialogProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const router = useAppRouter();

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: results, isLoading } = useSearch(debouncedQuery);

  const handleSelect = useCallback(
    (type: string, id: string) => {
      onOpenChange(false);
      setQuery("");
      switch (type) {
        case "workitem":
          router.push("/work-items");
          break;
        case "doc":
          router.push("/workspace");
          break;
        case "repository":
          router.push("/repositories");
          break;
        default:
          router.push("/dashboard");
      }
    },
    [onOpenChange, router],
  );

  // Reset query when dialog closes
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const workItems = results?.workItems ?? [];
  const docs = results?.docs ?? [];
  const repos = results?.repositories ?? [];
  const hasResults = workItems.length > 0 || docs.length > 0 || repos.length > 0;

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search work items, documents, repositories…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {isLoading && debouncedQuery.length >= 2 && (
          <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Searching…
          </div>
        )}

        {!isLoading && debouncedQuery.length >= 2 && !hasResults && (
          <CommandEmpty>No results found for "{debouncedQuery}"</CommandEmpty>
        )}

        {debouncedQuery.length < 2 && (
          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
            <Search className="mx-auto mb-2 h-8 w-8 opacity-40" />
            <p>Type at least 2 characters to search</p>
            <p className="mt-1 text-xs">Search across work items, documents, and repositories</p>
          </div>
        )}

        {workItems.length > 0 && (
          <CommandGroup heading="Work Items">
            {workItems.map((item) => (
              <CommandItem
                key={item.id}
                value={`workitem-${item.id}-${item.title}`}
                onSelect={() => handleSelect("workitem", item.id)}
                className="cursor-pointer"
              >
                <ListChecks className="mr-2 h-4 w-4 text-violet" />
                <div className="flex flex-1 items-center gap-2">
                  <span className="flex-1 truncate">{item.title}</span>
                  {item.status && (
                    <Badge variant="outline" className="text-[10px]">
                      {item.status}
                    </Badge>
                  )}
                  {item.priority && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        item.priority === "urgent"
                          ? "border-red-500/50 text-red-400"
                          : item.priority === "high"
                            ? "border-orange-500/50 text-orange-400"
                            : ""
                      }`}
                    >
                      {item.priority}
                    </Badge>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {workItems.length > 0 && (docs.length > 0 || repos.length > 0) && <CommandSeparator />}

        {docs.length > 0 && (
          <CommandGroup heading="Documents">
            {docs.map((item) => (
              <CommandItem
                key={item.id}
                value={`doc-${item.id}-${item.title}`}
                onSelect={() => handleSelect("doc", item.id)}
                className="cursor-pointer"
              >
                <FileText className="mr-2 h-4 w-4 text-cyan-400" />
                <div className="flex flex-1 flex-col">
                  <span className="truncate">{item.title}</span>
                  {item.description && (
                    <span className="truncate text-xs text-muted-foreground">{item.description}</span>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {docs.length > 0 && repos.length > 0 && <CommandSeparator />}

        {repos.length > 0 && (
          <CommandGroup heading="Repositories">
            {repos.map((item) => (
              <CommandItem
                key={item.id}
                value={`repo-${item.id}-${item.title}`}
                onSelect={() => handleSelect("repository", item.id)}
                className="cursor-pointer"
              >
                <GitBranch className="mr-2 h-4 w-4 text-green-400" />
                <div className="flex flex-1 flex-col">
                  <span className="truncate">{item.title}</span>
                  {item.description && (
                    <span className="truncate text-xs text-muted-foreground">{item.description}</span>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
