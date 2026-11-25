-- ====================================================================
-- RICE MILL ENTERPRISE MANAGEMENT SYSTEM (ERP MVP 1.0)
-- COMPLETE PRODUCTION DATABASE SCHEMA (POSTGRESQL DIALECT)
-- ====================================================================

-- 1. COMPANIES / TENANTS
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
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
    settings_json JSONB,
    is_active SMALLINT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS & ROLES
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(30),
    is_active SMALLINT DEFAULT 1,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_username UNIQUE (tenant_id, username)
);

-- 3. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_name VARCHAR(100) NOT NULL,
    entity_id INTEGER,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. PADDY VARIETIES MASTER (ALL-INDIA VARIETIES)
CREATE TABLE IF NOT EXISTS paddy_varieties (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    category VARCHAR(50) DEFAULT 'BOTH',
    standard_moisture_pct NUMERIC(5, 2) DEFAULT 14.00,
    expected_head_rice_yield_pct NUMERIC(5, 2) DEFAULT 66.00,
    is_active SMALLINT DEFAULT 1,
    CONSTRAINT uq_tenant_variety_name UNIQUE (tenant_id, name)
);

-- 5. GODOWNS / SILOS / STORAGE LOCATIONS
CREATE TABLE IF NOT EXISTS godowns (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    storage_type VARCHAR(50) DEFAULT 'GENERAL',
    capacity_quintals NUMERIC(12, 2) DEFAULT 0.00,
    location VARCHAR(200),
    in_charge_person VARCHAR(150),
    is_active SMALLINT DEFAULT 1,
    CONSTRAINT uq_tenant_godown_name UNIQUE (tenant_id, name)
);

