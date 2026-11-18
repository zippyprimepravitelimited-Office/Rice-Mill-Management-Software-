import { AuthResponse, DashboardMetrics, ModuleItem, User, Company } from '../types';

const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('ricemill_auth_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('ricemill_auth_token', token);
}

export function removeAuthToken(): void {
  localStorage.removeItem('ricemill_auth_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMsg = errorData.error || errorMsg;
    } catch {
      errorMsg = `Server error (${response.status}): ${response.statusText}`;
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  login: (credentials: { username: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),

  getCurrentUser: () =>
    request<{ user: User; company: Company }>('/auth/me'),

  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // Onboarding
  onboardCompany: (payload: any) =>
    request<AuthResponse>('/companies/onboard', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Dashboard
  getMetrics: () =>
    request<{ metrics: DashboardMetrics; meta: any }>('/dashboard/metrics'),

  getCharts: () =>
    request<{ inventoryBreakdown: any[]; godowns: any[]; recentBatches: any[] }>('/dashboard/charts'),

  getRecentActivity: () =>
    request<{ recentPurchases: any[]; recentSales: any[]; recentMilling: any[] }>('/dashboard/recent-activity'),

  // Modules
  getModules: () =>
    request<{ modules: ModuleItem[]; company: string; role: string }>('/modules')
};
