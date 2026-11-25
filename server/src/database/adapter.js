import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbFilePath = path.join(dataDir, 'ricemill.db');

let dbInstance = null;

export function getDatabaseType() {
  if (process.env.DATABASE_URL?.startsWith('postgres') || process.env.DB_ENGINE === 'postgres') return 'postgres';
  if (process.env.DATABASE_URL?.startsWith('mysql') || process.env.DB_ENGINE === 'mysql') return 'mysql';
  return 'sqlite';
}

export function getDatabase() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(dbFilePath);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  return dbInstance;
}

export function initDatabase() {
  const db = getDatabase();

  // Create tables in correct dependency order
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      business_type TEXT DEFAULT 'OWN_AND_CUSTOM',
      owner_name TEXT,
      phone TEXT NOT NULL,
      email TEXT,
      address TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      pincode TEXT,
      gstin TEXT,
      pan_no TEXT,
      logo_url TEXT,
      currency TEXT DEFAULT 'INR',
      weight_unit TEXT DEFAULT 'QTL',
      settings_json TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      username TEXT NOT NULL,
      email TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      is_active INTEGER DEFAULT 1,
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, username)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      user_id INTEGER,
      action TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      entity_id INTEGER,
      old_values TEXT,
      new_values TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS paddy_varieties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      code TEXT,
      category TEXT DEFAULT 'BOTH',
      standard_moisture_pct REAL DEFAULT 14.00,
      expected_head_rice_yield_pct REAL DEFAULT 66.00,
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, name)
    );

    CREATE TABLE IF NOT EXISTS godowns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      code TEXT,
      storage_type TEXT DEFAULT 'GENERAL',
      capacity_quintals REAL DEFAULT 0.00,
      location TEXT,
      in_charge_person TEXT,
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, name)
    );

    CREATE TABLE IF NOT EXISTS farmers_suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      code TEXT,
      name TEXT NOT NULL,
      party_type TEXT DEFAULT 'FARMER',
      village TEXT,
      mandal TEXT,
      district TEXT,
      phone TEXT NOT NULL,
      bank_name TEXT,
      bank_account_no TEXT,
      ifsc_code TEXT,
      pan_or_aadhar TEXT,
      opening_balance REAL DEFAULT 0.00,
      current_balance REAL DEFAULT 0.00,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      code TEXT,
      name TEXT NOT NULL,
      business_name TEXT,
      customer_type TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      address TEXT,
      state TEXT,
      gstin TEXT,
      supports_custom_milling INTEGER DEFAULT 0,
      opening_balance REAL DEFAULT 0.00,
      current_balance REAL DEFAULT 0.00,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS weighbridge_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      ticket_no TEXT NOT NULL,
      direction TEXT NOT NULL,
      operation_type TEXT NOT NULL,
      reference_id INTEGER,
      vehicle_no TEXT NOT NULL,
      driver_name TEXT,
      driver_phone TEXT,
      gross_weight_kg REAL NOT NULL DEFAULT 0.00,
      tare_weight_kg REAL NOT NULL DEFAULT 0.00,
      net_weight_kg REAL NOT NULL DEFAULT 0.00,
      net_weight_qtl REAL NOT NULL DEFAULT 0.00,
      first_weight_type TEXT NOT NULL,
      first_weight_time DATETIME NOT NULL,
      second_weight_time DATETIME,
      operator_id INTEGER NOT NULL,
      remarks TEXT,
      status TEXT DEFAULT 'PENDING_SECOND_WEIGHT',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (operator_id) REFERENCES users(id),
      UNIQUE (tenant_id, ticket_no)
    );

    CREATE TABLE IF NOT EXISTS inventory_lots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      lot_number TEXT NOT NULL,
      ownership_type TEXT NOT NULL, -- 'OWN' or 'CUSTOMER_OWNED'
      customer_id INTEGER,          -- NULL for OWN; set for CUSTOMER_OWNED
      item_category TEXT NOT NULL,  -- PADDY, RAW_RICE, BOILED_RICE, BROKEN_RICE, BRAN, HUSK
      item_variety_id INTEGER,
      godown_id INTEGER NOT NULL,
      initial_quantity_qtl REAL NOT NULL,
      available_quantity_qtl REAL NOT NULL,
      bag_count INTEGER NOT NULL DEFAULT 0,
      source_type TEXT NOT NULL,
      source_ref_id INTEGER,
      lot_status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (godown_id) REFERENCES godowns(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      UNIQUE (tenant_id, lot_number)
    );

    CREATE TABLE IF NOT EXISTS paddy_purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      purchase_no TEXT NOT NULL,
      purchase_date DATE NOT NULL,
      supplier_id INTEGER NOT NULL,
      paddy_variety_id INTEGER NOT NULL,
      godown_id INTEGER NOT NULL,
      weighbridge_ticket_id INTEGER,
      vehicle_no TEXT NOT NULL,
      bag_type TEXT DEFAULT 'GUNNY_BAG',
      total_bags INTEGER NOT NULL DEFAULT 0,
      gross_weight_qtl REAL NOT NULL,
      tare_weight_qtl REAL NOT NULL,
      net_weight_qtl REAL NOT NULL,
      moisture_pct REAL NOT NULL DEFAULT 14.00,
      moisture_deduction_qtl REAL NOT NULL DEFAULT 0.00,
      foreign_matter_deduction_qtl REAL NOT NULL DEFAULT 0.00,
      billable_weight_qtl REAL NOT NULL,
      rate_per_qtl REAL NOT NULL,
      gross_amount REAL NOT NULL,
      transport_charges REAL DEFAULT 0.00,
      hamali_charges REAL DEFAULT 0.00,
      other_deductions REAL DEFAULT 0.00,
      net_payable_amount REAL NOT NULL,
      advance_paid REAL DEFAULT 0.00,
      balance_amount REAL NOT NULL,
      payment_status TEXT DEFAULT 'UNPAID',
      approval_status TEXT DEFAULT 'APPROVED',
      inventory_lot_created INTEGER DEFAULT 0,
      created_by INTEGER NOT NULL,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (supplier_id) REFERENCES farmers_suppliers(id),
      FOREIGN KEY (paddy_variety_id) REFERENCES paddy_varieties(id),
      FOREIGN KEY (godown_id) REFERENCES godowns(id),
      FOREIGN KEY (created_by) REFERENCES users(id),
      UNIQUE (tenant_id, purchase_no)
    );

    CREATE TABLE IF NOT EXISTS production_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      batch_no TEXT NOT NULL,
      batch_date DATE NOT NULL,
      shift TEXT DEFAULT 'DAY',
      milling_type TEXT NOT NULL,
      ownership_type TEXT DEFAULT 'OWN',
      input_paddy_lot_id INTEGER NOT NULL,
      input_paddy_qtl REAL NOT NULL,
      input_bags INTEGER NOT NULL DEFAULT 0,
      output_head_rice_qtl REAL NOT NULL DEFAULT 0.00,
      output_broken_rice_qtl REAL NOT NULL DEFAULT 0.00,
      output_bran_qtl REAL NOT NULL DEFAULT 0.00,
      output_husk_qtl REAL NOT NULL DEFAULT 0.00,
      process_loss_qtl REAL NOT NULL DEFAULT 0.00,
      target_godown_rice_id INTEGER NOT NULL,
      target_godown_byproducts_id INTEGER NOT NULL,
      head_rice_yield_pct REAL NOT NULL DEFAULT 0.00,
      total_recovery_pct REAL NOT NULL DEFAULT 0.00,
      supervisor_id INTEGER NOT NULL,
      milling_line_no TEXT DEFAULT 'Line 1',
      status TEXT DEFAULT 'COMPLETED',
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (input_paddy_lot_id) REFERENCES inventory_lots(id),
      FOREIGN KEY (target_godown_rice_id) REFERENCES godowns(id),
      FOREIGN KEY (supervisor_id) REFERENCES users(id),
      UNIQUE (tenant_id, batch_no)
    );

    CREATE TABLE IF NOT EXISTS custom_milling_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      job_no TEXT NOT NULL,
      customer_id INTEGER NOT NULL,
      job_date DATE NOT NULL,
      variety_id INTEGER NOT NULL,
      paddy_lot_id INTEGER NOT NULL,
      received_paddy_qtl REAL NOT NULL,
      received_bags INTEGER NOT NULL,
      agreed_yield_rate_pct REAL DEFAULT 66.00,
      expected_head_rice_qtl REAL NOT NULL,
      produced_head_rice_qtl REAL NOT NULL DEFAULT 0.00,
      produced_broken_qtl REAL NOT NULL DEFAULT 0.00,
      produced_bran_qtl REAL NOT NULL DEFAULT 0.00,
      produced_husk_qtl REAL NOT NULL DEFAULT 0.00,
      retained_byproduct_credit REAL DEFAULT 0.00,
      milling_charge_per_qtl REAL NOT NULL,
      total_milling_charges REAL NOT NULL,
      tax_amount REAL DEFAULT 0.00,
      net_payable_charge REAL NOT NULL,
      delivered_rice_qtl REAL DEFAULT 0.00,
      pending_delivery_rice_qtl REAL NOT NULL DEFAULT 0.00,
      payment_status TEXT DEFAULT 'UNPAID',
      job_status TEXT DEFAULT 'RECEIVED',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (paddy_lot_id) REFERENCES inventory_lots(id),
      UNIQUE (tenant_id, job_no)
    );

    CREATE TABLE IF NOT EXISTS sales_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      invoice_no TEXT NOT NULL,
      order_date DATE NOT NULL,
      customer_id INTEGER NOT NULL,
      payment_terms TEXT DEFAULT 'CASH_AND_CARRY',
      subtotal_amount REAL NOT NULL,
      discount_amount REAL DEFAULT 0.00,
      cgst_amount REAL DEFAULT 0.00,
      sgst_amount REAL DEFAULT 0.00,
      igst_amount REAL DEFAULT 0.00,
      round_off REAL DEFAULT 0.00,
      grand_total REAL NOT NULL,
      paid_amount REAL DEFAULT 0.00,
      balance_amount REAL NOT NULL,
      payment_status TEXT DEFAULT 'UNPAID',
      dispatch_status TEXT DEFAULT 'PENDING',
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      UNIQUE (tenant_id, invoice_no)
    );

    CREATE TABLE IF NOT EXISTS accounts_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      voucher_no TEXT NOT NULL,
      voucher_date DATE NOT NULL,
      voucher_type TEXT NOT NULL,
      party_type TEXT NOT NULL,
      party_id INTEGER NOT NULL,
      payment_mode TEXT NOT NULL,
      bank_reference_or_cheque_no TEXT,
      debit_amount REAL NOT NULL DEFAULT 0.00,
      credit_amount REAL NOT NULL DEFAULT 0.00,
      reference_module TEXT,
      reference_id INTEGER,
      narration TEXT,
      recorded_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (recorded_by) REFERENCES users(id),
      UNIQUE (tenant_id, voucher_no)
    );

    -- =================================================================
    -- NEW MODULES (5 TO 16) PRODUCTION RELATIONAL TABLES
    -- =================================================================

    -- 5. Quality Lab & Grading
    CREATE TABLE IF NOT EXISTS quality_inspections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      sample_no TEXT NOT NULL,
      inspection_date DATE NOT NULL,
      party_name TEXT NOT NULL,
      vehicle_no TEXT,
      paddy_variety TEXT NOT NULL,
      moisture_pct REAL NOT NULL,
      grain_length_mm REAL NOT NULL,
      broken_pct REAL NOT NULL,
      foreign_matter_pct REAL NOT NULL,
      green_chalky_pct REAL NOT NULL,
      predicted_head_rice_yield_pct REAL NOT NULL,
      grade_status TEXT NOT NULL,
      inspector_name TEXT,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, sample_no)
    );

    -- 6. Hydrothermal Parboiling & Drying
    CREATE TABLE IF NOT EXISTS parboiling_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      batch_no TEXT NOT NULL,
      start_time TEXT NOT NULL,
      completion_time TEXT,
      soaking_vat_no TEXT NOT NULL,
      paddy_variety TEXT NOT NULL,
      input_qtl REAL NOT NULL,
      process_type TEXT NOT NULL,
      boiler_steam_pressure_bar REAL NOT NULL,
      initial_moisture_pct REAL NOT NULL,
      final_moisture_pct REAL NOT NULL,
      dryer_column_no TEXT NOT NULL,
      husk_fuel_used_kg REAL NOT NULL,
      status TEXT DEFAULT 'COMPLETED',
      operator_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, batch_no)
    );

    -- 7. Milling & Emery Whitening
    CREATE TABLE IF NOT EXISTS milling_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      run_no TEXT NOT NULL,
      run_date DATE NOT NULL,
      paddy_variety TEXT NOT NULL,
      milling_line TEXT NOT NULL,
      input_paddy_qtl REAL NOT NULL,
      output_head_rice_qtl REAL NOT NULL,
      output_broken_rice_qtl REAL NOT NULL,
      output_bran_qtl REAL NOT NULL,
      output_husk_qtl REAL NOT NULL,
      head_rice_yield_pct REAL NOT NULL,
      total_recovery_pct REAL NOT NULL,
      polisher_mist_flow_lph REAL NOT NULL,
      status TEXT DEFAULT 'COMPLETED',
      supervisor_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, run_no)
    );

    -- 8. AI Optical Color Sorting
    CREATE TABLE IF NOT EXISTS color_sorting_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      batch_no TEXT NOT NULL,
      run_date DATE NOT NULL,
      chute_channels_active INTEGER NOT NULL,
      rice_grade TEXT NOT NULL,
      input_feed_qtl REAL NOT NULL,
      accepted_rice_qtl REAL NOT NULL,
      rejected_defects_kg REAL NOT NULL,
      purity_pct REAL NOT NULL,
      status TEXT DEFAULT 'PASS_COMPLETE',
      operator_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, batch_no)
    );

    -- 9. Finished Goods & Godowns
    CREATE TABLE IF NOT EXISTS finished_goods_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      lot_no TEXT NOT NULL,
      item_name TEXT NOT NULL,
      item_type TEXT NOT NULL,
      variety TEXT NOT NULL,
      godown_name TEXT NOT NULL,
      stack_no TEXT NOT NULL,
      bag_size_kg REAL NOT NULL,
      total_bags INTEGER NOT NULL,
      total_weight_qtl REAL NOT NULL,
      packaging_type TEXT NOT NULL,
      manufacture_date DATE NOT NULL,
      qr_code_ref TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, lot_no)
    );

    -- 10. By-Product Recovery
    CREATE TABLE IF NOT EXISTS by_product_stocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL,
      current_stock_qtl REAL NOT NULL,
      current_bags INTEGER NOT NULL DEFAULT 0,
      rate_per_qtl REAL NOT NULL,
      oil_content_pct REAL DEFAULT 0.00,
      godown_location TEXT NOT NULL,
      last_updated DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, product_name)
    );

    -- 11. Custom Milling Orders (CMR / Job Work)
    CREATE TABLE IF NOT EXISTS custom_milling_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      job_no TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      party_type TEXT NOT NULL,
      state TEXT NOT NULL,
      received_paddy_qtl REAL NOT NULL,
      received_bags INTEGER NOT NULL,
      agreed_outturn_ratio_pct REAL NOT NULL,
      expected_rice_qtl REAL NOT NULL,
      delivered_rice_qtl REAL NOT NULL DEFAULT 0.00,
      pending_delivery_qtl REAL NOT NULL,
      milling_charge_per_qtl REAL NOT NULL,
      total_bill_amount REAL NOT NULL,
      payment_status TEXT DEFAULT 'UNPAID',
      job_status TEXT DEFAULT 'RECEIVED',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, job_no)
    );

    -- 12. Sales & Dispatch Challan / Gate Pass
    CREATE TABLE IF NOT EXISTS sales_dispatch_invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      invoice_no TEXT NOT NULL,
      date DATE NOT NULL,
      buyer_name TEXT NOT NULL,
      buyer_state TEXT NOT NULL,
      buyer_gstin TEXT,
      item_description TEXT NOT NULL,
      variety TEXT NOT NULL,
      total_bags INTEGER NOT NULL,
      bag_size_kg REAL NOT NULL,
      total_weight_qtl REAL NOT NULL,
      rate_per_qtl REAL NOT NULL,
      subtotal REAL NOT NULL,
      gst_rate_pct REAL NOT NULL,
      gst_amount REAL NOT NULL,
      grand_total REAL NOT NULL,
      vehicle_no TEXT NOT NULL,
      driver_name TEXT,
      eway_bill_no TEXT,
      gate_pass_no TEXT NOT NULL,
      payment_status TEXT DEFAULT 'PAID',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, invoice_no)
    );

    -- 13. Bardana (Gunny Bags) Ledger
    CREATE TABLE IF NOT EXISTS bardana_ledger_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      entry_date DATE NOT NULL,
      bag_type TEXT NOT NULL,
      transaction_type TEXT NOT NULL,
      quantity_bags INTEGER NOT NULL,
      party_or_supplier TEXT NOT NULL,
      rate_per_bag REAL NOT NULL,
      total_value REAL NOT NULL,
      balance_stock_bags INTEGER NOT NULL,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    -- 14. Financial Ledger & Accounts Vouchers
    CREATE TABLE IF NOT EXISTS finance_ledger_vouchers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      voucher_no TEXT NOT NULL,
      date DATE NOT NULL,
      voucher_type TEXT NOT NULL,
      account_head TEXT NOT NULL,
      party_name TEXT NOT NULL,
      payment_mode TEXT NOT NULL,
      reference_no TEXT,
      amount REAL NOT NULL,
      narration TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
      UNIQUE (tenant_id, voucher_no)
    );

    -- 15. Mill Machinery Maintenance Records
    CREATE TABLE IF NOT EXISTS machinery_maintenance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL,
      equipment_name TEXT NOT NULL,
      machine_tag TEXT NOT NULL,
      maintenance_type TEXT NOT NULL,
      service_date DATE NOT NULL,
      operating_hours REAL NOT NULL,
      parts_replaced TEXT,
      technician_name TEXT NOT NULL,
      cost REAL NOT NULL,
      next_service_due_hours REAL NOT NULL,
      status TEXT DEFAULT 'SERVICED',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    -- 16. System & Multi-Tenant Configurations
    CREATE TABLE IF NOT EXISTS mill_system_configurations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenant_id INTEGER NOT NULL UNIQUE,
      company_name TEXT NOT NULL,
      short_code TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      address TEXT NOT NULL,
      fssai_license TEXT NOT NULL,
      factory_license TEXT NOT NULL,
      gstin TEXT NOT NULL,
      pan_no TEXT NOT NULL,
      weighbridge_com_port TEXT DEFAULT 'COM1',
      weighbridge_baud_rate INTEGER DEFAULT 9600,
      default_msp_rate_per_qtl REAL DEFAULT 2320.0,
      standard_moisture_limit_pct REAL DEFAULT 14.0,
      mandi_cess_pct REAL DEFAULT 1.0,
      backup_frequency TEXT DEFAULT 'DAILY',
      anti_piracy_license_status TEXT DEFAULT 'ACTIVE_LOCKED',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    -- Performance and Tenant Isolation Indexes
    CREATE INDEX IF NOT EXISTS idx_farmers_tenant ON farmers_suppliers(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_customers_tenant ON customers(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_weighbridge_tenant ON weighbridge_entries(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_purchases_tenant ON paddy_purchases(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_quality_tenant ON quality_inspections(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_parboil_tenant ON parboiling_batches(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_milling_tenant ON milling_runs(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_color_sort_tenant ON color_sorting_runs(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_inventory_tenant ON finished_goods_inventory(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_byproducts_tenant ON by_product_stocks(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_cmr_tenant ON custom_milling_orders(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_dispatch_tenant ON sales_dispatch_invoices(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_bardana_tenant ON bardana_ledger_entries(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_vouchers_tenant ON finance_ledger_vouchers(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_maintenance_tenant ON machinery_maintenance_records(tenant_id);
  `);

  return db;
}

export function queryAll(sql, params = []) {
  const db = getDatabase();
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

export function queryOne(sql, params = []) {
  const db = getDatabase();
  const stmt = db.prepare(sql);
  return stmt.get(...params);
}

export function execute(sql, params = []) {
  const db = getDatabase();
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

export function transaction(callback) {
  const db = getDatabase();
  db.exec('BEGIN TRANSACTION;');
  try {
    const result = callback(db);
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