-- 6. FARMERS & SUPPLIERS (MODULE 1)
CREATE TABLE IF NOT EXISTS farmers_suppliers (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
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
    opening_balance NUMERIC(12, 2) DEFAULT 0.00,
    current_balance NUMERIC(12, 2) DEFAULT 0.00,
    is_active SMALLINT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. CUSTOMERS & MILLING PARTIES (MODULE 2)
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(50),
    name VARCHAR(150) NOT NULL,
    business_name VARCHAR(200),
    customer_type VARCHAR(50) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    address TEXT,
    state VARCHAR(100),
    gstin VARCHAR(30),
    supports_custom_milling SMALLINT DEFAULT 0,
    opening_balance NUMERIC(12, 2) DEFAULT 0.00,
    current_balance NUMERIC(12, 2) DEFAULT 0.00,
    is_active SMALLINT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. DIGITAL WEIGHBRIDGE ENTRIES (MODULE 3)
CREATE TABLE IF NOT EXISTS weighbridge_entries (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    ticket_no VARCHAR(50) NOT NULL,
    direction VARCHAR(20) NOT NULL,
    operation_type VARCHAR(50) NOT NULL,
    reference_id INTEGER,
    vehicle_no VARCHAR(30) NOT NULL,
    driver_name VARCHAR(100),
    driver_phone VARCHAR(30),
    gross_weight_kg NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    tare_weight_kg NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    net_weight_kg NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    net_weight_qtl NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    first_weight_type VARCHAR(20) NOT NULL,
    first_weight_time TIMESTAMP WITH TIME ZONE NOT NULL,
    second_weight_time TIMESTAMP WITH TIME ZONE,
    operator_id INTEGER REFERENCES users(id),
    remarks TEXT,
    status VARCHAR(50) DEFAULT 'PENDING_SECOND_WEIGHT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_weighbridge_ticket UNIQUE (tenant_id, ticket_no)
);

-- 9. INVENTORY LOTS (PADDY / RICE / BY-PRODUCTS)
CREATE TABLE IF NOT EXISTS inventory_lots (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    lot_number VARCHAR(100) NOT NULL,
    ownership_type VARCHAR(50) NOT NULL,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    item_category VARCHAR(50) NOT NULL,
    item_variety_id INTEGER REFERENCES paddy_varieties(id) ON DELETE SET NULL,
    godown_id INTEGER NOT NULL REFERENCES godowns(id),
    initial_quantity_qtl NUMERIC(12, 2) NOT NULL,
    available_quantity_qtl NUMERIC(12, 2) NOT NULL,
    bag_count INTEGER NOT NULL DEFAULT 0,
    source_type VARCHAR(50) NOT NULL,
    source_ref_id INTEGER,
    lot_status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_lot_number UNIQUE (tenant_id, lot_number)
);

-- 10. PADDY PROCUREMENT & PURCHASES (MODULE 4)
CREATE TABLE IF NOT EXISTS paddy_purchases (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    purchase_no VARCHAR(50) NOT NULL,
    purchase_date DATE NOT NULL,
    supplier_id INTEGER NOT NULL REFERENCES farmers_suppliers(id),
    paddy_variety_id INTEGER NOT NULL REFERENCES paddy_varieties(id),
    godown_id INTEGER NOT NULL REFERENCES godowns(id),
    weighbridge_ticket_id INTEGER REFERENCES weighbridge_entries(id) ON DELETE SET NULL,
    vehicle_no VARCHAR(30) NOT NULL,
    bag_type VARCHAR(50) DEFAULT 'GUNNY_BAG',
    total_bags INTEGER NOT NULL DEFAULT 0,
    gross_weight_qtl NUMERIC(12, 2) NOT NULL,
    tare_weight_qtl NUMERIC(12, 2) NOT NULL,
    net_weight_qtl NUMERIC(12, 2) NOT NULL,
    moisture_pct NUMERIC(5, 2) NOT NULL DEFAULT 14.00,
    moisture_deduction_qtl NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    foreign_matter_deduction_qtl NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    billable_weight_qtl NUMERIC(12, 2) NOT NULL,
    rate_per_qtl NUMERIC(12, 2) NOT NULL,
    gross_amount NUMERIC(12, 2) NOT NULL,
    transport_charges NUMERIC(12, 2) DEFAULT 0.00,
    hamali_charges NUMERIC(12, 2) DEFAULT 0.00,
    other_deductions NUMERIC(12, 2) DEFAULT 0.00,
    net_payable_amount NUMERIC(12, 2) NOT NULL,
    advance_paid NUMERIC(12, 2) DEFAULT 0.00,
    balance_amount NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'UNPAID',
    approval_status VARCHAR(50) DEFAULT 'APPROVED',
    inventory_lot_created SMALLINT DEFAULT 0,
    created_by INTEGER NOT NULL REFERENCES users(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_purchase_no UNIQUE (tenant_id, purchase_no)
);

-- 11. QUALITY LAB & GRADING (MODULE 5)
CREATE TABLE IF NOT EXISTS quality_inspections (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    sample_no VARCHAR(50) NOT NULL,
    inspection_date DATE NOT NULL,
    party_name VARCHAR(150) NOT NULL,
    vehicle_no VARCHAR(30),
    paddy_variety VARCHAR(100) NOT NULL,
    moisture_pct NUMERIC(5, 2) NOT NULL,
    grain_length_mm NUMERIC(5, 2) NOT NULL,
    broken_pct NUMERIC(5, 2) NOT NULL,
    foreign_matter_pct NUMERIC(5, 2) NOT NULL,
    green_chalky_pct NUMERIC(5, 2) NOT NULL,
    predicted_head_rice_yield_pct NUMERIC(5, 2) NOT NULL,
    grade_status VARCHAR(30) NOT NULL,
    inspector_name VARCHAR(100),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_quality_sample UNIQUE (tenant_id, sample_no)
);

-- 12. HYDROTHERMAL PARBOILING & DRYING (MODULE 6)
CREATE TABLE IF NOT EXISTS parboiling_batches (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    batch_no VARCHAR(50) NOT NULL,
    start_time VARCHAR(50) NOT NULL,
    completion_time VARCHAR(50),
    soaking_vat_no VARCHAR(100) NOT NULL,
    paddy_variety VARCHAR(100) NOT NULL,
    input_qtl NUMERIC(12, 2) NOT NULL,
    process_type VARCHAR(50) NOT NULL,
    boiler_steam_pressure_bar NUMERIC(5, 2) NOT NULL,
    initial_moisture_pct NUMERIC(5, 2) NOT NULL,
    final_moisture_pct NUMERIC(5, 2) NOT NULL,
    dryer_column_no VARCHAR(100) NOT NULL,
    husk_fuel_used_kg NUMERIC(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    operator_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_parboil_batch UNIQUE (tenant_id, batch_no)
);

-- 13. MILLING & EMERY WHITENING (MODULE 7)
CREATE TABLE IF NOT EXISTS milling_runs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    run_no VARCHAR(50) NOT NULL,
    run_date DATE NOT NULL,
    paddy_variety VARCHAR(100) NOT NULL,
    milling_line VARCHAR(100) NOT NULL,
    input_paddy_qtl NUMERIC(12, 2) NOT NULL,
    output_head_rice_qtl NUMERIC(12, 2) NOT NULL,
    output_broken_rice_qtl NUMERIC(12, 2) NOT NULL,
    output_bran_qtl NUMERIC(12, 2) NOT NULL,
    output_husk_qtl NUMERIC(12, 2) NOT NULL,
    head_rice_yield_pct NUMERIC(5, 2) NOT NULL,
    total_recovery_pct NUMERIC(5, 2) NOT NULL,
    polisher_mist_flow_lph NUMERIC(6, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    supervisor_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_milling_run UNIQUE (tenant_id, run_no)
);

-- 14. AI OPTICAL COLOR SORTING (MODULE 8)
CREATE TABLE IF NOT EXISTS color_sorting_runs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    batch_no VARCHAR(50) NOT NULL,
    run_date DATE NOT NULL,
    chute_channels_active INTEGER NOT NULL,
    rice_grade VARCHAR(150) NOT NULL,
    input_feed_qtl NUMERIC(12, 2) NOT NULL,
    accepted_rice_qtl NUMERIC(12, 2) NOT NULL,
    rejected_defects_kg NUMERIC(12, 2) NOT NULL,
    purity_pct NUMERIC(5, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PASS_COMPLETE',
    operator_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_sortex_batch UNIQUE (tenant_id, batch_no)
);

-- 15. FINISHED GOODS & GODOWNS (MODULE 9)
CREATE TABLE IF NOT EXISTS finished_goods_inventory (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    lot_no VARCHAR(50) NOT NULL,
    item_name VARCHAR(200) NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    variety VARCHAR(100) NOT NULL,
    godown_name VARCHAR(150) NOT NULL,
    stack_no VARCHAR(50) NOT NULL,
    bag_size_kg NUMERIC(6, 2) NOT NULL,
    total_bags INTEGER NOT NULL,
    total_weight_qtl NUMERIC(12, 2) NOT NULL,
    packaging_type VARCHAR(50) NOT NULL,
    manufacture_date DATE NOT NULL,
    qr_code_ref VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_finished_lot UNIQUE (tenant_id, lot_no)
);

-- 16. BY-PRODUCT RECOVERY (MODULE 10)
CREATE TABLE IF NOT EXISTS by_product_stocks (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    current_stock_qtl NUMERIC(12, 2) NOT NULL,
    current_bags INTEGER NOT NULL DEFAULT 0,
    rate_per_qtl NUMERIC(12, 2) NOT NULL,
    oil_content_pct NUMERIC(5, 2) DEFAULT 0.00,
    godown_location VARCHAR(150) NOT NULL,
    last_updated DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_byproduct UNIQUE (tenant_id, product_name)
);

-- 17. CUSTOM MILLING ORDERS / CMR (MODULE 11)
CREATE TABLE IF NOT EXISTS custom_milling_orders (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    job_no VARCHAR(50) NOT NULL,
    customer_name VARCHAR(200) NOT NULL,
    party_type VARCHAR(50) NOT NULL,
    state VARCHAR(100) NOT NULL,
    received_paddy_qtl NUMERIC(12, 2) NOT NULL,
    received_bags INTEGER NOT NULL,
    agreed_outturn_ratio_pct NUMERIC(5, 2) NOT NULL,
    expected_rice_qtl NUMERIC(12, 2) NOT NULL,
    delivered_rice_qtl NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    pending_delivery_qtl NUMERIC(12, 2) NOT NULL,
    milling_charge_per_qtl NUMERIC(12, 2) NOT NULL,
    total_bill_amount NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'UNPAID',
    job_status VARCHAR(50) DEFAULT 'RECEIVED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_cmr_job UNIQUE (tenant_id, job_no)
);

-- 18. SALES & DISPATCH INVOICES / GATE PASS (MODULE 12)
CREATE TABLE IF NOT EXISTS sales_dispatch_invoices (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    invoice_no VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    buyer_name VARCHAR(200) NOT NULL,
    buyer_state VARCHAR(100) NOT NULL,
    buyer_gstin VARCHAR(30),
    item_description VARCHAR(255) NOT NULL,
    variety VARCHAR(100) NOT NULL,
    total_bags INTEGER NOT NULL,
    bag_size_kg NUMERIC(6, 2) NOT NULL,
    total_weight_qtl NUMERIC(12, 2) NOT NULL,
    rate_per_qtl NUMERIC(12, 2) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,
    gst_rate_pct NUMERIC(5, 2) NOT NULL,
    gst_amount NUMERIC(12, 2) NOT NULL,
    grand_total NUMERIC(12, 2) NOT NULL,
    vehicle_no VARCHAR(30) NOT NULL,
    driver_name VARCHAR(100),
    eway_bill_no VARCHAR(50),
    gate_pass_no VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'PAID',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_dispatch_inv UNIQUE (tenant_id, invoice_no)
);

-- 19. BARDANA / GUNNY BAGS LEDGER (MODULE 13)
CREATE TABLE IF NOT EXISTS bardana_ledger_entries (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    bag_type VARCHAR(50) NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    quantity_bags INTEGER NOT NULL,
    party_or_supplier VARCHAR(200) NOT NULL,
    rate_per_bag NUMERIC(10, 2) NOT NULL,
    total_value NUMERIC(12, 2) NOT NULL,
    balance_stock_bags INTEGER NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 20. FINANCIAL LEDGER VOUCHERS (MODULE 14)
CREATE TABLE IF NOT EXISTS finance_ledger_vouchers (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    voucher_no VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    voucher_type VARCHAR(50) NOT NULL,
    account_head VARCHAR(100) NOT NULL,
    party_name VARCHAR(200) NOT NULL,
    payment_mode VARCHAR(50) NOT NULL,
    reference_no VARCHAR(100),
    amount NUMERIC(12, 2) NOT NULL,
    narration TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_voucher_no UNIQUE (tenant_id, voucher_no)
);

-- 21. MACHINERY MAINTENANCE RECORDS (MODULE 15)
CREATE TABLE IF NOT EXISTS machinery_maintenance_records (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    equipment_name VARCHAR(150) NOT NULL,
    machine_tag VARCHAR(50) NOT NULL,
    maintenance_type VARCHAR(100) NOT NULL,
    service_date DATE NOT NULL,
    operating_hours NUMERIC(10, 2) NOT NULL,
    parts_replaced TEXT,
    technician_name VARCHAR(150) NOT NULL,
    cost NUMERIC(12, 2) NOT NULL,
    next_service_due_hours NUMERIC(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'SERVICED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 22. MILL SYSTEM CONFIGURATIONS (MODULE 16)
CREATE TABLE IF NOT EXISTS mill_system_configurations (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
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
    weighbridge_baud_rate INTEGER DEFAULT 9600,
    default_msp_rate_per_qtl NUMERIC(10, 2) DEFAULT 2320.0,
    standard_moisture_limit_pct NUMERIC(5, 2) DEFAULT 14.0,
    mandi_cess_pct NUMERIC(5, 2) DEFAULT 1.0,
    backup_frequency VARCHAR(50) DEFAULT 'DAILY',
    anti_piracy_license_status VARCHAR(50) DEFAULT 'ACTIVE_LOCKED',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- ENTERPRISE MULTI-TENANCY INDEXES (HIGH-THROUGHPUT SEARCH & ISOLATION)
-- ====================================================================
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
