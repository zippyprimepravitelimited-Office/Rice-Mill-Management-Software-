-- ============================================================================
-- RICE MILL MANAGEMENT SYSTEM (MVP 1.0)
-- Production Relational Database Schema (MySQL 8.0+ / MariaDB)
-- Multi-Tenant Architecture with Strict Tenant Isolation (tenant_id)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `rice_mill_erp` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `rice_mill_erp`;

-- ----------------------------------------------------------------------------
-- 1. COMPANIES & TENANT SETTINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `companies` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `business_type` ENUM('OWN_AND_CUSTOM', 'OWN_ONLY', 'CUSTOM_ONLY') DEFAULT 'OWN_AND_CUSTOM',
  `owner_name` VARCHAR(100) NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(100) NULL,
  `address` TEXT NOT NULL,
  `state` VARCHAR(50) NOT NULL,
  `district` VARCHAR(50) NOT NULL,
  `pincode` VARCHAR(10) NULL,
  `gstin` VARCHAR(20) NULL,
  `pan_no` VARCHAR(20) NULL,
  `logo_url` VARCHAR(255) NULL,
  `currency` VARCHAR(10) DEFAULT 'INR',
  `weight_unit` VARCHAR(10) DEFAULT 'QTL', -- Quintal as standard, also supports KG, MT
  `settings_json` JSON NULL, -- Configurable moisture scales, default milling charge, bag standard weight
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. USERS, ROLES & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('SUPER_ADMIN', 'OWNER', 'MILL_MANAGER', 'PURCHASE_OPERATOR', 'WEIGHBRIDGE_OPERATOR', 'PRODUCTION_SUPERVISOR', 'STOREKEEPER', 'ACCOUNTANT') NOT NULL,
  `phone` VARCHAR(20) NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `last_login` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_tenant_username` (`tenant_id`, `username`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `user_id` INT NULL,
  `action` VARCHAR(100) NOT NULL,
  `entity_name` VARCHAR(50) NOT NULL,
  `entity_id` INT NULL,
  `old_values` JSON NULL,
  `new_values` JSON NULL,
  `ip_address` VARCHAR(45) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. MASTER DATA (Varieties, Godowns, Suppliers, Customers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `paddy_varieties` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL, -- e.g., BPT 5204 (Samba Mahsuri), RNR 15048, HMT, 1010
  `code` VARCHAR(30) NULL,
  `category` ENUM('RAW', 'BOILED', 'BOTH') DEFAULT 'BOTH',
  `standard_moisture_pct` DECIMAL(5,2) DEFAULT 14.00,
  `expected_head_rice_yield_pct` DECIMAL(5,2) DEFAULT 66.00,
  `is_active` TINYINT(1) DEFAULT 1,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_tenant_variety` (`tenant_id`, `name`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `godowns` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL, -- e.g., Main Godown 1, Silo 2, Husk Yard
  `code` VARCHAR(30) NULL,
  `storage_type` ENUM('PADDY', 'RICE', 'BY_PRODUCTS', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
  `capacity_quintals` DECIMAL(12,2) DEFAULT 0.00,
  `location` VARCHAR(150) NULL,
  `in_charge_person` VARCHAR(100) NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_tenant_godown` (`tenant_id`, `name`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `farmers_suppliers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `code` VARCHAR(30) NULL,
  `name` VARCHAR(150) NOT NULL,
  `party_type` ENUM('FARMER', 'COMMISSION_AGENT', 'TRADER') DEFAULT 'FARMER',
  `village` VARCHAR(100) NULL,
  `mandal` VARCHAR(100) NULL,
  `district` VARCHAR(100) NULL,
  `phone` VARCHAR(20) NOT NULL,
  `bank_name` VARCHAR(100) NULL,
  `bank_account_no` VARCHAR(50) NULL,
  `ifsc_code` VARCHAR(20) NULL,
  `pan_or_aadhar` VARCHAR(20) NULL,
  `opening_balance` DECIMAL(12,2) DEFAULT 0.00, -- +ve payable by mill, -ve advance
  `current_balance` DECIMAL(12,2) DEFAULT 0.00,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `customers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `code` VARCHAR(30) NULL,
  `name` VARCHAR(150) NOT NULL,
  `business_name` VARCHAR(150) NULL,
  `customer_type` ENUM('WHOLESALE_BUYER', 'RETAILER', 'CUSTOM_MILLING_PARTY', 'EXPORTER') NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(100) NULL,
  `address` TEXT NULL,
  `state` VARCHAR(50) NULL,
  `gstin` VARCHAR(20) NULL,
  `supports_custom_milling` TINYINT(1) DEFAULT 0,
  `opening_balance` DECIMAL(12,2) DEFAULT 0.00,
  `current_balance` DECIMAL(12,2) DEFAULT 0.00,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. WEIGHBRIDGE OPERATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `weighbridge_entries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `ticket_no` VARCHAR(50) NOT NULL,
  `direction` ENUM('INWARD', 'OUTWARD') NOT NULL,
  `operation_type` ENUM('OWN_PURCHASE', 'CUSTOM_MILLING_INWARD', 'SALES_DISPATCH', 'CUSTOM_DELIVERY', 'OTHER') NOT NULL,
  `reference_id` INT NULL, -- links to purchase_id, custom_job_id, or dispatch_id
  `vehicle_no` VARCHAR(30) NOT NULL,
  `driver_name` VARCHAR(100) NULL,
  `driver_phone` VARCHAR(20) NULL,
  `gross_weight_kg` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `tare_weight_kg` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `net_weight_kg` DECIMAL(10,2) GENERATED ALWAYS AS (`gross_weight_kg` - `tare_weight_kg`) STORED,
  `net_weight_qtl` DECIMAL(10,2) GENERATED ALWAYS AS ((`gross_weight_kg` - `tare_weight_kg`) / 100.0) STORED,
  `first_weight_type` ENUM('GROSS', 'TARE') NOT NULL,
  `first_weight_time` DATETIME NOT NULL,
  `second_weight_time` DATETIME NULL,
  `operator_id` INT NOT NULL,
  `remarks` TEXT NULL,
  `status` ENUM('PENDING_SECOND_WEIGHT', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING_SECOND_WEIGHT',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`operator_id`) REFERENCES `users`(`id`),
  UNIQUE KEY `uk_tenant_ticket` (`tenant_id`, `ticket_no`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. OWN PADDY PURCHASES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `paddy_purchases` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `purchase_no` VARCHAR(50) NOT NULL,
  `purchase_date` DATE NOT NULL,
  `supplier_id` INT NOT NULL,
  `paddy_variety_id` INT NOT NULL,
  `godown_id` INT NOT NULL,
  `weighbridge_ticket_id` INT NULL,
  `vehicle_no` VARCHAR(30) NOT NULL,
  `bag_type` ENUM('GUNNY_BAG', 'PLASTIC_BAG', 'BULK_LOOSE') DEFAULT 'GUNNY_BAG',
  `total_bags` INT NOT NULL DEFAULT 0,
  `gross_weight_qtl` DECIMAL(10,2) NOT NULL,
  `tare_weight_qtl` DECIMAL(10,2) NOT NULL,
  `net_weight_qtl` DECIMAL(10,2) NOT NULL,
  `moisture_pct` DECIMAL(5,2) NOT NULL DEFAULT 14.00,
  `moisture_deduction_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `foreign_matter_deduction_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `billable_weight_qtl` DECIMAL(10,2) NOT NULL,
  `rate_per_qtl` DECIMAL(10,2) NOT NULL,
  `gross_amount` DECIMAL(12,2) NOT NULL,
  `transport_charges` DECIMAL(10,2) DEFAULT 0.00,
  `hamali_charges` DECIMAL(10,2) DEFAULT 0.00,
  `other_deductions` DECIMAL(10,2) DEFAULT 0.00,
  `net_payable_amount` DECIMAL(12,2) NOT NULL,
  `advance_paid` DECIMAL(12,2) DEFAULT 0.00,
  `balance_amount` DECIMAL(12,2) NOT NULL,
  `payment_status` ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID') DEFAULT 'UNPAID',
  `approval_status` ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'APPROVED',
  `inventory_lot_created` TINYINT(1) DEFAULT 0,
  `created_by` INT NOT NULL,
  `remarks` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`supplier_id`) REFERENCES `farmers_suppliers`(`id`),
  FOREIGN KEY (`paddy_variety_id`) REFERENCES `paddy_varieties`(`id`),
  FOREIGN KEY (`godown_id`) REFERENCES `godowns`(`id`),
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
  UNIQUE KEY `uk_tenant_purchase_no` (`tenant_id`, `purchase_no`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. INVENTORY MANAGEMENT & LOTS (STRICT OWN vs CUSTOMER ISOLATION)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inventory_lots` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `lot_number` VARCHAR(50) NOT NULL,
  `ownership_type` ENUM('OWN', 'CUSTOMER_OWNED') NOT NULL,
  `customer_id` INT NULL, -- NULL for OWN; REQUIRED for CUSTOMER_OWNED
  `item_category` ENUM('PADDY', 'RAW_RICE', 'BOILED_RICE', 'BROKEN_RICE', 'BRAN', 'HUSK', 'PACKAGING') NOT NULL,
  `item_variety_id` INT NULL, -- links to paddy_varieties if applicable
  `godown_id` INT NOT NULL,
  `initial_quantity_qtl` DECIMAL(12,2) NOT NULL,
  `available_quantity_qtl` DECIMAL(12,2) NOT NULL,
  `bag_count` INT NOT NULL DEFAULT 0,
  `source_type` ENUM('PURCHASE', 'CUSTOM_INTAKE', 'PRODUCTION_YIELD', 'ADJUSTMENT') NOT NULL,
  `source_ref_id` INT NULL,
  `lot_status` ENUM('ACTIVE', 'EXHAUSTED', 'LOCKED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`godown_id`) REFERENCES `godowns`(`id`),
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`),
  UNIQUE KEY `uk_tenant_lot` (`tenant_id`, `lot_number`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `stock_transactions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `lot_id` INT NOT NULL,
  `godown_id` INT NOT NULL,
  `transaction_type` ENUM('INWARD', 'OUTWARD', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT_ADD', 'ADJUSTMENT_SUB') NOT NULL,
  `quantity_qtl` DECIMAL(10,2) NOT NULL,
  `bags` INT DEFAULT 0,
  `reference_module` ENUM('PURCHASE', 'WEIGHBRIDGE', 'PRODUCTION_INPUT', 'PRODUCTION_OUTPUT', 'CUSTOM_MILLING', 'SALES_DISPATCH', 'GODOWN_TRANSFER', 'PHYSICAL_VERIFICATION') NOT NULL,
  `reference_id` INT NOT NULL,
  `operator_id` INT NOT NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`lot_id`) REFERENCES `inventory_lots`(`id`),
  FOREIGN KEY (`godown_id`) REFERENCES `godowns`(`id`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. PRODUCTION & MILLING BATCHES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `production_batches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `batch_no` VARCHAR(50) NOT NULL,
  `batch_date` DATE NOT NULL,
  `shift` ENUM('DAY', 'NIGHT', 'GENERAL') DEFAULT 'DAY',
  `milling_type` ENUM('RAW_RICE_MILLING', 'STEAM_BOILED_MILLING') NOT NULL,
  `ownership_type` ENUM('OWN', 'CUSTOM') DEFAULT 'OWN',
  `input_paddy_lot_id` INT NOT NULL,
  `input_paddy_qtl` DECIMAL(10,2) NOT NULL,
  `input_bags` INT NOT NULL DEFAULT 0,
  -- Outputs
  `output_head_rice_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `output_broken_rice_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `output_bran_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `output_husk_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `process_loss_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `target_godown_rice_id` INT NOT NULL,
  `target_godown_byproducts_id` INT NOT NULL,
  -- Key Performance Ratios
  `head_rice_yield_pct` DECIMAL(5,2) GENERATED ALWAYS AS ((`output_head_rice_qtl` / `input_paddy_qtl`) * 100.0) STORED,
  `total_recovery_pct` DECIMAL(5,2) GENERATED ALWAYS AS (((`output_head_rice_qtl` + `output_broken_rice_qtl`) / `input_paddy_qtl`) * 100.0) STORED,
  `supervisor_id` INT NOT NULL,
  `milling_line_no` VARCHAR(30) DEFAULT 'Line 1',
  `status` ENUM('DRAFT', 'COMPLETED', 'VERIFIED') DEFAULT 'COMPLETED',
  `remarks` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`input_paddy_lot_id`) REFERENCES `inventory_lots`(`id`),
  FOREIGN KEY (`target_godown_rice_id`) REFERENCES `godowns`(`id`),
  FOREIGN KEY (`supervisor_id`) REFERENCES `users`(`id`),
  UNIQUE KEY `uk_tenant_batch` (`tenant_id`, `batch_no`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. CUSTOM MILLING OPERATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `custom_milling_jobs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `job_no` VARCHAR(50) NOT NULL,
  `customer_id` INT NOT NULL,
  `job_date` DATE NOT NULL,
  `variety_id` INT NOT NULL,
  `paddy_lot_id` INT NOT NULL, -- Isolated Customer Inventory Lot
  `received_paddy_qtl` DECIMAL(10,2) NOT NULL,
  `received_bags` INT NOT NULL,
  `agreed_yield_rate_pct` DECIMAL(5,2) DEFAULT 66.00,
  `expected_head_rice_qtl` DECIMAL(10,2) NOT NULL,
  `produced_head_rice_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `produced_broken_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `produced_bran_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `produced_husk_qtl` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `retained_byproduct_credit` DECIMAL(10,2) DEFAULT 0.00, -- Value if mill buys customer's bran/husk
  `milling_charge_per_qtl` DECIMAL(8,2) NOT NULL,
  `total_milling_charges` DECIMAL(10,2) NOT NULL,
  `tax_amount` DECIMAL(10,2) DEFAULT 0.00,
  `net_payable_charge` DECIMAL(10,2) NOT NULL,
  `delivered_rice_qtl` DECIMAL(10,2) DEFAULT 0.00,
  `pending_delivery_rice_qtl` DECIMAL(10,2) GENERATED ALWAYS AS (`produced_head_rice_qtl` - `delivered_rice_qtl`) STORED,
  `payment_status` ENUM('UNPAID', 'PARTIALLY_PAID', 'SETTLED') DEFAULT 'UNPAID',
  `job_status` ENUM('RECEIVED', 'IN_PROCESS', 'MILLED', 'DELIVERED', 'CLOSED') DEFAULT 'RECEIVED',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`),
  FOREIGN KEY (`paddy_lot_id`) REFERENCES `inventory_lots`(`id`),
  UNIQUE KEY `uk_tenant_custom_job` (`tenant_id`, `job_no`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. SALES & DISPATCH MANAGEMENT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sales_orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `invoice_no` VARCHAR(50) NOT NULL,
  `order_date` DATE NOT NULL,
  `customer_id` INT NOT NULL,
  `payment_terms` ENUM('CASH_AND_CARRY', 'CREDIT_7_DAYS', 'CREDIT_15_DAYS', 'CREDIT_30_DAYS') DEFAULT 'CASH_AND_CARRY',
  `subtotal_amount` DECIMAL(12,2) NOT NULL,
  `discount_amount` DECIMAL(10,2) DEFAULT 0.00,
  `cgst_amount` DECIMAL(10,2) DEFAULT 0.00,
  `sgst_amount` DECIMAL(10,2) DEFAULT 0.00,
  `igst_amount` DECIMAL(10,2) DEFAULT 0.00,
  `round_off` DECIMAL(5,2) DEFAULT 0.00,
  `grand_total` DECIMAL(12,2) NOT NULL,
  `paid_amount` DECIMAL(12,2) DEFAULT 0.00,
  `balance_amount` DECIMAL(12,2) NOT NULL,
  `payment_status` ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID') DEFAULT 'UNPAID',
  `dispatch_status` ENUM('PENDING', 'PARTIALLY_DISPATCHED', 'DISPATCHED') DEFAULT 'PENDING',
  `created_by` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`),
  UNIQUE KEY `uk_tenant_invoice` (`tenant_id`, `invoice_no`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `sales_order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `sales_order_id` INT NOT NULL,
  `lot_id` INT NOT NULL,
  `item_description` VARCHAR(150) NOT NULL,
  `bag_weight_kg` DECIMAL(6,2) DEFAULT 25.00, -- e.g. 25kg bag, 50kg bag
  `number_of_bags` INT NOT NULL,
  `quantity_qtl` DECIMAL(10,2) NOT NULL,
  `rate_per_qtl` DECIMAL(10,2) NOT NULL,
  `total_item_amount` DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`lot_id`) REFERENCES `inventory_lots`(`id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `dispatches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `dispatch_no` VARCHAR(50) NOT NULL,
  `dispatch_date` DATETIME NOT NULL,
  `sales_order_id` INT NOT NULL,
  `vehicle_no` VARCHAR(30) NOT NULL,
  `driver_name` VARCHAR(100) NULL,
  `driver_phone` VARCHAR(20) NULL,
  `total_dispatched_qtl` DECIMAL(10,2) NOT NULL,
  `total_bags` INT NOT NULL,
  `gate_pass_no` VARCHAR(50) NOT NULL,
  `weighbridge_ticket_id` INT NULL,
  `operator_id` INT NOT NULL,
  `status` ENUM('GATE_EXITED', 'DELIVERED', 'IN_TRANSIT') DEFAULT 'GATE_EXITED',
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders`(`id`),
  UNIQUE KEY `uk_tenant_dispatch` (`tenant_id`, `dispatch_no`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. ACCOUNTS, PAYMENTS & VOUCHER LEDGER
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `accounts_ledger` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` INT NOT NULL,
  `voucher_no` VARCHAR(50) NOT NULL,
  `voucher_date` DATE NOT NULL,
  `voucher_type` ENUM('SUPPLIER_PAYMENT', 'CUSTOMER_RECEIPT', 'CUSTOM_MILLING_CHARGE', 'DAILY_EXPENSE', 'CONTRA_TRANSFER') NOT NULL,
  `party_type` ENUM('SUPPLIER', 'CUSTOMER', 'EXPENSE_CATEGORY', 'INTERNAL_ACCOUNT') NOT NULL,
  `party_id` INT NOT NULL,
  `payment_mode` ENUM('CASH', 'BANK_NEFT_RTGS', 'CHEQUE', 'UPI') NOT NULL,
  `bank_reference_or_cheque_no` VARCHAR(100) NULL,
  `debit_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `credit_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `reference_module` ENUM('PURCHASE', 'SALES', 'CUSTOM_MILLING', 'EXPENSE') NULL,
  `reference_id` INT NULL,
  `narration` TEXT NULL,
  `recorded_by` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`recorded_by`) REFERENCES `users`(`id`),
  UNIQUE KEY `uk_tenant_voucher` (`tenant_id`, `voucher_no`)
) ENGINE=InnoDB;
