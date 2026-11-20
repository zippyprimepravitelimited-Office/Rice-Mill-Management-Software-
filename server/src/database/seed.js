import { initDatabase, execute, queryOne, queryAll } from './adapter.js';
import { hashPassword } from '../utils/crypto.js';

export function ensureZippyAdmin() {
  try {
    const zippyHash = hashPassword('M.Zippy@909software');
    const primaryCompany = queryOne('SELECT id FROM companies ORDER BY id ASC LIMIT 1');
    const tenantId = primaryCompany ? primaryCompany.id : 1;

    const zippyUser = queryOne('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', ['Zippyricemillmanagement']);
    if (!zippyUser) {
      execute(`
        INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `, [tenantId, 'Zippy Administrator', 'Zippyricemillmanagement', 'zippy@ricemill.com', zippyHash, 'OWNER', '+91 99999 88888']);
      console.log('✓ Successfully created user Zippyricemillmanagement with role OWNER.');
    } else {
      execute('UPDATE users SET password_hash = ?, is_active = 1 WHERE id = ?', [zippyHash, zippyUser.id]);
      console.log('✓ Updated password for Zippyricemillmanagement.');
    }
  } catch (err) {
    console.warn('Warning in ensureZippyAdmin:', err.message);
  }
}

export function runSeed() {
  console.log('--- Initializing Database & Running Seed ---');
  initDatabase();
  ensureZippyAdmin();

  // Check if already seeded
  const existingCompany = queryOne('SELECT id FROM companies WHERE code = ?', ['SWARNA01']);
  if (existingCompany) {
    console.log('Database already contains seed company SWARNA01. Skipping re-seed.');
    return;
  }

  // 1. Create Tenant 1: Swarna Agro Mills Ltd
  execute(`
    INSERT INTO companies (
      code, name, business_type, owner_name, phone, email, address, state, district, pincode, gstin, settings_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'SWARNA01',
    'Swarna Agro Mills Ltd',
    'OWN_AND_CUSTOM',
    'Ramesh Swarna',
    '+91 98480 22334',
    'contact@swarnaagro.com',
    'Industrial Area, Phase 2, Bypass Road',
    'Telangana',
    'Karimnagar',
    '505001',
    '36AABCU9603R1ZM',
    JSON.stringify({
      base_moisture_pct: 14.0,
      moisture_deduction_factor: 1.0,
      default_bag_weight_kg: 50.0,
      custom_milling_rate_per_qtl: 120.0
    })
  ]);

  const tenant1 = queryOne('SELECT id FROM companies WHERE code = ?', ['SWARNA01']);
  const t1Id = tenant1.id;

  // 2. Create Users for Tenant 1
  const ownerPasswordHash = hashPassword('admin123');
  const managerPasswordHash = hashPassword('manager123');

  execute(`
    INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [t1Id, 'Ramesh Swarna', 'admin@swarnaagro.com', 'admin@swarnaagro.com', ownerPasswordHash, 'OWNER', '+91 98480 22334']);

  execute(`
    INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [t1Id, 'Srinivas Rao', 'manager@swarnaagro.com', 'manager@swarnaagro.com', managerPasswordHash, 'MILL_MANAGER', '+91 98480 55667']);

  const ownerUser = queryOne('SELECT id FROM users WHERE username = ?', ['admin@swarnaagro.com']);

  // 3. Create Godowns for Tenant 1
  execute(`
    INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location, in_charge_person)
    VALUES 
      (?, 'Main Godown 1 (Paddy)', 'GDN-01', 'PADDY', 25000, 'North Yard', 'K. Kumar'),
      (?, 'Rice Silo 2 (Finished)', 'GDN-02', 'RICE', 18000, 'South Silo Area', 'M. Raju'),
      (?, 'By-Products Yard 3', 'GDN-03', 'BY_PRODUCTS', 8000, 'East Shed', 'P. Satyam')
  `, [t1Id, t1Id, t1Id]);

  const gdn1 = queryOne('SELECT id FROM godowns WHERE tenant_id = ? AND code = ?', [t1Id, 'GDN-01']);
  const gdn2 = queryOne('SELECT id FROM godowns WHERE tenant_id = ? AND code = ?', [t1Id, 'GDN-02']);
  const gdn3 = queryOne('SELECT id FROM godowns WHERE tenant_id = ? AND code = ?', [t1Id, 'GDN-03']);

  // 4. Create Paddy Varieties for Tenant 1
  execute(`
    INSERT INTO paddy_varieties (tenant_id, name, code, category, standard_moisture_pct, expected_head_rice_yield_pct)
    VALUES 
      (?, 'BPT 5204 (Samba Mahsuri)', 'BPT-5204', 'RAW', 14.0, 67.0),
      (?, 'RNR 15048 (Telangana Sona)', 'RNR-15048', 'RAW', 14.0, 68.0),
      (?, 'IR-64 (Parboiled Grade)', 'IR-64', 'BOILED', 14.5, 69.5)
  `, [t1Id, t1Id, t1Id]);

  const varBpt = queryOne('SELECT id FROM paddy_varieties WHERE tenant_id = ? AND code = ?', [t1Id, 'BPT-5204']);

  // 5. Create Farmers & Suppliers for Tenant 1
  execute(`
    INSERT INTO farmers_suppliers (tenant_id, code, name, party_type, village, mandal, district, phone, opening_balance, current_balance)
    VALUES 
      (?, 'FRM-001', 'M. Anjaiah', 'FARMER', 'Thimmapur', 'Manakondur', 'Karimnagar', '+91 99881 12233', 0, 906625.00),
      (?, 'TRD-002', 'Goud Agro Traders', 'TRADER', 'Gangadhara', 'Gangadhara', 'Karimnagar', '+91 99884 45566', 0, 0.00)
  `, [t1Id, t1Id]);

  const farmer1 = queryOne('SELECT id FROM farmers_suppliers WHERE tenant_id = ? AND code = ?', [t1Id, 'FRM-001']);

  // 6. Create Customers for Tenant 1
  execute(`
    INSERT INTO customers (tenant_id, code, name, business_name, customer_type, phone, email, address, supports_custom_milling, current_balance)
    VALUES 
      (?, 'CUST-001', 'Sri Balaji Wholesale Grocers', 'Sri Balaji Enterprises', 'WHOLESALE_BUYER', '+91 94401 23456', 'balaji@gmail.com', 'Market Yard, Hyderabad', 0, 260000.00),
      (?, 'CUST-002', 'Kisan Rice Aggregator FPO', 'Kisan FPO Ltd', 'CUSTOM_MILLING_PARTY', '+91 94408 78901', 'kisanfpo@gmail.com', 'Choppadandi Road, Karimnagar', 1, 36000.00)
  `, [t1Id, t1Id]);

  const custBuyer = queryOne('SELECT id FROM customers WHERE tenant_id = ? AND code = ?', [t1Id, 'CUST-001']);
  const custMilling = queryOne('SELECT id FROM customers WHERE tenant_id = ? AND code = ?', [t1Id, 'CUST-002']);

  // 7. Create Inventory Lots (STRICT SEPARATION: OWN vs CUSTOMER-OWNED)
  // Own Stock
  execute(`
    INSERT INTO inventory_lots (tenant_id, lot_number, ownership_type, customer_id, item_category, item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl, bag_count, source_type)
    VALUES 
      (?, 'LOT-OWN-PADDY-01', 'OWN', NULL, 'PADDY', ?, ?, 2000.00, 1600.00, 3200, 'PURCHASE'),
      (?, 'LOT-OWN-RICE-01', 'OWN', NULL, 'RAW_RICE', ?, ?, 950.00, 750.00, 1500, 'PRODUCTION_YIELD'),
      (?, 'LOT-OWN-BRAN-01', 'OWN', NULL, 'BRAN', NULL, ?, 180.00, 180.00, 360, 'PRODUCTION_YIELD')
  `, [
    t1Id, varBpt.id, gdn1.id,
    t1Id, varBpt.id, gdn2.id,
    t1Id, gdn3.id
  ]);

  // Customer Owned Stock (Strictly isolated!)
  execute(`
    INSERT INTO inventory_lots (tenant_id, lot_number, ownership_type, customer_id, item_category, item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl, bag_count, source_type)
    VALUES 
      (?, 'LOT-CUST-PADDY-01', 'CUSTOMER_OWNED', ?, 'PADDY', ?, ?, 800.00, 500.00, 1000, 'CUSTOM_INTAKE')
  `, [t1Id, custMilling.id, varBpt.id, gdn1.id]);

  // 8. Create Purchase Record
  execute(`
    INSERT INTO paddy_purchases (
      tenant_id, purchase_no, purchase_date, supplier_id, paddy_variety_id, godown_id,
      vehicle_no, bag_type, total_bags, gross_weight_qtl, tare_weight_qtl, net_weight_qtl,
      moisture_pct, moisture_deduction_qtl, foreign_matter_deduction_qtl, billable_weight_qtl,
      rate_per_qtl, gross_amount, transport_charges, hamali_charges, net_payable_amount,
      advance_paid, balance_amount, payment_status, approval_status, created_by, remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    t1Id, 'PUR-2025-001', '2025-02-15', farmer1.id, varBpt.id, gdn1.id,
    'TS 02 UA 4421', 'GUNNY_BAG', 1000, 580.00, 80.00, 500.00,
    15.50, 7.50, 0.00, 492.50,
    2450.00, 1206625.00, 5000.00, 2500.00, 1206625.00,
    300000.00, 906625.00, 'PARTIALLY_PAID', 'APPROVED', ownerUser.id, 'Paddy Harvest Batch #1 from Thimmapur'
  ]);

  // 9. Create Production Batch (Milling)
  const lotOwnPaddy = queryOne('SELECT id FROM inventory_lots WHERE lot_number = ?', ['LOT-OWN-PADDY-01']);
  execute(`
    INSERT INTO production_batches (
      tenant_id, batch_no, batch_date, shift, milling_type, ownership_type,
      input_paddy_lot_id, input_paddy_qtl, input_bags,
      output_head_rice_qtl, output_broken_rice_qtl, output_bran_qtl, output_husk_qtl, process_loss_qtl,
      target_godown_rice_id, target_godown_byproducts_id,
      head_rice_yield_pct, total_recovery_pct, supervisor_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    t1Id, 'BATCH-2025-01', '2025-02-16', 'DAY', 'RAW_RICE_MILLING', 'OWN',
    lotOwnPaddy.id, 400.00, 800,
    268.00, 36.00, 32.00, 52.00, 12.00,
    gdn2.id, gdn3.id,
    67.00, 76.00, ownerUser.id, 'COMPLETED'
  ]);

  // 10. Create Custom Milling Job
  const lotCustPaddy = queryOne('SELECT id FROM inventory_lots WHERE lot_number = ?', ['LOT-CUST-PADDY-01']);
  execute(`
    INSERT INTO custom_milling_jobs (
      tenant_id, job_no, customer_id, job_date, variety_id, paddy_lot_id,
      received_paddy_qtl, received_bags, agreed_yield_rate_pct, expected_head_rice_qtl,
      produced_head_rice_qtl, produced_broken_qtl, produced_bran_qtl, produced_husk_qtl,
      milling_charge_per_qtl, total_milling_charges, net_payable_charge,
      delivered_rice_qtl, pending_delivery_rice_qtl, payment_status, job_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    t1Id, 'CMJ-2025-001', custMilling.id, '2025-02-17', varBpt.id, lotCustPaddy.id,
    300.00, 600, 67.00, 201.00,
    201.00, 27.00, 24.00, 39.00,
    120.00, 36000.00, 36000.00,
    100.00, 101.00, 'UNPAID', 'MILLED'
  ]);

  // 11. Create Sales Order
  execute(`
    INSERT INTO sales_orders (
      tenant_id, invoice_no, order_date, customer_id, subtotal_amount, grand_total,
      paid_amount, balance_amount, payment_status, dispatch_status, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    t1Id, 'INV-2025-001', '2025-02-17', custBuyer.id, 760000.00, 760000.00,
    500000.00, 260000.00, 'PARTIALLY_PAID', 'DISPATCHED', ownerUser.id
  ]);

  // 12. Create Tenant 2 for Multi-Tenant Isolation Testing: Kaveri Rice Industries
  execute(`
    INSERT INTO companies (
      code, name, business_type, owner_name, phone, email, address, state, district, pincode, settings_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'KAVERI02',
    'Kaveri Rice Processing Industries',
    'OWN_ONLY',
    'S. Venkat Kaveri',
    '+91 94411 99887',
    'admin@kaveririce.com',
    'Godavari Basin Industrial Hub',
    'Andhra Pradesh',
    'East Godavari',
    '533001',
    JSON.stringify({ base_moisture_pct: 14.0, custom_milling_rate_per_qtl: 130.0 })
  ]);

  const tenant2 = queryOne('SELECT id FROM companies WHERE code = ?', ['KAVERI02']);
  const t2Id = tenant2.id;
  const t2PasswordHash = hashPassword('kaveri123');

  execute(`
    INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [t2Id, 'S. Venkat Kaveri', 'owner@kaveririce.com', 'owner@kaveririce.com', t2PasswordHash, 'OWNER', '+91 94411 99887']);

  // Tenant 2 Godown
  execute(`
    INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location)
    VALUES (?, 'Kaveri Silo Alpha', 'KAV-01', 'PADDY', 12000, 'Main Yard')
  `, [t2Id]);

  console.log('--- Seed Completed Successfully! ---');
  console.log(`Tenant 1: Swarna Agro Mills Ltd (ID: ${t1Id}) | Login: admin@swarnaagro.com / admin123`);
  console.log(`Tenant 2: Kaveri Rice Processing Industries (ID: ${t2Id}) | Login: owner@kaveririce.com / kaveri123`);
}

// Run if called directly
if (process.argv[1]?.endsWith('seed.js')) {
  runSeed();
}
