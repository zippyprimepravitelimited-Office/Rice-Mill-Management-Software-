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
    request<{ modules: ModuleItem[]; company: string; role: string }>('/modules'),

  // Masters
  getVarieties: () =>
    request<{ varieties: any[] }>('/masters/varieties'),

  createVariety: (payload: any) =>
    request<{ message: string; variety: any }>('/masters/varieties', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getGodowns: () =>
    request<{ godowns: any[] }>('/masters/godowns'),

  createGodown: (payload: any) =>
    request<{ message: string; godown: any }>('/masters/godowns', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Farmers & Suppliers
  getFarmers: (params?: { search?: string; party_type?: string }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.party_type) q.append('party_type', params.party_type);
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<{ farmers: any[]; summary: any }>(`/farmers-suppliers${qs}`);
  },

  createFarmer: (payload: any) =>
    request<{ message: string; farmer: any }>('/farmers-suppliers', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getFarmer: (id: number) =>
    request<{ farmer: any; purchases: any[] }>(`/farmers-suppliers/${id}`),

  updateFarmer: (id: number, payload: any) =>
    request<{ message: string; farmer: any }>(`/farmers-suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  // Customers
  getCustomers: (params?: { search?: string; customer_type?: string }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.customer_type) q.append('customer_type', params.customer_type);
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<{ customers: any[]; summary: any }>(`/customers${qs}`);
  },

  createCustomer: (payload: any) =>
    request<{ message: string; customer: any }>('/customers', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getCustomer: (id: number) =>
    request<{ customer: any; sales: any[]; customJobs: any[] }>(`/customers/${id}`),

  updateCustomer: (id: number, payload: any) =>
    request<{ message: string; customer: any }>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  // Weighbridge
  getWeighbridgeTickets: (params?: { search?: string; status?: string; direction?: string }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.status) q.append('status', params.status);
    if (params?.direction) q.append('direction', params.direction);
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<{ tickets: any[]; summary: any }>(`/weighbridge${qs}`);
  },

  createFirstWeight: (payload: any) =>
    request<{ message: string; ticket: any }>('/weighbridge/first-weight', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  completeSecondWeight: (id: number, payload: { weight_kg: number; remarks?: string }) =>
    request<{ message: string; ticket: any }>(`/weighbridge/${id}/second-weight`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  getWeighbridgeTicket: (id: number) =>
    request<{ ticket: any }>(`/weighbridge/${id}`),

  // Paddy Purchase
  getPurchases: (params?: { search?: string; payment_status?: string; supplier_id?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.payment_status) q.append('payment_status', params.payment_status);
    if (params?.supplier_id) q.append('supplier_id', String(params.supplier_id));
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<{ purchases: any[]; summary: any }>(`/paddy-purchase${qs}`);
  },

  createPurchase: (payload: any) =>
    request<{ message: string; purchase: any; lotNumber: string }>('/paddy-purchase', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getPurchase: (id: number) =>
    request<{ purchase: any }>(`/paddy-purchase/${id}`)
};
