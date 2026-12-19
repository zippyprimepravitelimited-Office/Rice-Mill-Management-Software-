<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

/**
 * Handles Modules 13, 14, 15 & 16:
 * - Bardana (Gunny Bags Ledger)
 * - Financial Ledger & Accounts
 * - Mill Machinery Maintenance (Automatic DUE_SOON detection)
 * - System & Multi-Tenant Settings (Synced cleanly with companies table)
 */
final class AccountsPlantController extends BaseController
{
    public function bardanaIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM bardana_ledger_entries WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COALESCE(SUM(CASE WHEN bag_type LIKE 'HDPE%' THEN (CASE WHEN transaction_type = 'ISSUE_MILL' THEN -quantity_bags ELSE quantity_bags END) ELSE 0 END), 0) AS hdpe_bags,
                COALESCE(SUM(CASE WHEN bag_type LIKE 'JUTE%' THEN (CASE WHEN transaction_type = 'ISSUE_MILL' THEN -quantity_bags ELSE quantity_bags END) ELSE 0 END), 0) AS jute_bags,
                COALESCE(SUM(CASE WHEN transaction_type = 'ISSUE_MILL' THEN -total_value ELSE total_value END), 0) AS net_value
             FROM bardana_ledger_entries WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/bardana', [
            'pageTitle' => 'Bardana (Gunny Bags)',
            'activeModule' => 'bardana',
            'entries' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeBardana(Request $request): void
    {
        $tid = $this->tenantId();
        $qty = $request->int('quantity_bags', 0);
        $rate = $request->float('rate_per_bag', 22.5);
        if ($qty <= 0) {
            if ($request->isAjax()) {
                Response::error('Quantity bags must be positive.', 422);
            }
            Session::flash('error', 'Quantity of bags must be greater than 0.');
            Response::redirect('/modules/bardana');
        }

        $bagType = $request->string('bag_type', 'HDPE_NEW_50KG');
        $txType = $request->string('transaction_type', 'PURCHASE_IN');
        $curRow = Database::queryOne(
            "SELECT COALESCE(SUM(CASE WHEN transaction_type = 'ISSUE_MILL' THEN -quantity_bags ELSE quantity_bags END), 0) AS bal
             FROM bardana_ledger_entries WHERE tenant_id = ?",
            [$tid]
        );
        $prevBal = (int) ($curRow['bal'] ?? 0);
        $newBal = $txType === 'ISSUE_MILL' ? $prevBal - $qty : $prevBal + $qty;
        $totalVal = round($qty * $rate, 2);

        $res = Database::execute(
            'INSERT INTO bardana_ledger_entries (tenant_id, entry_date, bag_type, transaction_type, quantity_bags, party_or_supplier, rate_per_bag, total_value, balance_stock_bags, remarks, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $tid, date('Y-m-d'), $bagType, $txType, $qty,
                $request->string('party_or_supplier', 'Mill Packing Line'),
                $rate, $totalVal, $newBal, $request->string('remarks'), date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_BARDANA', 'bardana_ledger_entries', $res['lastInsertId'], ['bag_type' => $bagType, 'balance' => $newBal]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'balance_stock_bags' => $newBal], 'Bardana entry logged.', 201);
        }
        Session::flash('success', "Bardana entry saved (Updated Stock Balance: {$newBal} Bags).");
        Response::redirect('/modules/bardana');
    }

