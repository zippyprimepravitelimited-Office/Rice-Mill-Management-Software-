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
