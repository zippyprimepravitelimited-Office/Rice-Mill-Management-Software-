-- Rice Mill Management Software — SQLite Production Schema (Multi-Tenant ERP)

CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    business_type TEXT DEFAULT 'RICE_MILL',
    owner_name TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    state TEXT DEFAULT 'Telangana',
    district TEXT,
    pincode TEXT,
    gstin TEXT,
    pan_no TEXT,
    fssai_number TEXT,
    license_number TEXT,
    capacity_tph REAL DEFAULT 4.0,
    is_confirmed INTEGER DEFAULT 1,
    logo_url TEXT,
    currency TEXT DEFAULT 'INR',
    weight_unit TEXT DEFAULT 'QTL',
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'OWNER',
    phone TEXT,
    is_active INTEGER DEFAULT 1,
    has_registered_mill INTEGER DEFAULT 1,
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS paddy_varieties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    category TEXT DEFAULT 'RAW',
    standard_moisture_pct REAL DEFAULT 14.0,
    expected_head_rice_yield_pct REAL DEFAULT 67.0,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS godowns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    storage_type TEXT DEFAULT 'PADDY',
    capacity_quintals REAL DEFAULT 50000,
    location TEXT,
    in_charge_person TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS farmers_suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    code TEXT NOT NULL,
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
    opening_balance REAL DEFAULT 0.0,
    current_balance REAL DEFAULT 0.0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    business_name TEXT,
    customer_type TEXT DEFAULT 'WHOLESALER',
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    state TEXT DEFAULT 'Telangana',
    gstin TEXT,
    supports_custom_milling INTEGER DEFAULT 0,
    opening_balance REAL DEFAULT 0.0,
    current_balance REAL DEFAULT 0.0,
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
    gross_weight_kg REAL DEFAULT 0,
    tare_weight_kg REAL DEFAULT 0,
    net_weight_kg REAL DEFAULT 0,
    net_weight_qtl REAL DEFAULT 0,
    first_weight_type TEXT DEFAULT 'GROSS',
    first_weight_time DATETIME,
    second_weight_time DATETIME,
    operator_id INTEGER,
    remarks TEXT,
    status TEXT DEFAULT 'FIRST_WEIGHT_PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS inventory_lots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    lot_number TEXT NOT NULL,
    ownership_type TEXT NOT NULL DEFAULT 'OWN',
    customer_id INTEGER,
    item_category TEXT NOT NULL DEFAULT 'PADDY',
    item_variety_id INTEGER,
    godown_id INTEGER,
    initial_quantity_qtl REAL NOT NULL DEFAULT 0,
    available_quantity_qtl REAL NOT NULL DEFAULT 0,
    bag_count INTEGER DEFAULT 0,
    source_type TEXT DEFAULT 'PURCHASE',
    source_ref_id INTEGER,
    lot_status TEXT DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stock_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    lot_id INTEGER,
    godown_id INTEGER,
    transaction_type TEXT NOT NULL,
    quantity_qtl REAL NOT NULL,
    bags INTEGER DEFAULT 0,
    reference_module TEXT,
    reference_id INTEGER,
    operator_id INTEGER,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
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
    vehicle_no TEXT,
    bag_type TEXT DEFAULT 'JUTE',
    total_bags INTEGER DEFAULT 0,
    gross_weight_qtl REAL DEFAULT 0,
    tare_weight_qtl REAL DEFAULT 0,
    net_weight_qtl REAL NOT NULL,
    moisture_pct REAL DEFAULT 14.0,
    moisture_deduction_qtl REAL DEFAULT 0,
    foreign_matter_deduction_qtl REAL DEFAULT 0,
    billable_weight_qtl REAL NOT NULL,
    rate_per_qtl REAL NOT NULL,
    gross_amount REAL NOT NULL,
    transport_charges REAL DEFAULT 0,
    hamali_charges REAL DEFAULT 0,
    other_deductions REAL DEFAULT 0,
    net_payable_amount REAL NOT NULL,
    advance_paid REAL DEFAULT 0,
    balance_amount REAL NOT NULL,
    payment_status TEXT DEFAULT 'UNPAID',
    approval_status TEXT DEFAULT 'APPROVED',
    inventory_lot_created INTEGER DEFAULT 1,
    created_by INTEGER,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES farmers_suppliers(id)
);

