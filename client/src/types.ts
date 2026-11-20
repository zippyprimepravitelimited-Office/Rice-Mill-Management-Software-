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
  fssaiNumber?: string;
  licenseNumber?: string;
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

export interface PaddyVariety {
  id: number;
  name: string;
  code?: string;
  category: 'RAW' | 'BOILED' | 'BOTH';
  standard_moisture_pct: number;
  expected_head_rice_yield_pct: number;
}

export interface Godown {
  id: number;
  name: string;
  code?: string;
  storage_type: 'PADDY' | 'RICE' | 'BY_PRODUCTS' | 'GENERAL';
  capacity_quintals: number;
  current_stock_qtl?: number;
  location?: string;
  in_charge_person?: string;
}

export interface FarmerSupplier {
  id: number;
  tenant_id: number;
  code: string;
  name: string;
  party_type: 'FARMER' | 'COMMISSION_AGENT' | 'TRADER';
  village?: string;
  mandal?: string;
  district?: string;
  phone: string;
  bank_name?: string;
  bank_account_no?: string;
  ifsc_code?: string;
  pan_or_aadhar?: string;
  opening_balance: number;
  current_balance: number;
  total_purchases_count?: number;
  total_paddy_supplied_qtl?: number;
}

export interface Customer {
  id: number;
  tenant_id: number;
  code: string;
  name: string;
  business_name?: string;
  customer_type: 'WHOLESALE_BUYER' | 'RETAILER' | 'CUSTOM_MILLING_PARTY' | 'EXPORTER';
  phone: string;
  email?: string;
  address?: string;
  state?: string;
  gstin?: string;
  supports_custom_milling: boolean | number;
  opening_balance: number;
  current_balance: number;
  total_orders_count?: number;
  custom_jobs_count?: number;
}

export interface WeighbridgeTicket {
  id: number;
  tenant_id: number;
  ticket_no: string;
  direction: 'INWARD' | 'OUTWARD';
  operation_type: 'OWN_PURCHASE' | 'CUSTOM_MILLING_INWARD' | 'SALES_DISPATCH' | 'CUSTOM_DELIVERY' | 'OTHER';
  vehicle_no: string;
  driver_name?: string;
  driver_phone?: string;
  gross_weight_kg: number;
  tare_weight_kg: number;
  net_weight_kg: number;
  net_weight_qtl: number;
  first_weight_type: 'GROSS' | 'TARE';
  first_weight_time: string;
  second_weight_time?: string;
  operator_id: number;
  operator_name?: string;
  remarks?: string;
  status: 'PENDING_SECOND_WEIGHT' | 'COMPLETED' | 'CANCELLED';
  company_name?: string;
  company_address?: string;
  company_phone?: string;
  company_gstin?: string;
}

export interface PaddyPurchase {
  id: number;
  tenant_id: number;
  purchase_no: string;
  purchase_date: string;
  supplier_id: number;
  supplier_name?: string;
  supplier_phone?: string;
  supplier_village?: string;
  paddy_variety_id: number;
  variety_name?: string;
  godown_id: number;
  godown_name?: string;
  weighbridge_ticket_id?: number;
  vehicle_no: string;
  bag_type: 'GUNNY_BAG' | 'PLASTIC_BAG' | 'BULK_LOOSE';
  total_bags: number;
  gross_weight_qtl: number;
  tare_weight_qtl: number;
  net_weight_qtl: number;
  moisture_pct: number;
  moisture_deduction_qtl: number;
  foreign_matter_deduction_qtl: number;
  billable_weight_qtl: number;
  rate_per_qtl: number;
  gross_amount: number;
  transport_charges: number;
  hamali_charges: number;
  other_deductions: number;
  net_payable_amount: number;
  advance_paid: number;
  balance_amount: number;
  payment_status: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
  approval_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  creator_name?: string;
  remarks?: string;
  company_name?: string;
  company_address?: string;
  company_phone?: string;
  company_gstin?: string;
}
