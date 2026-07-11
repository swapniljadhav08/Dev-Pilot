import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { useState, type ReactNode } from "react";

/**
 * Framework-agnostic top-level providers.
 * In Next.js, wrap this around `{children}` in `app/layout.tsx`.
 */
export function AppProviders({ children, client }: { children: ReactNode; client?: QueryClient }) {
  const [qc] = useState(() => client ?? new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
  }));
  return (
    <QueryClientProvider client={qc}>
      <div className="dark">{children}</div>
      <Toaster />
    </QueryClientProvider>
  );
}
