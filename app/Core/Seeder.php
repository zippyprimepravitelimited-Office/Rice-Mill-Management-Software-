<?php

declare(strict_types=1);

namespace App\Core;

final class Seeder
{
    private const ADMIN_HASH = '$2y$10$bNnmRDOouQyCdVUgYepkquyek99A9K58I1Szo2Lvw8CrSDA6z2LDy';
    private const DEMO1_HASH = '$2y$10$uyU4uiavQjJHEFr7VDboA.uNraBXxz27cCeanxckJWvR4F3UYILki';
    private const DEMO2_HASH = '$2y$10$rSwvHIdVkra0Uu6XphANvuEFV2FS8nnYFqrstkIucpsXVAnI0aQEK';

    public static function ensureCoreAccounts(): void
    {
        $t1 = Database::queryOne('SELECT id FROM companies WHERE code = ?', ['SWARNA01']);
        if ($t1 === null) {
            return;
        }
        $tid = (int) $t1['id'];
        $zippy = Database::queryOne('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', ['zippyenterprises26@gmail.com']);
        if ($zippy === null) {
            Database::execute(
                'INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone, has_registered_mill, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1)',
                [$tid, 'Zippy Enterprises Owner', 'zippyenterprises26@gmail.com', 'zippyenterprises26@gmail.com', self::ADMIN_HASH, 'OWNER', '9800000000']
            );
        }
    }

    public static function seedStarterForNewMill(int $tenantId, array $company): void
    {
        $now = date('Y-m-d H:i:s');
        $today = date('Y-m-d');

        // 1. Seed 11 Pan-India paddy varieties
        $existingVar = Database::queryOne('SELECT COUNT(*) AS cnt FROM paddy_varieties WHERE tenant_id = ?', [$tenantId]);
        if ((int) ($existingVar['cnt'] ?? 0) === 0) {
            foreach (IndiaStandards::panIndiaVarieties() as $v) {
                Database::execute(
                    'INSERT INTO paddy_varieties (tenant_id, name, code, category, standard_moisture_pct, expected_head_rice_yield_pct)
                     VALUES (?, ?, ?, ?, ?, ?)',
                    [$tenantId, $v['name'], $v['code'], $v['category'], $v['moisture'], $v['yield']]
                );
            }
        }

        // 2. Starter godowns
        $existingGdw = Database::queryOne('SELECT COUNT(*) AS cnt FROM godowns WHERE tenant_id = ?', [$tenantId]);
        if ((int) ($existingGdw['cnt'] ?? 0) === 0) {
            $godowns = [
                ['Raw Paddy Godown A', 'GDW-P1', 'PADDY', 30000, 'Yard Bay 1'],
                ['Finished Rice Godown B', 'GDW-R1', 'RICE', 25000, 'Mill Bay 2'],
                ['CMR & By-Products Shed C', 'GDW-BP1', 'BYPRODUCT', 15000, 'Back Yard 3'],
            ];
            foreach ($godowns as $g) {
                Database::execute(
                    'INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location)
                     VALUES (?, ?, ?, ?, ?, ?)',
                    [$tenantId, $g[0], $g[1], $g[2], $g[3], $g[4]]
                );
            }
        }

        // 3. Starter by-product inventory bins
        $existingBp = Database::queryOne('SELECT COUNT(*) AS cnt FROM by_product_stocks WHERE tenant_id = ?', [$tenantId]);
        if ((int) ($existingBp['cnt'] ?? 0) === 0) {
            $bps = [
                ['Raw Rice Bran', 'BRAN', 0, 0, 2150, 18.5, 'Bran Hopper A'],
                ['Dry Paddy Husk', 'HUSK', 0, 0, 620, 0, 'Boiler Silo Yard'],
                ['Fine Broken Rice (Nook)', 'BROKEN_RICE', 0, 0, 2500, 0, 'Broken Godown B'],
            ];
            foreach ($bps as $b) {
                Database::execute(
                    'INSERT INTO by_product_stocks (tenant_id, product_name, category, current_stock_qtl, current_bags, rate_per_qtl, oil_content_pct, godown_location, last_updated)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [$tenantId, $b[0], $b[1], $b[2], $b[3], $b[4], $b[5], $b[6], $today]
                );
            }
        }

        // 4. Mill system settings synced to new company
        $existingCfg = Database::queryOne('SELECT id FROM mill_system_configurations WHERE tenant_id = ?', [$tenantId]);
        if ($existingCfg === null) {
            Database::execute(
                'INSERT INTO mill_system_configurations
                 (tenant_id, company_name, short_code, state, district, address, fssai_license, factory_license, gstin, pan_no, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    $tenantId,
                    $company['name'] ?? '',
                    $company['code'] ?? '',
                    $company['state'] ?? 'Telangana',
                    $company['district'] ?? '',
                    $company['address'] ?? '',
                    $company['fssai_number'] ?? '',
                    $company['license_number'] ?? '',
                    $company['gstin'] ?? '',
                    $company['pan_no'] ?? '',
                    $now,
                ]
            );
        }
    }

