const DEFAULT_API_BASE_URL = 'http://localhost:8080';

export interface AuthResponse {
  id: string;
  email: string;
  fullName: string;
  accessToken: string;
  refreshToken: string;
}

export interface CurrentUserResponse {
  id: string;
  email: string;
  fullName: string;
}

export interface HealthResponse {
  status: string;
  service: string;
}

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isRefreshing = false;
  private refreshPromise: Promise<void> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.accessToken = window.localStorage.getItem('devpilot.accessToken');
      this.refreshToken = window.localStorage.getItem('devpilot.refreshToken');
    }
  }

  public setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;

    if (typeof window !== 'undefined') {
      window.localStorage.setItem('devpilot.accessToken', accessToken);
      window.localStorage.setItem('devpilot.refreshToken', refreshToken);
    }
  }

  public clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('devpilot.accessToken');
      window.localStorage.removeItem('devpilot.refreshToken');
    }
  }

  public getAccessToken() {
    return this.accessToken;
  }

  public async get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'GET' });
  }

  public async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const headers = new Headers(init.headers);
    if (this.accessToken) {
      headers.set('Authorization', `Bearer ${this.accessToken}`);
    }

    const response = await fetch(this.buildUrl(path), {
      ...init,
      headers,
    });

    if (response.status === 401 && !path.includes('/api/auth/')) {
      const refreshed = await this.tryRefreshToken();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${this.accessToken}`);
        const retryResponse = await fetch(this.buildUrl(path), {
          ...init,
          headers,
        });
        return this.parseResponse<T>(retryResponse);
      }
    }

    return this.parseResponse<T>(response);
  }

  private async tryRefreshToken(): Promise<boolean> {
    if (!this.refreshToken) {
      return false;
    }

    if (this.isRefreshing && this.refreshPromise) {
      await this.refreshPromise;
      return Boolean(this.accessToken);
    }

    this.isRefreshing = true;
    this.refreshPromise = this.post<AuthResponse>('/api/auth/refresh', { refreshToken: this.refreshToken })
      .then((result) => {
        this.setTokens(result.accessToken, result.refreshToken);
      })
      .catch(() => {
        this.clearTokens();
      })
      .finally(() => {
        this.isRefreshing = false;
        this.refreshPromise = null;
      });

    await this.refreshPromise;
    return Boolean(this.accessToken);
  }

  private async parseResponse<T>(response: Response): Promise<T> {
    const text = await response.text();
    if (!text) {
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      return {} as T;
    }

    const data = JSON.parse(text) as T;
    if (!response.ok) {
      throw new Error((data as { message?: string }).message ?? `Request failed with status ${response.status}`);
    }
    return data;
  }

  private buildUrl(path: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL;
    return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }
}

export const api = new ApiClient();

export async function registerUser(payload: { email: string; password: string; fullName: string }) {
  return api.post<AuthResponse>('/api/auth/register', payload);
}

export async function loginUser(payload: { email: string; password: string }) {
  return api.post<AuthResponse>('/api/auth/login', payload);
}

export async function refreshSession() {
  return api.post<AuthResponse>('/api/auth/refresh', { refreshToken: window.localStorage.getItem('devpilot.refreshToken') });
}

export async function fetchCurrentUser() {
  return api.get<CurrentUserResponse>('/api/auth/me');
}

export async function fetchHealth() {
  return api.get<HealthResponse>('/api/health');
}
