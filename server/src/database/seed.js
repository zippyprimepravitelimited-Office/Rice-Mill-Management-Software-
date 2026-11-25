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

export function seedOperationsForTenant(tenantId, companyName, companyCode) {
  // Check if quality_inspections already has data for this tenant
  const existingInspection = queryOne('SELECT id FROM quality_inspections WHERE tenant_id = ?', [tenantId]);
  if (existingInspection) {
    return;
  }

  // 1. Quality Lab Inspections
  execute(`
    INSERT INTO quality_inspections (
      tenant_id, sample_no, inspection_date, party_name, vehicle_no, paddy_variety,
      moisture_pct, grain_length_mm, broken_pct, foreign_matter_pct, green_chalky_pct,
      predicted_head_rice_yield_pct, grade_status, inspector_name, remarks
    ) VALUES 
      (?, 'LAB-2026-081', '2026-11-20', 'Rajeshwar Reddy (Peddapalli)', 'TS 02 UA 4821', 'BPT 5204 (Sona Masoori)', 13.8, 6.8, 3.5, 0.8, 2.1, 67.4, 'GRADE_A', 'Dr. M. K. Sharma (Chief Analyst)', 'Passed Grade-A specification'),
      (?, 'LAB-2026-082', '2026-11-20', 'Kishan Lal & Sons (Guntur)', 'AP 21 TY 1902', '1121 Pusa Basmati', 12.5, 8.2, 2.0, 0.4, 1.2, 68.2, 'GRADE_A', 'Dr. M. K. Sharma (Chief Analyst)', 'Super Premium Export Grade')
  `, [tenantId, tenantId]);

  // 2. Parboiling Batches
  execute(`
    INSERT INTO parboiling_batches (
      tenant_id, batch_no, start_time, completion_time, soaking_vat_no, paddy_variety,
      input_qtl, process_type, boiler_steam_pressure_bar, initial_moisture_pct,
      final_moisture_pct, dryer_column_no, husk_fuel_used_kg, status, operator_name
    ) VALUES 
      (?, 'PAR-BATCH-101', '2026-11-20 06:00', '2026-11-20 14:30', 'Vat #3 (Hot Water Tank)', 'IR 64 Coarse Paddy', 240.0, 'SINGLE_BOILED', 4.2, 26.5, 13.8, 'LSU Column Dryer #1', 850.0, 'COMPLETED', 'P. Nageshwar Rao')
  `, [tenantId]);

  // 3. Milling Runs
  execute(`
    INSERT INTO milling_runs (
      tenant_id, run_no, run_date, paddy_variety, milling_line, input_paddy_qtl,
      output_head_rice_qtl, output_broken_rice_qtl, output_bran_qtl, output_husk_qtl,
      head_rice_yield_pct, total_recovery_pct, polisher_mist_flow_lph, status, supervisor_name
    ) VALUES 
      (?, 'MIL-RUN-2026-044', '2026-11-20', 'BPT 5204 Sona Masoori', 'Main Automated Line 1 (120 MT/Day)', 400.0, 269.6, 38.4, 32.0, 60.0, 67.4, 77.0, 18.5, 'COMPLETED', 'K. Satyanarayana')
  `, [tenantId]);

  // 4. Color Sorting Runs
  execute(`
    INSERT INTO color_sorting_runs (
      tenant_id, batch_no, run_date, chute_channels_active, rice_grade,
      input_feed_qtl, accepted_rice_qtl, rejected_defects_kg, purity_pct, status, operator_name
    ) VALUES 
      (?, 'SORT-2026-091', '2026-11-20', 8, 'Sona Masoori Silky White (Sortex Quality)', 180.0, 177.3, 270.0, 99.85, 'PASS_COMPLETE', 'V. Prakash')
  `, [tenantId]);

  // 5. Finished Goods Inventory
  execute(`
    INSERT INTO finished_goods_inventory (
      tenant_id, lot_no, item_name, item_type, variety, godown_name, stack_no,
      bag_size_kg, total_bags, total_weight_qtl, packaging_type, manufacture_date, qr_code_ref
    ) VALUES 
      (?, 'LOT-RICE-2026-A1', 'Sri Thirumala Premium Sona Masoori Rice (25kg Bag)', 'HEAD_RICE', 'BPT 5204', 'Finished Goods Godown 1', 'STACK-A01', 25.0, 1200, 300.0, 'NON_WOVEN_BAG', '2026-11-18', 'QR-STA-SM-25KG-01'),
      (?, 'LOT-RICE-2026-B2', 'Royal Heritage Aged Basmati Rice (50kg Bag)', 'HEAD_RICE', '1121 Basmati', 'Finished Goods Godown 2', 'STACK-B04', 50.0, 600, 300.0, 'JUTE_EXPORT_BAG', '2026-11-19', 'QR-STA-BM-50KG-02')
  `, [tenantId, tenantId]);

  // 6. By-Product Stocks
  execute(`
    INSERT INTO by_product_stocks (
      tenant_id, product_name, category, current_stock_qtl, current_bags,
      rate_per_qtl, oil_content_pct, godown_location, last_updated
    ) VALUES 
      (?, 'De-Oiled Rice Bran', 'BRAN', 185.0, 370, 2850.0, 19.5, 'Bran Shed #1', '2026-11-20'),
      (?, 'Boiler Rice Husk', 'HUSK', 320.0, 0, 420.0, 0.0, 'Boiler Husk Bunker', '2026-11-20'),
      (?, 'Zero Broken Rice (Pin Broken)', 'BROKEN', 95.0, 190, 1950.0, 0.0, 'By-Products Yard 3', '2026-11-20')
  `, [tenantId, tenantId, tenantId]);

  // 7. Custom Milling Orders (CMR)
  execute(`
    INSERT INTO custom_milling_orders (
      tenant_id, job_no, customer_name, party_type, state, received_paddy_qtl,
      received_bags, agreed_outturn_ratio_pct, expected_rice_qtl, delivered_rice_qtl,
      pending_delivery_qtl, milling_charge_per_qtl, total_bill_amount, payment_status, job_status
    ) VALUES 
      (?, 'CMR-TS-2026-001', 'Telangana Civil Supplies Corporation (Suryapet)', 'GOVT_CIVIL_SUPPLIES', 'Telangana', 1000.0, 2000, 67.0, 670.0, 450.0, 220.0, 25.0, 25000.0, 'PARTIAL', 'PROCESSING')
  `, [tenantId]);

  // 8. Sales Dispatch Invoices
  execute(`
    INSERT INTO sales_dispatch_invoices (
      tenant_id, invoice_no, date, buyer_name, buyer_state, buyer_gstin,
      item_description, variety, total_bags, bag_size_kg, total_weight_qtl,
      rate_per_qtl, subtotal, gst_rate_pct, gst_amount, grand_total,
      vehicle_no, driver_name, eway_bill_no, gate_pass_no, payment_status
    ) VALUES 
      (?, 'INV-2026-0512', '2026-11-20', 'Metro Cash & Carry India Pvt Ltd (Bengaluru)', 'Karnataka', '29AAACM1234A1ZP', 'Sri Thirumala 1121 Pusa Basmati Aged (50kg)', '1121 Basmati', 300, 50.0, 150.0, 8200.0, 1230000.0, 5.0, 61500.0, 1291500.0, 'KA 01 AF 4920', 'Shankar Gowda', '241098234512', 'GP-2026-881', 'PAID')
  `, [tenantId]);

  // 9. Bardana Ledger Entries
  execute(`
    INSERT INTO bardana_ledger_entries (
      tenant_id, entry_date, bag_type, transaction_type, quantity_bags,
      party_or_supplier, rate_per_bag, total_value, balance_stock_bags, remarks
    ) VALUES 
      (?, '2026-11-20', 'NEW_HDPE_25KG', 'INWARD_PURCHASE', 5000, 'Shree Balaji PolyPack', 14.5, 72500.0, 5000, 'New printed HDPE bags')
  `, [tenantId]);

  // 10. Financial Ledger Vouchers
  execute(`
    INSERT INTO finance_ledger_vouchers (
      tenant_id, voucher_no, date, voucher_type, account_head, party_name,
      payment_mode, reference_no, amount, narration
    ) VALUES 
      (?, 'VOU-2026-0301', '2026-11-20', 'PAYMENT', 'FARMER_PAYMENT', 'Rajeshwar Reddy (Farmer)', 'NEFT_RTGS', 'UTR982348123', 350000.0, 'Paddy purchase payment')
  `, [tenantId]);

  // 11. Machinery Maintenance Records
  execute(`
    INSERT INTO machinery_maintenance_records (
      tenant_id, equipment_name, machine_tag, maintenance_type, service_date,
      operating_hours, parts_replaced, technician_name, cost, next_service_due_hours, status
    ) VALUES 
      (?, 'Pneumatic Rubber Roll De-Husker #1', 'RRL-01', 'RUBBER_ROLL_CHANGE', '2026-11-18', 92.0, 'Pair of 10" Heat-Resistant Rubber Rolls', 'S. N. Murthy', 6800.0, 100.0, 'SERVICED')
  `, [tenantId]);

  // 12. Mill System Configurations
  execute(`
    INSERT OR REPLACE INTO mill_system_configurations (
      tenant_id, company_name, short_code, state, district, address,
      fssai_license, factory_license, gstin, pan_no, weighbridge_com_port,
      weighbridge_baud_rate, default_msp_rate_per_qtl, standard_moisture_limit_pct,
      mandi_cess_pct, backup_frequency, anti_piracy_license_status
    ) VALUES 
      (?, ?, ?, 'Telangana', 'Suryapet', 'Industrial Area, Mill Bypass Road', '10020042001982', 'AP-IND-2024-9981', '36AAACS1429B1Z8', 'AAACS1429B', 'COM1', 9600, 2320.0, 14.0, 1.0, 'DAILY', 'ACTIVE_LOCKED')
  `, [tenantId, companyName, companyCode]);
}