    public static function run(): void
    {
        $existingT1 = Database::queryOne('SELECT id FROM companies WHERE code = ?', ['SWARNA01']);
        if ($existingT1 !== null) {
            self::ensureCoreAccounts();
            return;
        }

        Database::transaction(static function (): void {
            $today = date('Y-m-d');
            $now = date('Y-m-d H:i:s');

            // Tenant 1
            $t1 = Database::execute(
                'INSERT INTO companies (code, name, business_type, owner_name, phone, email, address, state, district, pincode, gstin, pan_no, fssai_number, license_number, capacity_tph, is_confirmed)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
                [
                    'SWARNA01', 'Swarna Agro Mills Ltd', 'RICE_MILL', 'Rajeshwar Rao',
                    '9848012345', 'admin@swarnaagro.com', 'Plot 42, Industrial Estate, Miryalaguda',
                    'Telangana', 'Nalgonda', '508207', '36AAACS1234F1Z5', 'AAACS1234F',
                    '13624015000412', 'TS-NLG-RM-2026-088', 8.0,
                ]
            );
            $tid1 = $t1['lastInsertId'];

            Database::execute(
                'INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone, has_registered_mill, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)',
                [$tid1, 'Rajeshwar Rao (MD)', 'rajeshwar_swarna', 'admin@swarnaagro.com', self::DEMO1_HASH, 'OWNER', '9848012345']
            );

            // Private buyer owner account (starts unlinked so Step 1 Create -> Step 2 Preview -> Step 3 Home runs on first sign-in)
            Database::execute(
                'INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone, has_registered_mill, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1)',
                [$tid1, 'Zippy Enterprises Owner', 'zippyenterprises26@gmail.com', 'zippyenterprises26@gmail.com', self::ADMIN_HASH, 'OWNER', '9800000000']
            );

            self::seedStarterForNewMill($tid1, [
                'code' => 'SWARNA01',
                'name' => 'Swarna Agro Mills Ltd',
                'state' => 'Telangana',
                'district' => 'Nalgonda',
                'address' => 'Plot 42, Industrial Estate, Miryalaguda',
                'fssai_number' => '13624015000412',
                'license_number' => 'TS-NLG-RM-2026-088',
                'gstin' => '36AAACS1234F1Z5',
                'pan_no' => 'AAACS1234F',
            ]);

            // Sample records for Tenant 1
            $f1 = Database::execute(
                'INSERT INTO farmers_suppliers (tenant_id, code, name, party_type, village, mandal, district, phone, bank_name, bank_account_no, ifsc_code, current_balance)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'FRM-001', 'Venkanna Chowdary', 'FARMER', 'Vemulapally', 'Miryalaguda', 'Nalgonda', '9849011223', 'State Bank of India', '30492019482', 'SBIN0020194', 124500]
            );
            $c1 = Database::execute(
                'INSERT INTO customers (tenant_id, code, name, business_name, customer_type, phone, email, address, state, gstin, supports_custom_milling, current_balance)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
                [$tid1, 'CUST-001', 'Suresh Agarwal', 'Sri Balaji Rice Traders', 'WHOLESALER', '9989055443', 'sales@balajirice.in', 'Begum Bazar, Hyderabad', 'Telangana', '36AABCB1122C1Z9', 340000]
            );

            $varRow = Database::queryOne('SELECT id FROM paddy_varieties WHERE tenant_id = ? LIMIT 1', [$tid1]);
            $gdwRow = Database::queryOne("SELECT id FROM godowns WHERE tenant_id = ? AND storage_type = 'PADDY' LIMIT 1", [$tid1]);
            $vid = (int) ($varRow['id'] ?? 1);
            $gid = (int) ($gdwRow['id'] ?? 1);

            $p1 = Database::execute(
                'INSERT INTO paddy_purchases (tenant_id, purchase_no, purchase_date, supplier_id, paddy_variety_id, godown_id, vehicle_no, bag_type, total_bags, gross_weight_qtl, tare_weight_qtl, net_weight_qtl, moisture_pct, moisture_deduction_qtl, foreign_matter_deduction_qtl, billable_weight_qtl, rate_per_qtl, gross_amount, transport_charges, hamali_charges, other_deductions, net_payable_amount, advance_paid, balance_amount, payment_status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'PP-2026-001', $today, $f1['lastInsertId'], $vid, $gid, 'TS05UA4488', 'JUTE', 420, 410, 110, 300, 15.2, 6, 1.5, 292.5, 2450, 716625, 4500, 3200, 0, 708925, 200000, 508925, 'PARTIAL']
            );
            Database::execute(
                'INSERT INTO inventory_lots (tenant_id, lot_number, ownership_type, item_category, item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl, bag_count, source_type, source_ref_id, lot_status, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'LOT-OWN-2026-001', 'OWN', 'PADDY', $vid, $gid, 292.5, 292.5, 420, 'PURCHASE', $p1['lastInsertId'], 'ACTIVE', $now, $now]
            );
            Database::execute(
                'INSERT INTO quality_inspections (tenant_id, sample_no, inspection_date, party_name, vehicle_no, paddy_variety, moisture_pct, grain_length_mm, broken_pct, foreign_matter_pct, green_chalky_pct, predicted_head_rice_yield_pct, grade_status, inspector_name, remarks)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'QC-2026-001', $today, 'Venkanna Chowdary', 'TS05UA4488', 'Sona Masoori', 13.8, 5.9, 1.2, 0.5, 1.5, 67.5, 'GRADE_A_PREMIUM', 'Lab QC Officer', 'Uniform grain length, low moisture']
            );
            Database::execute(
                'INSERT INTO milling_runs (tenant_id, run_no, run_date, paddy_variety, milling_line, input_paddy_qtl, output_head_rice_qtl, output_broken_rice_qtl, output_bran_qtl, output_husk_qtl, head_rice_yield_pct, total_recovery_pct, status, supervisor_name)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'MILL-2026-001', $today, 'Sona Masoori', 'LINE_A_8TPH', 200, 134, 18, 16, 44, 67.0, 84.0, 'COMPLETED', 'Mill Supervisor']
            );
            Database::execute(
                'INSERT INTO finished_goods_inventory (tenant_id, lot_no, item_name, item_type, variety, godown_name, stack_no, bag_size_kg, total_bags, total_weight_qtl, packaging_type, manufacture_date, qr_code_ref)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid1, 'FG-2026-001', 'Super Fine Sona Masoori Raw Rice', 'HEAD_RICE', 'Sona Masoori', 'Finished Rice Godown B', 'STK-B1', 25, 400, 100.0, 'PP_BAG', $today, 'QR-FG-001']
            );

            // Tenant 2 (For strict multi-tenant isolation)
            $t2 = Database::execute(
                'INSERT INTO companies (code, name, business_type, owner_name, phone, email, address, state, district, gstin, is_confirmed)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
                ['KAVERI02', 'Kaveri Rice Processing Industries', 'RICE_MILL', 'Anand Kumar', '9440098765', 'owner@kaveririce.com', 'Auto Nagar, Vijayawada', 'Andhra Pradesh', 'Krishna', '37AABCK5566G1Z2']
            );
            $tid2 = $t2['lastInsertId'];
            Database::execute(
                'INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone, has_registered_mill, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)',
                [$tid2, 'Anand Kumar', 'anand_kaveri', 'owner@kaveririce.com', self::DEMO2_HASH, 'OWNER', '9440098765']
            );
            self::seedStarterForNewMill($tid2, ['code' => 'KAVERI02', 'name' => 'Kaveri Rice Processing Industries', 'state' => 'Andhra Pradesh', 'district' => 'Krishna']);
        });
    }
}
