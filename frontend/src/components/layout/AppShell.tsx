import { useEffect, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useCurrentUser } from "@/hooks/queries/useAuth";
import { useAuthStore } from "@/stores/auth";
import { useAppRouter } from "@/lib/navigation";
import { ROUTES } from "@/lib/constants";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useAppRouter();
  const tokens = useAuthStore((s) => s.tokens);
  const user = useAuthStore((s) => s.user);
  const currentUser = useCurrentUser(Boolean(tokens?.accessToken));

  useEffect(() => {
    if (!tokens?.accessToken) {
      router.replace(ROUTES.auth);
      return;
    }
    if (!user && !currentUser.isLoading) {
      router.replace(ROUTES.auth);
    }
  }, [currentUser.isLoading, router, tokens?.accessToken, user]);

  if (!tokens?.accessToken) return null;
  if (!user && currentUser.isLoading) return null;
  if (!user) return null;

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground dark">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-6 py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
