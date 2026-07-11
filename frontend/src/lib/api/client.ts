import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { getAccessToken, setAuthTokens, clearAuth } from "@/stores/auth";

// Read from either Vite or Next-style env. Framework-agnostic.
function readEnv(name: string): string | undefined {
  const viteEnv =
    typeof import.meta !== "undefined" && (import.meta as unknown as { env?: Record<string, string> }).env;
  if (viteEnv && viteEnv[name]) return viteEnv[name];
  if (typeof process !== "undefined" && process.env && process.env[name]) return process.env[name];
  return undefined;
}

export const API_BASE_URL =
  readEnv("VITE_API_BASE_URL") ||
  readEnv("NEXT_PUBLIC_API_BASE_URL") ||
  "/api";

/**
 * Global Axios instance.
 *
 * withCredentials=true ensures HttpOnly cookies (accessToken, refreshToken) are sent on every
 * request and Set-Cookie headers from the backend are accepted.
 * The Authorization header is set from the in-memory store as a fallback for environments
 * that cannot rely on cookies (e.g., native mobile clients, server-side fetch).
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
  withCredentials: true,  // Send HttpOnly cookies on every request
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

async function tryRefresh(): Promise<string | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      // Send request without Authorization header — relies on the refreshToken HttpOnly cookie.
      const res = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const data = res.data as { accessToken?: string; refreshToken?: string };
      if (data?.accessToken) {
        setAuthTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? "",
        });
        return data.accessToken;
      }
      return null;
    } catch {
      clearAuth();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const newToken = await tryRefresh();
      if (newToken) {
        original.headers = { ...(original.headers ?? {}), Authorization: `Bearer ${newToken}` };
        return apiClient.request(original);
      }
    }
    return Promise.reject(error);
  },
);

export function unwrap<T>(data: unknown): T {
  // Backend may wrap in { data: ... } or return raw. Handle both.
  if (data && typeof data === "object" && "data" in (data as Record<string, unknown>)) {
    const inner = (data as { data: unknown }).data;
    if (inner !== undefined) return inner as T;
  }
  return data as T;
}
