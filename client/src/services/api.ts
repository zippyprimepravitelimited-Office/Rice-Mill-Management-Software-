import { AuthResponse, DashboardMetrics, ModuleItem, User, Company } from '../types';
import { mockStore } from './mockStore';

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

function tryMockFallback<T>(endpoint: string, options: RequestInit = {}): T {
  const method = (options.method || 'GET').toUpperCase();
  const [path, queryString] = endpoint.split('?');
  const searchParams = new URLSearchParams(queryString || '');

  let body: any = {};
  if (options.body) {
    try {
      body = typeof options.body === 'string' ? JSON.parse(options.body as string) : options.body;
    } catch {
      body = {};
    }
  }

  // Auth routes
  if (path === '/auth/login' && method === 'POST') {
    return mockStore.login(body) as unknown as T;
  }
  if (path === '/auth/me') {
    return mockStore.getCurrentUser() as unknown as T;
  }
  if (path === '/auth/logout') {
    return { message: 'Logged out successfully' } as unknown as T;
  }

  // Onboarding
  if (path === '/companies/onboard' && method === 'POST') {
    return mockStore.onboardCompany(body) as unknown as T;
  }

  // Dashboard
  if (path === '/dashboard/metrics') {
    return mockStore.getMetrics() as unknown as T;
  }
  if (path === '/dashboard/charts') {
    return mockStore.getCharts() as unknown as T;
  }
  if (path === '/dashboard/recent-activity') {
    return mockStore.getRecentActivity() as unknown as T;
  }

  // Modules
  if (path === '/modules') {
    return mockStore.getModules() as unknown as T;
  }

  // Masters
  if (path === '/masters/varieties') {
    if (method === 'POST') return mockStore.createVariety(body) as unknown as T;
    return mockStore.getVarieties() as unknown as T;
  }
  if (path === '/masters/godowns') {
    if (method === 'POST') return mockStore.createGodown(body) as unknown as T;
    return mockStore.getGodowns() as unknown as T;
  }

  // Farmers & Suppliers
  if (path === '/farmers-suppliers') {
    if (method === 'POST') return mockStore.createFarmer(body) as unknown as T;
    return mockStore.getFarmers({
      search: searchParams.get('search') || undefined,
      party_type: searchParams.get('party_type') || undefined
    }) as unknown as T;
  }
  if (path.startsWith('/farmers-suppliers/')) {
    const id = Number(path.split('/')[2]);
    if (method === 'PUT') return mockStore.updateFarmer(id, body) as unknown as T;
    return mockStore.getFarmer(id) as unknown as T;
  }

  // Customers
  if (path === '/customers') {
    if (method === 'POST') return mockStore.createCustomer(body) as unknown as T;
    return mockStore.getCustomers({
      search: searchParams.get('search') || undefined,
      customer_type: searchParams.get('customer_type') || undefined
    }) as unknown as T;
  }
  if (path.startsWith('/customers/')) {
    const id = Number(path.split('/')[2]);
    if (method === 'PUT') return mockStore.updateCustomer(id, body) as unknown as T;
    return mockStore.getCustomer(id) as unknown as T;
  }

  // Weighbridge
  if (path === '/weighbridge') {
    return mockStore.getWeighbridgeTickets({
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') || undefined,
      direction: searchParams.get('direction') || undefined
    }) as unknown as T;
  }
  if (path === '/weighbridge/first-weight' && method === 'POST') {
    return mockStore.createFirstWeight(body) as unknown as T;
  }
  if (path.startsWith('/weighbridge/') && path.endsWith('/second-weight') && method === 'PUT') {
    const id = Number(path.split('/')[2]);
    return mockStore.completeSecondWeight(id, body) as unknown as T;
  }
  if (path.startsWith('/weighbridge/')) {
    const id = Number(path.split('/')[2]);
    return mockStore.getWeighbridgeTicket(id) as unknown as T;
  }

  // Paddy Purchase
  if (path === '/paddy-purchase') {
    if (method === 'POST') return mockStore.createPurchase(body) as unknown as T;
    return mockStore.getPurchases({
      search: searchParams.get('search') || undefined,
      payment_status: searchParams.get('payment_status') || undefined,
      supplier_id: searchParams.get('supplier_id') ? Number(searchParams.get('supplier_id')) : undefined
    }) as unknown as T;
  }
  if (path.startsWith('/paddy-purchase/')) {
    const id = Number(path.split('/')[2]);
    return mockStore.getPurchase(id) as unknown as T;
  }

  throw new Error(`Endpoint not found: ${endpoint}`);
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

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';

    // If live backend responded with JSON successfully:
    if (response.ok && contentType.includes('application/json')) {
      return await response.json();
    }

    // If server returned 404 (e.g. static CDN on Hostinger) or non-JSON HTML page:
    if (response.status === 404 || (!contentType.includes('application/json') && response.status >= 400)) {
      console.info(`[Static/Offline Mode] Using enterprise mockStore for ${endpoint}`);
      return tryMockFallback<T>(endpoint, options);
    }

    // Otherwise, real API error returned by active backend
    let errorMsg = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMsg = errorData.error || errorMsg;
    } catch {
      errorMsg = `Server error (${response.status}): ${response.statusText}`;
    }
    throw new Error(errorMsg);
  } catch (err: any) {
    // If fetch failed completely (network disconnected, server not running, or CORS failure)
    try {
      console.info(`[Offline Fallback] Handling ${endpoint} via local store:`, err?.message);
      return tryMockFallback<T>(endpoint, options);
    } catch (fallbackErr: any) {
      throw fallbackErr || err;
    }
  }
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