CREATE TABLE IF NOT EXISTS quality_inspections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    sample_no TEXT NOT NULL,
    inspection_date DATE NOT NULL,
    party_name TEXT NOT NULL,
    vehicle_no TEXT,
    paddy_variety TEXT NOT NULL,
    moisture_pct REAL DEFAULT 14.0,
    grain_length_mm REAL DEFAULT 5.8,
    broken_pct REAL DEFAULT 1.5,
    foreign_matter_pct REAL DEFAULT 0.8,
    green_chalky_pct REAL DEFAULT 2.0,
    predicted_head_rice_yield_pct REAL DEFAULT 67.0,
    grade_status TEXT DEFAULT 'GRADE_A_PREMIUM',
    inspector_name TEXT,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS parboiling_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    batch_no TEXT NOT NULL,
    start_time TEXT NOT NULL,
    completion_time TEXT,
    soaking_vat_no TEXT,
    paddy_variety TEXT,
    input_qtl REAL NOT NULL,
    process_type TEXT DEFAULT 'PARBOILED_SINGLE_STEAM',
    boiler_steam_pressure_bar REAL DEFAULT 4.5,
    initial_moisture_pct REAL DEFAULT 15.5,
    final_moisture_pct REAL DEFAULT 13.8,
    dryer_column_no TEXT,
    husk_fuel_used_kg REAL DEFAULT 0,
    status TEXT DEFAULT 'DRYING',
    operator_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS milling_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    run_no TEXT NOT NULL,
    run_date DATE NOT NULL,
    paddy_variety TEXT NOT NULL,
    milling_line TEXT DEFAULT 'LINE_A_8TPH',
    input_paddy_qtl REAL NOT NULL,
    output_head_rice_qtl REAL NOT NULL,
    output_broken_rice_qtl REAL NOT NULL,
    output_bran_qtl REAL NOT NULL,
    output_husk_qtl REAL NOT NULL,
    head_rice_yield_pct REAL NOT NULL,
    total_recovery_pct REAL NOT NULL,
    polisher_mist_flow_lph REAL DEFAULT 12.5,
    status TEXT DEFAULT 'COMPLETED',
    supervisor_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS color_sorting_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    batch_no TEXT NOT NULL,
    run_date DATE NOT NULL,
    chute_channels_active INTEGER DEFAULT 8,
    rice_grade TEXT DEFAULT 'RAW_SONA_PREMIUM',
    input_feed_qtl REAL NOT NULL,
    accepted_rice_qtl REAL NOT NULL,
    rejected_defects_kg REAL NOT NULL,
    black_peck_rejection_pct REAL DEFAULT 0.12,
    chalky_grain_rejection_pct REAL DEFAULT 0.08,
    purity_pct REAL DEFAULT 99.8,
    status TEXT DEFAULT 'COMPLETED',
    operator_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS finished_goods_inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    lot_no TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_type TEXT DEFAULT 'HEAD_RICE',
    variety TEXT NOT NULL,
    godown_name TEXT NOT NULL,
    stack_no TEXT,
    bag_size_kg REAL DEFAULT 25.0,
    total_bags INTEGER NOT NULL,
    total_weight_qtl REAL NOT NULL,
    packaging_type TEXT DEFAULT 'PP_BAG',
    manufacture_date DATE,
    qr_code_ref TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS by_product_stocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    current_stock_qtl REAL DEFAULT 0,
    current_bags INTEGER DEFAULT 0,
    rate_per_qtl REAL DEFAULT 0,
    oil_content_pct REAL DEFAULT 0,
    godown_location TEXT,
    last_updated DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS by_product_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    quantity_qtl REAL NOT NULL,
    rate_per_qtl REAL NOT NULL,
    total_amount REAL NOT NULL,
    vehicle_no TEXT,
    sale_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS custom_milling_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    job_no TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    party_type TEXT DEFAULT 'FCI_GOVERNMENT',
    state TEXT DEFAULT 'Telangana',
    received_paddy_qtl REAL NOT NULL,
    received_bags INTEGER DEFAULT 0,
    agreed_outturn_ratio_pct REAL DEFAULT 67.0,
    expected_rice_qtl REAL NOT NULL,
    delivered_rice_qtl REAL DEFAULT 0,
    pending_delivery_qtl REAL NOT NULL,
    milling_charge_per_qtl REAL DEFAULT 150.0,
    total_bill_amount REAL DEFAULT 0,
    payment_status TEXT DEFAULT 'PENDING',
    job_status TEXT DEFAULT 'IN_MILLING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sales_dispatch_invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    invoice_no TEXT NOT NULL,
    date DATE NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_state TEXT DEFAULT 'Telangana',
    buyer_gstin TEXT,
    item_description TEXT NOT NULL,
    variety TEXT NOT NULL,
    total_bags INTEGER DEFAULT 0,
    bag_size_kg REAL DEFAULT 25.0,
    total_weight_qtl REAL NOT NULL,
    rate_per_qtl REAL NOT NULL,
    subtotal REAL NOT NULL,
    gst_rate_pct REAL DEFAULT 5.0,
    cgst_amount REAL DEFAULT 0,
    sgst_amount REAL DEFAULT 0,
    igst_amount REAL DEFAULT 0,
    gst_amount REAL DEFAULT 0,
    grand_total REAL NOT NULL,
    vehicle_no TEXT NOT NULL,
    driver_name TEXT,
    eway_bill_no TEXT,
    gate_pass_no TEXT,
    payment_status TEXT DEFAULT 'PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bardana_ledger_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    entry_date DATE NOT NULL,
    bag_type TEXT DEFAULT 'HDPE_NEW_50KG',
    transaction_type TEXT DEFAULT 'PURCHASE_IN',
    quantity_bags INTEGER NOT NULL,
    party_or_supplier TEXT,
    rate_per_bag REAL DEFAULT 22.5,
    total_value REAL DEFAULT 0,
    balance_stock_bags INTEGER DEFAULT 0,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS finance_ledger_vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    voucher_no TEXT NOT NULL,
    date DATE NOT NULL,
    voucher_type TEXT NOT NULL,
    account_head TEXT NOT NULL,
    party_name TEXT NOT NULL,
    payment_mode TEXT DEFAULT 'RTGS_NEFT',
    reference_no TEXT,
    amount REAL NOT NULL,
    narration TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS machinery_maintenance_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    equipment_name TEXT NOT NULL,
    machine_tag TEXT,
    maintenance_type TEXT DEFAULT 'PREVENTIVE_SERVICE',
    service_date DATE NOT NULL,
    operating_hours REAL DEFAULT 0,
    parts_replaced TEXT,
    technician_name TEXT,
    cost REAL DEFAULT 0,
    next_service_due_hours REAL DEFAULT 500,
    status TEXT DEFAULT 'COMPLETED',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS mill_system_configurations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL UNIQUE,
    company_name TEXT,
    short_code TEXT,
    state TEXT DEFAULT 'Telangana',
    district TEXT,
    address TEXT,
    fssai_license TEXT,
    factory_license TEXT,
    gstin TEXT,
    pan_no TEXT,
    weighbridge_com_port TEXT DEFAULT 'COM3',
    weighbridge_baud_rate INTEGER DEFAULT 9600,
    default_msp_rate_per_qtl REAL DEFAULT 2320.0,
    standard_moisture_limit_pct REAL DEFAULT 14.0,
    mandi_cess_pct REAL DEFAULT 1.0,
    backup_frequency TEXT DEFAULT 'DAILY_AUTO_CLOUD',
    anti_piracy_license_status TEXT DEFAULT 'VERIFIED_ACTIVE',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES companies(id) ON DELETE CASCADE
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

CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_farmers_tenant ON farmers_suppliers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_customers_tenant ON customers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_wb_tenant ON weighbridge_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_purchases_tenant ON paddy_purchases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_lots_tenant ON inventory_lots(tenant_id);
CREATE INDEX IF NOT EXISTS idx_qlab_tenant ON quality_inspections(tenant_id);
CREATE INDEX IF NOT EXISTS idx_milling_tenant ON milling_runs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sales_tenant ON sales_dispatch_invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_finance_tenant ON finance_ledger_vouchers(tenant_id);