    public function financeIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM finance_ledger_vouchers WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COALESCE(SUM(CASE WHEN voucher_type IN ('RECEIPT', 'SALES_RECEIPT') THEN amount ELSE 0 END), 0) AS receipts,
                COALESCE(SUM(CASE WHEN voucher_type IN ('PAYMENT', 'EXPENSE') THEN amount ELSE 0 END), 0) AS payments
             FROM finance_ledger_vouchers WHERE tenant_id = ?",
            [$tid]
        );
        $netCash = round((float) ($stats['receipts'] ?? 0) - (float) ($stats['payments'] ?? 0), 2);
        $summary = ['receipts' => (float) ($stats['receipts'] ?? 0), 'payments' => (float) ($stats['payments'] ?? 0), 'net_cash_flow' => $netCash];

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $summary]);
        }
        $this->render('modules/finance', [
            'pageTitle' => 'Financial Ledger & Accounts',
            'activeModule' => 'finance',
            'vouchers' => $rows,
            'stats' => $summary,
        ]);
    }

    public function storeFinanceVoucher(Request $request): void
    {
        $tid = $this->tenantId();
        $amount = $request->float('amount', 0.0);
        $party = $request->string('party_name');
        if ($amount <= 0 || $party === '') {
            if ($request->isAjax()) {
                Response::error('Party Name and positive Amount are required.', 422);
            }
            Session::flash('error', 'Party Name and positive Amount are required.');
            Response::redirect('/modules/finance');
        }

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM finance_ledger_vouchers WHERE tenant_id = ?', [$tid]);
        $vNo = 'VCH-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 4, '0', STR_PAD_LEFT);

        $res = Database::execute(
            'INSERT INTO finance_ledger_vouchers (tenant_id, voucher_no, date, voucher_type, account_head, party_name, payment_mode, reference_no, amount, narration, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $tid, $vNo, date('Y-m-d'), strtoupper($request->string('voucher_type', 'PAYMENT')),
                $request->string('account_head', 'Paddy Procurement A/c'), $party,
                $request->string('payment_mode', 'RTGS_NEFT'), $request->string('reference_no'),
                $amount, $request->string('narration'), date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_VOUCHER', 'finance_ledger_vouchers', $res['lastInsertId'], ['voucher_no' => $vNo, 'amount' => $amount]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'voucher_no' => $vNo], 'Voucher posted.', 201);
        }
        Session::flash('success', "Voucher {$vNo} posted successfully.");
        Response::redirect('/modules/finance');
    }

    public function maintenanceIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM machinery_maintenance_records WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_logs,
                COALESCE(SUM(cost), 0) AS total_cost,
                COALESCE(SUM(CASE WHEN status = 'DUE_SOON' THEN 1 ELSE 0 END), 0) AS due_soon_count
             FROM machinery_maintenance_records WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/maintenance', [
            'pageTitle' => 'Mill Machinery Maintenance',
            'activeModule' => 'maintenance',
            'records' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeMaintenance(Request $request): void
    {
        $tid = $this->tenantId();
        $equip = $request->string('equipment_name');
        if ($equip === '') {
            if ($request->isAjax()) {
                Response::error('Equipment name is required.', 422);
            }
            Session::flash('error', 'Equipment name is required.');
            Response::redirect('/modules/maintenance');
        }

        $opHrs = $request->float('operating_hours', 0.0);
        $nextHrs = $request->float('next_service_due_hours', 500.0);
        $status = ($nextHrs - $opHrs) <= 50.0 ? 'DUE_SOON' : 'COMPLETED';

        $res = Database::execute(
            'INSERT INTO machinery_maintenance_records (tenant_id, equipment_name, machine_tag, maintenance_type, service_date, operating_hours, parts_replaced, technician_name, cost, next_service_due_hours, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $tid, $equip, $request->string('machine_tag', 'MCH-01'),
                $request->string('maintenance_type', 'PREVENTIVE_SERVICE'),
                date('Y-m-d'), $opHrs, $request->string('parts_replaced'),
                $request->string('technician_name', 'Plant Engineer'),
                $request->float('cost', 0.0), $nextHrs, $status, date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_MAINTENANCE', 'machinery_maintenance_records', $res['lastInsertId'], ['equipment' => $equip, 'status' => $status]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'status' => $status], 'Maintenance record saved.', 201);
        }
        Session::flash('success', "Maintenance logged for {$equip} (Status: {$status}).");
        Response::redirect('/modules/maintenance');
    }

    public function settingsIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $cfg = Database::queryOne('SELECT * FROM mill_system_configurations WHERE tenant_id = ? LIMIT 1', [$tid]) ?? [];
        if ($request->isAjax()) {
            Response::success(['settings' => $cfg, 'company' => Auth::activeCompany()]);
        }
        $this->render('modules/settings', [
            'pageTitle' => 'System & Multi-Tenant Settings',
            'activeModule' => 'settings',
            'settings' => $cfg,
        ]);
    }

    public function updateSettings(Request $request): void
    {
        $tid = $this->tenantId();
        $companyName = $request->string('company_name');
        $state = $request->string('state', 'Telangana');
        $district = $request->string('district');
        $address = $request->string('address');
        $fssai = $request->string('fssai_license');
        $factory = $request->string('factory_license');
        $gstin = strtoupper($request->string('gstin'));
        $pan = strtoupper($request->string('pan_no'));

        Database::transaction(static function () use ($tid, $request, $companyName, $state, $district, $address, $fssai, $factory, $gstin, $pan): void {
            $now = date('Y-m-d H:i:s');
            Database::execute(
                'UPDATE companies SET name = ?, state = ?, district = ?, address = ?, fssai_number = ?, license_number = ?, gstin = ?, pan_no = ?, updated_at = ? WHERE id = ?',
                [$companyName, $state, $district, $address, $fssai, $factory, $gstin, $pan, $now, $tid]
            );
            Database::execute(
                'UPDATE mill_system_configurations
                 SET company_name = ?, short_code = ?, state = ?, district = ?, address = ?, fssai_license = ?, factory_license = ?, gstin = ?, pan_no = ?, weighbridge_com_port = ?, default_msp_rate_per_qtl = ?, standard_moisture_limit_pct = ?, mandi_cess_pct = ?, updated_at = ?
                 WHERE tenant_id = ?',
                [
                    $companyName, strtoupper($request->string('short_code')), $state, $district, $address,
                    $fssai, $factory, $gstin, $pan, $request->string('weighbridge_com_port', 'COM3'),
                    $request->float('default_msp_rate_per_qtl', 2320.0),
                    $request->float('standard_moisture_limit_pct', 14.0),
                    $request->float('mandi_cess_pct', 1.0), $now, $tid,
                ]
            );
        });

        Auth::clearCache();
        $this->audit('UPDATE_SETTINGS', 'mill_system_configurations', $tid, ['company_name' => $companyName, 'state' => $state]);

        if ($request->isAjax()) {
            Response::success(['updated' => true], 'Mill settings synchronized.');
        }
        Session::flash('success', 'System & Mill Settings updated cleanly across Workspace.');
        Response::redirect('/modules/settings');
    }
}
