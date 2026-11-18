export interface User {
  id: number;
  tenantId: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
  companyName: string;
  companyCode: string;
}

export interface Company {
  id: number;
  name: string;
  code: string;
  businessType: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  address?: string;
  state?: string;
  district?: string;
  gstin?: string;
  logoUrl?: string;
  settings?: Record<string, any>;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
  company: Company;
}

export interface DashboardMetrics {
  paddyPurchasedQtl: number;
  purchaseValue: number;
  supplierOutstanding: number;
  ownPaddyStockQtl: number;
  ownPaddyBags: number;
  customerPaddyStockQtl: number;
  customerPaddyBags: number;
  finishedRiceStockQtl: number;
  finishedRiceBags: number;
  byProductsStockQtl: number;
  paddyMilledQtl: number;
  riceProducedQtl: number;
  avgMillingYieldPct: number;
  customMillingRiceQtl: number;
  customMillingFees: number;
  customMillingPendingDeliveryQtl: number;
  totalSalesValue: number;
  customerOutstanding: number;
  pendingDispatchesCount: number;
  totalExpenses: number;
}

export interface ModuleItem {
  id: string;
  title: string;
  status: 'ACTIVE' | 'PLANNED';
  category: string;
  description: string;
  icon: string;
  route: string;
  phase: string;
}
