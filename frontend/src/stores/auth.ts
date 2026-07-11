import { create } from "zustand";
import type { AuthTokens, User } from "@/lib/types";

/**
 * Auth store — tokens are held in-memory ONLY.
 *
 * Security rationale:
 * - The backend now sets HttpOnly, SameSite=Strict cookies for accessToken and refreshToken.
 * - Persisting JWTs to localStorage exposes them to XSS attacks.
 * - In-memory tokens serve as a fallback for Authorization header (non-browser clients).
 * - On page reload the tokens are fetched automatically via the HttpOnly cookie on the
 *   first authenticated API call (401 → refresh cookie → new access token in response).
 */
interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  setAuth: (user: User, tokens: AuthTokens) => void;
  setUser: (user: User | null) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  tokens: null,
  setAuth: (user, tokens) => set({ user, tokens }),
  setUser: (user) => set({ user }),
  setTokens: (tokens) => set({ tokens }),
  clear: () => set({ user: null, tokens: null }),
}));

// Non-hook helpers usable from axios interceptors.
export function getAccessToken(): string | null {
  try {
    return useAuthStore.getState().tokens?.accessToken ?? null;
  } catch {
    return null;
  }
}
export function getRefreshToken(): string | null {
  try {
    return useAuthStore.getState().tokens?.refreshToken ?? null;
  } catch {
    return null;
  }
}
export function setAuthTokens(tokens: AuthTokens) {
  useAuthStore.getState().setTokens(tokens);
}
export function clearAuth() {
  useAuthStore.getState().clear();
}
