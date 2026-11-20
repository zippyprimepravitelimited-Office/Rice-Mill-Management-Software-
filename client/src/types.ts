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

// 5. Quality Lab & Grading
export interface QualityInspection {
  id: number;
  sample_no: string;
  inspection_date: string;
  party_name: string;
  vehicle_no: string;
  paddy_variety: string;
  moisture_pct: number;
  grain_length_mm: number;
  broken_pct: number;
  foreign_matter_pct: number;
  green_chalky_pct: number;
  predicted_head_rice_yield_pct: number;
  grade_status: 'GRADE_A' | 'COMMON' | 'REJECTED';
  inspector_name: string;
  remarks?: string;
}

// 6. Hydrothermal Parboiling & Drying
export interface ParboilingBatch {
  id: number;
  batch_no: string;
  start_time: string;
  completion_time?: string;
  soaking_vat_no: string;
  paddy_variety: string;
  input_qtl: number;
  process_type: 'STEAM_RICE' | 'SINGLE_BOILED' | 'DOUBLE_BOILED';
  boiler_steam_pressure_bar: number;
  initial_moisture_pct: number;
  final_moisture_pct: number;
  dryer_column_no: string;
  husk_fuel_used_kg: number;
  status: 'SOAKING' | 'STEAMING' | 'DRYING' | 'COMPLETED';
  operator_name: string;
}

// 7. Milling & Emery Whitening
export interface MillingRun {
  id: number;
  run_no: string;
  run_date: string;
  paddy_variety: string;
  milling_line: string;
  input_paddy_qtl: number;
  output_head_rice_qtl: number;
  output_broken_rice_qtl: number;
  output_bran_qtl: number;
  output_husk_qtl: number;
  head_rice_yield_pct: number;
  total_recovery_pct: number;
  polisher_mist_flow_lph: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
  supervisor_name: string;
}

// 8. AI Optical Color Sorting
export interface ColorSortingRun {
  id: number;
  batch_no: string;
  run_date: string;
  chute_channels_active: number;
  rice_grade: string;
  input_feed_qtl: number;
  accepted_rice_qtl: number;
  rejected_defects_kg: number;
  purity_pct: number;
  black_peck_rejection_pct: number;
  chalky_grain_rejection_pct: number;
  status: 'SORTING_ACTIVE' | 'PASS_COMPLETE';
  operator_name: string;
}

// 9. Finished Goods & Godowns
export interface InventoryLot {
  id: number;
  lot_no: string;
  item_name: string;
  item_type: 'HEAD_RICE' | 'BROKEN_RICE' | 'RICE_BRAN' | 'HUSK' | 'PADDY';
  variety: string;
  godown_name: string;
  stack_no: string;
  bag_size_kg: number;
  total_bags: number;
  total_weight_qtl: number;
  packaging_type: 'HDPE_BAG' | 'NON_WOVEN_BAG' | 'JUTE_BAG' | 'BULK_SILO';
  manufacture_date: string;
  qr_code_ref: string;
}

// 10. By-Product Recovery
export interface ByProductStock {
  id: number;
  product_name: 'De-Oiled Rice Bran' | 'Boiler Rice Husk' | 'Zero Broken Rice' | '1/2 Broken Rice' | 'Pin Broken Rice';
  category: 'BRAN' | 'HUSK' | 'BROKEN';
  current_stock_qtl: number;
  current_bags: number;
  rate_per_qtl: number;
  oil_content_pct?: number;
  godown_location: string;
  last_updated: string;
}

// 11. Custom Milling (Job Work / CMR)
export interface CustomMillingJob {
  id: number;
  job_no: string;
  customer_name: string;
  party_type: 'GOVT_CIVIL_SUPPLIES' | 'PRIVATE_MILLER' | 'TRADER';
  state: string;
  received_paddy_qtl: number;
  received_bags: number;
  agreed_outturn_ratio_pct: number;
  expected_rice_qtl: number;
  delivered_rice_qtl: number;
  pending_delivery_qtl: number;
  milling_charge_per_qtl: number;
  total_bill_amount: number;
  payment_status: 'PAID' | 'PARTIAL' | 'UNPAID';
  job_status: 'RECEIVED' | 'PROCESSING' | 'PARTIALLY_DELIVERED' | 'COMPLETED';
}

// 12. Sales & Dispatch Challan
export interface SalesDispatchOrder {
  id: number;
  invoice_no: string;
  date: string;
  buyer_name: string;
  buyer_state: string;
  buyer_gstin: string;
  item_description: string;
  variety: string;
  total_bags: number;
  bag_size_kg: number;
  total_weight_qtl: number;
  rate_per_qtl: number;
  subtotal: number;
  gst_rate_pct: number;
  gst_amount: number;
  grand_total: number;
  vehicle_no: string;
  driver_name: string;
  eway_bill_no: string;
  gate_pass_no: string;
  payment_status: 'PAID' | 'DUE';
}

// 13. Bardana (Gunny Bags)
export interface BardanaEntry {
  id: number;
  entry_date: string;
  bag_type: 'NEW_HDPE_50KG' | 'NEW_HDPE_25KG' | 'USED_JUTE_50KG' | 'USED_JUTE_100KG' | 'CUSTOM_PRINTED_BAG';
  transaction_type: 'INWARD_PURCHASE' | 'ISSUED_TO_PACKING' | 'RETURNED_FROM_PARTY' | 'DAMAGED_SCRAP';
  quantity_bags: number;
  party_or_supplier: string;
  rate_per_bag: number;
  total_value: number;
  balance_stock_bags: number;
  remarks?: string;
}

// 14. Financial Ledger & Accounts
export interface FinanceVoucher {
  id: number;
  voucher_no: string;
  date: string;
  voucher_type: 'PAYMENT' | 'RECEIPT' | 'JOURNAL' | 'CONTRA';
  account_head: 'FARMER_PAYMENT' | 'CUSTOMER_RECEIPT' | 'HAMALI_LABOR' | 'ELECTRICITY_HT_BILL' | 'DIESEL_FUEL' | 'MACHINE_SPARE_PARTS' | 'SALARY_WAGES';
  party_name: string;
  payment_mode: 'NEFT_RTGS' | 'UPI' | 'CHEQUE' | 'CASH';
  reference_no: string;
  amount: number;
  narration: string;
}

// 15. Mill Machinery Maintenance
export interface MachineryLog {
  id: number;
  equipment_name: string;
  machine_tag: string;
  maintenance_type: 'RUBBER_ROLL_CHANGE' | 'PREVENTIVE_GREASING' | 'SCREEN_SIEVE_CHANGE' | 'BOILER_INSPECTION' | 'ELEVATOR_BELT_REPAIR';
  service_date: string;
  operating_hours: number;
  parts_replaced: string;
  technician_name: string;
  cost: number;
  next_service_due_hours: number;
  status: 'SERVICED' | 'DUE_SOON' | 'OVERDUE';
}

// 16. System & Multi-Tenant Settings
export interface MillSettings {
  company_name: string;
  short_code: string;
  state: string;
  district: string;
  address: string;
  fssai_license: string;
  factory_license: string;
  gstin: string;
  pan_no: string;
  weighbridge_com_port: string;
  weighbridge_baud_rate: number;
  default_msp_rate_per_qtl: number;
  standard_moisture_limit_pct: number;
  mandi_cess_pct: number;
  backup_frequency: 'DAILY' | 'WEEKLY';
  anti_piracy_license_status: 'ACTIVE_LOCKED';
}

