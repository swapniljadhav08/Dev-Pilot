/**
 * Framework-agnostic navigation abstraction.
 *
 * Every feature component imports from here — NEVER from @tanstack/react-router directly.
 * To migrate to Next.js App Router, swap the body of this file to re-export
 * Next's `Link` and a `useAppRouter()` backed by `next/navigation`'s `useRouter()` + `usePathname()`.
 */
import { Link as TSRLink, useRouter, useRouterState } from "@tanstack/react-router";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export interface AppLinkProps
  extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  href: string;
  prefetch?: boolean;
  children?: ReactNode;
}

export function AppLink({ href, prefetch, children, ...rest }: AppLinkProps) {
  // TanStack's Link is fine for internal routes; use anchor for absolute/external.
  const isExternal = /^https?:\/\//.test(href) || href.startsWith("mailto:");
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <TSRLink to={href} preload={prefetch ? "intent" : undefined} {...rest}>
      {children}
    </TSRLink>
  );
}

export interface AppRouter {
  push: (href: string) => void;
  replace: (href: string) => void;
  back: () => void;
  pathname: string;
}

export function useAppRouter(): AppRouter {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname as string });
  return {
    push: (href) => router.navigate({ to: href }),
    replace: (href) => router.navigate({ to: href, replace: true }),
    back: () => router.history.back(),
    pathname,
  };
}

export function usePathname(): string {
  return useRouterState({ select: (s) => s.location.pathname as string });
}
