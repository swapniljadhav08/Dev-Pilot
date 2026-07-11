import { Bell, History, Search, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AppLink, useAppRouter } from "@/lib/navigation";
import { useAuthStore } from "@/stores/auth";
import { useUnreadCount } from "@/hooks/queries/useNotifications";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/queries/useAuth";
import { useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api/client";
import { notifKeys } from "@/hooks/queries/useNotifications";
import { GlobalSearchDialog } from "@/components/search/GlobalSearchDialog";

export function Topbar() {
  const user = useAuthStore((s) => s.user);
  const { data: unread } = useUnreadCount();
  const logout = useLogout();
  const qc = useQueryClient();
  const router = useAppRouter();
  const initials = (user?.name || user?.email || "DP").slice(0, 2).toUpperCase();

  const [searchOpen, setSearchOpen] = useState(false);

  // Cmd/Ctrl + K keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!user) return;
    const base = apiClient.defaults.baseURL || "/api";
    const url = base.endsWith("/api") ? `${base}/notifications/stream` : `/api/notifications/stream`;
    const eventSource = new EventSource(url);

    eventSource.addEventListener("notification", (e) => {
      try {
        const notif = JSON.parse(e.data);
        toast.info(`${notif.title}: ${notif.message}`);
        qc.invalidateQueries({ queryKey: notifKeys.unread });
        qc.invalidateQueries({ queryKey: notifKeys.all });
      } catch (err) {}
    });

    return () => eventSource.close();
  }, [user, qc]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-md">
        <div
          className="relative w-full max-w-xl cursor-pointer"
          onClick={() => setSearchOpen(true)}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <div className="flex h-9 w-full items-center rounded-md border border-border/70 bg-surface pl-9 pr-12 text-sm text-muted-foreground/70">
            Search workspace, commands, files…
          </div>
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" className="hidden text-muted-foreground md:inline-flex">Docs</Button>
          <Button variant="ghost" size="sm" className="hidden text-muted-foreground md:inline-flex">API</Button>
          <Button variant="ghost" size="sm" className="hidden text-muted-foreground md:inline-flex">Support</Button>
          <AppLink href="/notifications" className="relative">
            <Button variant="ghost" size="icon">
              <Bell className="h-4 w-4" />
              {(unread ?? 0) > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-violet ring-2 ring-background" />
              )}
            </Button>
          </AppLink>
          <Button variant="ghost" size="icon"><History className="h-4 w-4" /></Button>
          <Button className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
            <Rocket className="h-4 w-4" /> Deploy
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarFallback className="bg-gradient-brand text-xs text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="text-sm font-medium">{user?.name ?? "Guest"}</div>
                <div className="text-xs text-muted-foreground">{user?.email ?? "not signed in"}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")}>Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/settings")}>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