export function runSeed() {
  console.log('--- Initializing Database & Running Seed ---');
  initDatabase();
  ensureZippyAdmin();

  // Check if primary tenant already exists
  let tenant1 = queryOne('SELECT id, name, code FROM companies WHERE code = ?', ['SWARNA01']);
  let t1Id;

  if (!tenant1) {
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

    tenant1 = queryOne('SELECT id, name, code FROM companies WHERE code = ?', ['SWARNA01']);
    t1Id = tenant1.id;

    // Create Users for Tenant 1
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

    // Create Godowns for Tenant 1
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

    // Create Paddy Varieties for Tenant 1
    execute(`
      INSERT INTO paddy_varieties (tenant_id, name, code, category, standard_moisture_pct, expected_head_rice_yield_pct)
      VALUES 
        (?, 'BPT 5204 (Samba Mahsuri)', 'BPT-5204', 'RAW', 14.0, 67.0),
        (?, 'RNR 15048 (Telangana Sona)', 'RNR-15048', 'RAW', 14.0, 68.0),
        (?, 'IR-64 (Parboiled Grade)', 'IR-64', 'BOILED', 14.5, 69.5)
    `, [t1Id, t1Id, t1Id]);

    const varBpt = queryOne('SELECT id FROM paddy_varieties WHERE tenant_id = ? AND code = ?', [t1Id, 'BPT-5204']);

    // Create Farmers & Suppliers for Tenant 1
    execute(`
      INSERT INTO farmers_suppliers (tenant_id, code, name, party_type, village, mandal, district, phone, opening_balance, current_balance)
      VALUES 
        (?, 'FRM-001', 'M. Anjaiah', 'FARMER', 'Thimmapur', 'Manakondur', 'Karimnagar', '+91 99881 12233', 0, 906625.00),
        (?, 'TRD-002', 'Goud Agro Traders', 'TRADER', 'Gangadhara', 'Gangadhara', 'Karimnagar', '+91 99884 45566', 0, 0.00)
    `, [t1Id, t1Id]);

    const farmer1 = queryOne('SELECT id FROM farmers_suppliers WHERE tenant_id = ? AND code = ?', [t1Id, 'FRM-001']);

    // Create Customers for Tenant 1
    execute(`
      INSERT INTO customers (tenant_id, code, name, business_name, customer_type, phone, email, address, supports_custom_milling, current_balance)
      VALUES 
        (?, 'CUST-001', 'Sri Balaji Wholesale Grocers', 'Sri Balaji Enterprises', 'WHOLESALE_BUYER', '+91 94401 23456', 'balaji@gmail.com', 'Market Yard, Hyderabad', 0, 260000.00),
        (?, 'CUST-002', 'Kisan Rice Aggregator FPO', 'Kisan FPO Ltd', 'CUSTOM_MILLING_PARTY', '+91 94408 78901', 'kisanfpo@gmail.com', 'Choppadandi Road, Karimnagar', 1, 36000.00)
    `, [t1Id, t1Id]);

    const custBuyer = queryOne('SELECT id FROM customers WHERE tenant_id = ? AND code = ?', [t1Id, 'CUST-001']);
    const custMilling = queryOne('SELECT id FROM customers WHERE tenant_id = ? AND code = ?', [t1Id, 'CUST-002']);

    // Create Inventory Lots
    execute(`
      INSERT INTO inventory_lots (tenant_id, lot_number, ownership_type, customer_id, item_category, item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl, bag_count, source_type)
      VALUES 
        (?, 'LOT-OWN-PADDY-01', 'OWN', NULL, 'PADDY', ?, ?, 2000.00, 1600.00, 3200, 'PURCHASE'),
        (?, 'LOT-OWN-RICE-01', 'OWN', NULL, 'RAW_RICE', ?, ?, 950.00, 750.00, 1500, 'PRODUCTION_YIELD'),
        (?, 'LOT-OWN-BRAN-01', 'OWN', NULL, 'BRAN', NULL, ?, 180.00, 180.00, 360, 'PRODUCTION_YIELD'),
        (?, 'LOT-CUST-PADDY-01', 'CUSTOMER_OWNED', ?, 'PADDY', ?, ?, 800.00, 500.00, 1000, 'CUSTOM_INTAKE')
    `, [
      t1Id, varBpt.id, gdn1.id,
      t1Id, varBpt.id, gdn2.id,
      t1Id, gdn3.id,
      t1Id, custMilling.id, varBpt.id, gdn1.id
    ]);

    // Create Purchase Record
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

    // Create Production Batch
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

    // Create Custom Milling Job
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

    // Create Sales Order
    execute(`
      INSERT INTO sales_orders (
        tenant_id, invoice_no, order_date, customer_id, subtotal_amount, grand_total,
        paid_amount, balance_amount, payment_status, dispatch_status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      t1Id, 'INV-2025-001', '2025-02-17', custBuyer.id, 760000.00, 760000.00,
      500000.00, 260000.00, 'PARTIALLY_PAID', 'DISPATCHED', ownerUser.id
    ]);
  } else {
    t1Id = tenant1.id;
  }

  // 2. Tenant 2: Kaveri Rice Industries
  let tenant2 = queryOne('SELECT id FROM companies WHERE code = ?', ['KAVERI02']);
  let t2Id;

  if (!tenant2) {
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

    tenant2 = queryOne('SELECT id FROM companies WHERE code = ?', ['KAVERI02']);
    t2Id = tenant2.id;
    const t2PasswordHash = hashPassword('kaveri123');

    execute(`
      INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [t2Id, 'S. Venkat Kaveri', 'owner@kaveririce.com', 'owner@kaveririce.com', t2PasswordHash, 'OWNER', '+91 94411 99887']);

    execute(`
      INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location)
      VALUES (?, 'Kaveri Silo Alpha', 'KAV-01', 'PADDY', 12000, 'Main Yard')
    `, [t2Id]);
  } else {
    t2Id = tenant2.id;
  }

  // Now seed all 12 operational modules for Tenant 1
  seedOperationsForTenant(t1Id, 'Swarna Agro Mills Ltd', 'SWARNA01');

  // Also seed Tenant 2 operational modules with unique distinct data
  const existingT2Quality = queryOne('SELECT id FROM quality_inspections WHERE tenant_id = ?', [t2Id]);
  if (!existingT2Quality) {
    execute(`
      INSERT INTO quality_inspections (
        tenant_id, sample_no, inspection_date, party_name, vehicle_no, paddy_variety,
        moisture_pct, grain_length_mm, broken_pct, foreign_matter_pct, green_chalky_pct,
        predicted_head_rice_yield_pct, grade_status, inspector_name, remarks
      ) VALUES 
        (?, 'KAV-LAB-001', '2026-11-20', 'Rao Brothers Farm (Rajahmundry)', 'AP 05 AB 1122', 'IR-64', 14.2, 6.2, 4.0, 1.0, 3.0, 66.0, 'COMMON', 'T. Ravi', 'Kaveri internal intake')
    `, [t2Id]);

    execute(`
      INSERT OR REPLACE INTO mill_system_configurations (
        tenant_id, company_name, short_code, state, district, address,
        fssai_license, factory_license, gstin, pan_no, weighbridge_com_port,
        weighbridge_baud_rate, default_msp_rate_per_qtl, standard_moisture_limit_pct,
        mandi_cess_pct, backup_frequency, anti_piracy_license_status
      ) VALUES 
        (?, 'Kaveri Rice Processing Industries', 'KAVERI02', 'Andhra Pradesh', 'East Godavari', 'Godavari Basin Industrial Hub', '10020042008899', 'AP-FAC-2024-7711', '37AABCK9901M1Z1', 'AABCK9901M', 'COM2', 9600, 2320.0, 14.0, 1.0, 'DAILY', 'ACTIVE_LOCKED')
    `, [t2Id]);
  }

  console.log('--- Seed Completed Successfully! ---');
  console.log(`Tenant 1: Swarna Agro Mills Ltd (ID: ${t1Id}) | Login: admin@swarnaagro.com / admin123`);
  console.log(`Tenant 2: Kaveri Rice Processing Industries (ID: ${t2Id}) | Login: owner@kaveririce.com / kaveri123`);
}

// Run if called directly
if (process.argv[1]?.endsWith('seed.js')) {
  runSeed();
}
