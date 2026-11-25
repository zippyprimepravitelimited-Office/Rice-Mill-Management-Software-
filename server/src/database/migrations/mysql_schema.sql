-- ====================================================================
-- RICE MILL ENTERPRISE MANAGEMENT SYSTEM (ERP MVP 1.0)
-- COMPLETE PRODUCTION DATABASE SCHEMA (MYSQL / MARIADB DIALECT)
-- ====================================================================

-- 1. COMPANIES / TENANTS
CREATE TABLE IF NOT EXISTS companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    business_type VARCHAR(50) DEFAULT 'OWN_AND_CUSTOM',
    owner_name VARCHAR(150),
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    address TEXT NOT NULL,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    pincode VARCHAR(20),
    gstin VARCHAR(20),
    pan_no VARCHAR(20),
    logo_url TEXT,
    currency VARCHAR(10) DEFAULT 'INR',
    weight_unit VARCHAR(10) DEFAULT 'QTL',
    settings_json JSON,
    is_active TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. USERS & ROLES
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(30),
    is_active TINYINT DEFAULT 1,
    last_login TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_username (tenant_id, username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    entity_name VARCHAR(100) NOT NULL,
    entity_id INT NULL,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. PADDY VARIETIES
CREATE TABLE IF NOT EXISTS paddy_varieties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    category VARCHAR(50) DEFAULT 'BOTH',
    standard_moisture_pct DECIMAL(5, 2) DEFAULT 14.00,
    expected_head_rice_yield_pct DECIMAL(5, 2) DEFAULT 66.00,
    is_active TINYINT DEFAULT 1,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_variety_name (tenant_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. GODOWNS / SILOS
CREATE TABLE IF NOT EXISTS godowns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    storage_type VARCHAR(50) DEFAULT 'GENERAL',
    capacity_quintals DECIMAL(12, 2) DEFAULT 0.00,
    location VARCHAR(200),
    in_charge_person VARCHAR(150),
    is_active TINYINT DEFAULT 1,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_godown_name (tenant_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. FARMERS & SUPPLIERS (MODULE 1)
CREATE TABLE IF NOT EXISTS farmers_suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    code VARCHAR(50),
    name VARCHAR(150) NOT NULL,
    party_type VARCHAR(50) DEFAULT 'FARMER',
    village VARCHAR(100),
    mandal VARCHAR(100),
    district VARCHAR(100),
    phone VARCHAR(30) NOT NULL,
    bank_name VARCHAR(150),
    bank_account_no VARCHAR(50),
    ifsc_code VARCHAR(30),
    pan_or_aadhar VARCHAR(50),
    opening_balance DECIMAL(12, 2) DEFAULT 0.00,
    current_balance DECIMAL(12, 2) DEFAULT 0.00,
    is_active TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. CUSTOMERS & MILLING PARTIES (MODULE 2)
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    code VARCHAR(50),
    name VARCHAR(150) NOT NULL,
    business_name VARCHAR(200),
    customer_type VARCHAR(50) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    address TEXT,
    state VARCHAR(100),
    gstin VARCHAR(30),
    supports_custom_milling TINYINT DEFAULT 0,
    opening_balance DECIMAL(12, 2) DEFAULT 0.00,
    current_balance DECIMAL(12, 2) DEFAULT 0.00,
    is_active TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. DIGITAL WEIGHBRIDGE ENTRIES (MODULE 3)
CREATE TABLE IF NOT EXISTS weighbridge_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    ticket_no VARCHAR(50) NOT NULL,
    direction VARCHAR(20) NOT NULL,
    operation_type VARCHAR(50) NOT NULL,
    reference_id INT,
    vehicle_no VARCHAR(30) NOT NULL,
    driver_name VARCHAR(100),
    driver_phone VARCHAR(30),
    gross_weight_kg DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    tare_weight_kg DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    net_weight_kg DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    net_weight_qtl DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    first_weight_type VARCHAR(20) NOT NULL,
    first_weight_time TIMESTAMP NOT NULL,
    second_weight_time TIMESTAMP NULL DEFAULT NULL,
    operator_id INT,
    remarks TEXT,
    status VARCHAR(50) DEFAULT 'PENDING_SECOND_WEIGHT',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (operator_id) REFERENCES users(id),
    UNIQUE KEY uq_tenant_weighbridge_ticket (tenant_id, ticket_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. INVENTORY LOTS
CREATE TABLE IF NOT EXISTS inventory_lots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    lot_number VARCHAR(100) NOT NULL,
    ownership_type VARCHAR(50) NOT NULL,
    customer_id INT NULL,
    item_category VARCHAR(50) NOT NULL,
    item_variety_id INT NULL,
    godown_id INT NOT NULL,
    initial_quantity_qtl DECIMAL(12, 2) NOT NULL,
    available_quantity_qtl DECIMAL(12, 2) NOT NULL,
    bag_count INT NOT NULL DEFAULT 0,
    source_type VARCHAR(50) NOT NULL,
    source_ref_id INT,
    lot_status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (godown_id) REFERENCES godowns(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    UNIQUE KEY uq_tenant_lot_number (tenant_id, lot_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. PADDY PROCUREMENT (MODULE 4)
CREATE TABLE IF NOT EXISTS paddy_purchases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    purchase_no VARCHAR(50) NOT NULL,
    purchase_date DATE NOT NULL,
    supplier_id INT NOT NULL,
    paddy_variety_id INT NOT NULL,
    godown_id INT NOT NULL,
    weighbridge_ticket_id INT NULL,
    vehicle_no VARCHAR(30) NOT NULL,
    bag_type VARCHAR(50) DEFAULT 'GUNNY_BAG',
    total_bags INT NOT NULL DEFAULT 0,
    gross_weight_qtl DECIMAL(12, 2) NOT NULL,
    tare_weight_qtl DECIMAL(12, 2) NOT NULL,
    net_weight_qtl DECIMAL(12, 2) NOT NULL,
    moisture_pct DECIMAL(5, 2) NOT NULL DEFAULT 14.00,
    moisture_deduction_qtl DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    foreign_matter_deduction_qtl DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    billable_weight_qtl DECIMAL(12, 2) NOT NULL,
    rate_per_qtl DECIMAL(12, 2) NOT NULL,
    gross_amount DECIMAL(12, 2) NOT NULL,
    transport_charges DECIMAL(12, 2) DEFAULT 0.00,
    hamali_charges DECIMAL(12, 2) DEFAULT 0.00,
    other_deductions DECIMAL(12, 2) DEFAULT 0.00,
    net_payable_amount DECIMAL(12, 2) NOT NULL,
    advance_paid DECIMAL(12, 2) DEFAULT 0.00,
    balance_amount DECIMAL(12, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'UNPAID',
    approval_status VARCHAR(50) DEFAULT 'APPROVED',
    inventory_lot_created TINYINT DEFAULT 0,
    created_by INT NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES farmers_suppliers(id),
    FOREIGN KEY (paddy_variety_id) REFERENCES paddy_varieties(id),
    FOREIGN KEY (godown_id) REFERENCES godowns(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    UNIQUE KEY uq_tenant_purchase_no (tenant_id, purchase_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. QUALITY LAB & GRADING (MODULE 5)
CREATE TABLE IF NOT EXISTS quality_inspections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    sample_no VARCHAR(50) NOT NULL,
    inspection_date DATE NOT NULL,
    party_name VARCHAR(150) NOT NULL,
    vehicle_no VARCHAR(30),
    paddy_variety VARCHAR(100) NOT NULL,
    moisture_pct DECIMAL(5, 2) NOT NULL,
    grain_length_mm DECIMAL(5, 2) NOT NULL,
    broken_pct DECIMAL(5, 2) NOT NULL,
    foreign_matter_pct DECIMAL(5, 2) NOT NULL,
    green_chalky_pct DECIMAL(5, 2) NOT NULL,
    predicted_head_rice_yield_pct DECIMAL(5, 2) NOT NULL,
    grade_status VARCHAR(30) NOT NULL,
    inspector_name VARCHAR(100),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_quality_sample (tenant_id, sample_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. HYDROTHERMAL PARBOILING & DRYING (MODULE 6)
CREATE TABLE IF NOT EXISTS parboiling_batches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    batch_no VARCHAR(50) NOT NULL,
    start_time VARCHAR(50) NOT NULL,
    completion_time VARCHAR(50),
    soaking_vat_no VARCHAR(100) NOT NULL,
    paddy_variety VARCHAR(100) NOT NULL,
    input_qtl DECIMAL(12, 2) NOT NULL,
    process_type VARCHAR(50) NOT NULL,
    boiler_steam_pressure_bar DECIMAL(5, 2) NOT NULL,
    initial_moisture_pct DECIMAL(5, 2) NOT NULL,
    final_moisture_pct DECIMAL(5, 2) NOT NULL,
    dryer_column_no VARCHAR(100) NOT NULL,
    husk_fuel_used_kg DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    operator_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_parboil_batch (tenant_id, batch_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. MILLING & EMERY WHITENING (MODULE 7)
CREATE TABLE IF NOT EXISTS milling_runs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    run_no VARCHAR(50) NOT NULL,
    run_date DATE NOT NULL,
    paddy_variety VARCHAR(100) NOT NULL,
    milling_line VARCHAR(100) NOT NULL,
    input_paddy_qtl DECIMAL(12, 2) NOT NULL,
    output_head_rice_qtl DECIMAL(12, 2) NOT NULL,
    output_broken_rice_qtl DECIMAL(12, 2) NOT NULL,
    output_bran_qtl DECIMAL(12, 2) NOT NULL,
    output_husk_qtl DECIMAL(12, 2) NOT NULL,
    head_rice_yield_pct DECIMAL(5, 2) NOT NULL,
    total_recovery_pct DECIMAL(5, 2) NOT NULL,
    polisher_mist_flow_lph DECIMAL(6, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    supervisor_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_milling_run (tenant_id, run_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 14. AI OPTICAL COLOR SORTING (MODULE 8)
CREATE TABLE IF NOT EXISTS color_sorting_runs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    batch_no VARCHAR(50) NOT NULL,
    run_date DATE NOT NULL,
    chute_channels_active INT NOT NULL,
    rice_grade VARCHAR(150) NOT NULL,
    input_feed_qtl DECIMAL(12, 2) NOT NULL,
    accepted_rice_qtl DECIMAL(12, 2) NOT NULL,
    rejected_defects_kg DECIMAL(12, 2) NOT NULL,
    purity_pct DECIMAL(5, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PASS_COMPLETE',
    operator_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_sortex_batch (tenant_id, batch_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 15. FINISHED GOODS & GODOWNS (MODULE 9)
CREATE TABLE IF NOT EXISTS finished_goods_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    lot_no VARCHAR(50) NOT NULL,
    item_name VARCHAR(200) NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    variety VARCHAR(100) NOT NULL,
    godown_name VARCHAR(150) NOT NULL,
    stack_no VARCHAR(50) NOT NULL,
    bag_size_kg DECIMAL(6, 2) NOT NULL,
    total_bags INT NOT NULL,
    total_weight_qtl DECIMAL(12, 2) NOT NULL,
    packaging_type VARCHAR(50) NOT NULL,
    manufacture_date DATE NOT NULL,
    qr_code_ref VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_finished_lot (tenant_id, lot_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 16. BY-PRODUCT RECOVERY (MODULE 10)
CREATE TABLE IF NOT EXISTS by_product_stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    current_stock_qtl DECIMAL(12, 2) NOT NULL,
    current_bags INT NOT NULL DEFAULT 0,
    rate_per_qtl DECIMAL(12, 2) NOT NULL,
    oil_content_pct DECIMAL(5, 2) DEFAULT 0.00,
    godown_location VARCHAR(150) NOT NULL,
    last_updated DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_byproduct (tenant_id, product_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 17. CUSTOM MILLING ORDERS / CMR (MODULE 11)
CREATE TABLE IF NOT EXISTS custom_milling_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    job_no VARCHAR(50) NOT NULL,
    customer_name VARCHAR(200) NOT NULL,
    party_type VARCHAR(50) NOT NULL,
    state VARCHAR(100) NOT NULL,
    received_paddy_qtl DECIMAL(12, 2) NOT NULL,
    received_bags INT NOT NULL,
    agreed_outturn_ratio_pct DECIMAL(5, 2) NOT NULL,
    expected_rice_qtl DECIMAL(12, 2) NOT NULL,
    delivered_rice_qtl DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    pending_delivery_qtl DECIMAL(12, 2) NOT NULL,
    milling_charge_per_qtl DECIMAL(12, 2) NOT NULL,
    total_bill_amount DECIMAL(12, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'UNPAID',
    job_status VARCHAR(50) DEFAULT 'RECEIVED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_cmr_job (tenant_id, job_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 18. SALES & DISPATCH INVOICES / GATE PASS (MODULE 12)
CREATE TABLE IF NOT EXISTS sales_dispatch_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    invoice_no VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    buyer_name VARCHAR(200) NOT NULL,
    buyer_state VARCHAR(100) NOT NULL,
    buyer_gstin VARCHAR(30),
    item_description VARCHAR(255) NOT NULL,
    variety VARCHAR(100) NOT NULL,
    total_bags INT NOT NULL,
    bag_size_kg DECIMAL(6, 2) NOT NULL,
    total_weight_qtl DECIMAL(12, 2) NOT NULL,
    rate_per_qtl DECIMAL(12, 2) NOT NULL,
    subtotal DECIMAL(12, 2) NOT NULL,
    gst_rate_pct DECIMAL(5, 2) NOT NULL,
    gst_amount DECIMAL(12, 2) NOT NULL,
    grand_total DECIMAL(12, 2) NOT NULL,
    vehicle_no VARCHAR(30) NOT NULL,
    driver_name VARCHAR(100),
    eway_bill_no VARCHAR(50),
    gate_pass_no VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'PAID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_dispatch_inv (tenant_id, invoice_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 19. BARDANA / GUNNY BAGS LEDGER (MODULE 13)
CREATE TABLE IF NOT EXISTS bardana_ledger_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    entry_date DATE NOT NULL,
    bag_type VARCHAR(50) NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    quantity_bags INT NOT NULL,
    party_or_supplier VARCHAR(200) NOT NULL,
    rate_per_bag DECIMAL(10, 2) NOT NULL,
    total_value DECIMAL(12, 2) NOT NULL,
    balance_stock_bags INT NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 20. FINANCIAL LEDGER VOUCHERS (MODULE 14)
CREATE TABLE IF NOT EXISTS finance_ledger_vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    voucher_no VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    voucher_type VARCHAR(50) NOT NULL,
    account_head VARCHAR(100) NOT NULL,
    party_name VARCHAR(200) NOT NULL,
    payment_mode VARCHAR(50) NOT NULL,
    reference_no VARCHAR(100),
    amount DECIMAL(12, 2) NOT NULL,
    narration TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uq_tenant_voucher_no (tenant_id, voucher_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 21. MACHINERY MAINTENANCE RECORDS (MODULE 15)
CREATE TABLE IF NOT EXISTS machinery_maintenance_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    equipment_name VARCHAR(150) NOT NULL,
    machine_tag VARCHAR(50) NOT NULL,
    maintenance_type VARCHAR(100) NOT NULL,
    service_date DATE NOT NULL,
    operating_hours DECIMAL(10, 2) NOT NULL,
    parts_replaced TEXT,
    technician_name VARCHAR(150) NOT NULL,
    cost DECIMAL(12, 2) NOT NULL,
    next_service_due_hours DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'SERVICED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 22. MILL SYSTEM CONFIGURATIONS (MODULE 16)
CREATE TABLE IF NOT EXISTS mill_system_configurations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL UNIQUE,
    company_name VARCHAR(200) NOT NULL,
    short_code VARCHAR(50) NOT NULL,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    fssai_license VARCHAR(50) NOT NULL,
    factory_license VARCHAR(100) NOT NULL,
    gstin VARCHAR(30) NOT NULL,
    pan_no VARCHAR(30) NOT NULL,
    weighbridge_com_port VARCHAR(20) DEFAULT 'COM1',
    weighbridge_baud_rate INT DEFAULT 9600,
    default_msp_rate_per_qtl DECIMAL(10, 2) DEFAULT 2320.0,
    standard_moisture_limit_pct DECIMAL(5, 2) DEFAULT 14.0,
    mandi_cess_pct DECIMAL(5, 2) DEFAULT 1.0,
    backup_frequency VARCHAR(50) DEFAULT 'DAILY',
    anti_piracy_license_status VARCHAR(50) DEFAULT 'ACTIVE_LOCKED',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
