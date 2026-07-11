import { apiClient, unwrap } from "./client";
import type { AuthResponse, User } from "@/lib/types";

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload { name: string; email: string; password: string; }

function normalizeAuth(raw: unknown): AuthResponse {
  const r = (raw ?? {}) as Record<string, unknown>;
  const user = (r.user ?? r) as Record<string, unknown>;
  const tokens = (r.tokens ?? r) as Record<string, unknown>;
  return {
    user: {
      id: String(user.id ?? user.userId ?? ""),
      email: String(user.email ?? ""),
      name: (user.name as string) ?? (user.fullName as string) ?? undefined,
      avatarUrl: (user.avatarUrl as string) ?? (user.avatar as string) ?? undefined,
      role: (user.role as string) ?? undefined,
    },
    tokens: {
      accessToken: String(tokens.accessToken ?? tokens.token ?? tokens.access_token ?? ""),
      refreshToken: (tokens.refreshToken as string) ?? (tokens.refresh_token as string) ?? undefined,
      expiresIn: (tokens.expiresIn as number) ?? undefined,
    },
  };
}

function normalizeUser(raw: unknown): User {
  const user = (raw ?? {}) as Record<string, unknown>;
  return {
    id: String(user.id ?? user.userId ?? ""),
    email: String(user.email ?? ""),
    name: (user.name as string) ?? (user.fullName as string) ?? undefined,
    avatarUrl: (user.avatarUrl as string) ?? (user.avatar as string) ?? undefined,
    role: (user.role as string) ?? undefined,
    bio: (user.bio as string) ?? undefined,
    timezone: (user.timezone as string) ?? undefined,
    theme: (user.theme as string) ?? undefined,
    notificationPreferences: (user.notificationPreferences as string) ?? undefined,
  };
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiClient.post("/auth/login", payload);
    return normalizeAuth(unwrap(res.data));
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await apiClient.post("/auth/register", { email: payload.email, password: payload.password, fullName: payload.name });
    return normalizeAuth(unwrap(res.data));
  },
  async refresh(): Promise<AuthResponse> {
    const res = await apiClient.post("/auth/refresh", {});
    return normalizeAuth(unwrap(res.data));
  },
  async me(): Promise<User> {
    const res = await apiClient.get("/auth/me");
    return normalizeUser(unwrap(res.data));
  },
  async updateProfile(payload: { fullName?: string; bio?: string; avatarUrl?: string; timezone?: string }): Promise<{ status: string }> {
    const res = await apiClient.put("/auth/profile", payload);
    return unwrap<{ status: string }>(res.data);
  },
  async updatePassword(payload: { currentPassword: string; newPassword: string }): Promise<{ status: string }> {
    const res = await apiClient.put("/auth/password", payload);
    return unwrap<{ status: string }>(res.data);
  },
  async updatePreferences(payload: { theme?: string; notificationPreferences?: string }): Promise<{ status: string }> {
    const res = await apiClient.put("/auth/preferences", payload);
    return unwrap<{ status: string }>(res.data);
  },
  async logout(): Promise<void> {
    // Calls the server-side logout endpoint that clears the HttpOnly cookies.
    await apiClient.post("/auth/logout").catch(() => {/* best-effort */});
  },
};
