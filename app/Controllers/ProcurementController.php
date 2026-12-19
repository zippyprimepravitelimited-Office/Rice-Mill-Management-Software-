<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Services\MillDataService;

/**
 * Handles Modules 3, 4 & 5:
 * - Digital Weighbridge (1st Weight / 2nd Weight Net Calculation + Print Ticket Slip)
 * - Paddy Procurement (Moisture Cuts, Hamali/Freight, Atomic Stock & Supplier Ledger)
 * - Quality Lab & Grading (Auto Head Rice Yield Forecast & Grade Certification)
 */
final class ProcurementController extends BaseController
{
    public function weighbridgeIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $tickets = Database::query('SELECT * FROM weighbridge_entries WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_tickets,
                COALESCE(SUM(CASE WHEN status = 'FIRST_WEIGHT_PENDING' THEN 1 ELSE 0 END), 0) AS pending_count,
                COALESCE(SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END), 0) AS completed_count,
                COALESCE(SUM(CASE WHEN direction = 'INWARD' AND status = 'COMPLETED' THEN net_weight_qtl ELSE 0 END), 0) AS inward_qtl,
                COALESCE(SUM(CASE WHEN direction = 'OUTWARD' AND status = 'COMPLETED' THEN net_weight_qtl ELSE 0 END), 0) AS outward_qtl
             FROM weighbridge_entries WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $tickets, 'summary' => $stats]);
        }

        $this->render('modules/weighbridge', [
            'pageTitle' => 'Digital Weighbridge Terminal',
            'activeModule' => 'weighbridge',
            'tickets' => $tickets,
            'stats' => $stats,
        ]);
    }

    public function storeFirstWeight(Request $request): void
    {
        $tid = $this->tenantId();
        $firstType = strtoupper($request->string('first_weight_type', 'GROSS'));
        $weightKg = $request->float('weight_kg', 0.0);
        $vehicleNo = strtoupper($request->string('vehicle_no'));

        $errors = Validator::validate(['vehicle_no' => $vehicleNo, 'weight_kg' => $weightKg], [
            'vehicle_no' => 'required|min:4',
            'weight_kg' => 'positive',
        ]);
        if ($errors !== []) {
            $err = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($err, 422, $errors);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/weighbridge');
        }

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM weighbridge_entries WHERE tenant_id = ?', [$tid]);
        $ticketNo = 'WB-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 4, '0', STR_PAD_LEFT);
        $grossKg = $firstType === 'GROSS' ? $weightKg : 0.0;
        $tareKg = $firstType === 'TARE' ? $weightKg : 0.0;
        $now = date('Y-m-d H:i:s');

        $res = Database::execute(
            "INSERT INTO weighbridge_entries (tenant_id, ticket_no, direction, operation_type, vehicle_no, driver_name, driver_phone, gross_weight_kg, tare_weight_kg, net_weight_kg, net_weight_qtl, first_weight_type, first_weight_time, operator_id, remarks, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, 'FIRST_WEIGHT_PENDING', ?)",
            [
                $tid, $ticketNo, strtoupper($request->string('direction', 'INWARD')),
                strtoupper($request->string('operation_type', 'PADDY_PURCHASE')),
                $vehicleNo, $request->string('driver_name'), $request->string('driver_phone'),
                $grossKg, $tareKg, $firstType, $now, Auth::id(), $request->string('remarks'), $now,
            ]
        );
        $this->audit('WB_FIRST_WEIGHT', 'weighbridge_entries', $res['lastInsertId'], ['ticket_no' => $ticketNo, 'kg' => $weightKg]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'ticket_no' => $ticketNo], '1st weight recorded.', 201);
        }
        Session::flash('success', "Weighbridge Ticket {$ticketNo} 1st weight ({$weightKg} KG) captured.");
        Response::redirect('/modules/weighbridge');
    }

    public function recordSecondWeight(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $wid = (int) $id;
        $ticket = Database::queryOne('SELECT * FROM weighbridge_entries WHERE id = ? AND tenant_id = ?', [$wid, $tid]);
        if ($ticket === null) {
            if ($request->isAjax()) {
                Response::error('Weighbridge ticket not found.', 404);
            }
            Session::flash('error', 'Weighbridge ticket not found.');
            Response::redirect('/modules/weighbridge');
        }

        $secondKg = $request->float('second_weight_kg', 0.0);
        if ($secondKg <= 0) {
            if ($request->isAjax()) {
                Response::error('Second weight must be greater than 0 KG.', 422);
            }
            Session::flash('error', 'Second weight must be greater than 0 KG.');
            Response::redirect('/modules/weighbridge');
        }

        $grossKg = $ticket['first_weight_type'] === 'GROSS' ? (float) $ticket['gross_weight_kg'] : $secondKg;
        $tareKg = $ticket['first_weight_type'] === 'TARE' ? (float) $ticket['tare_weight_kg'] : $secondKg;
        $netKg = abs($grossKg - $tareKg);
        $netQtl = round($netKg / 100.0, 2);

        Database::execute(
            "UPDATE weighbridge_entries
             SET gross_weight_kg = ?, tare_weight_kg = ?, net_weight_kg = ?, net_weight_qtl = ?, second_weight_time = ?, status = 'COMPLETED'
             WHERE id = ? AND tenant_id = ?",
            [$grossKg, $tareKg, $netKg, $netQtl, date('Y-m-d H:i:s'), $wid, $tid]
        );
        $this->audit('WB_SECOND_WEIGHT', 'weighbridge_entries', $wid, ['net_weight_kg' => $netKg, 'net_weight_qtl' => $netQtl]);

        if ($request->isAjax()) {
            Response::success(['id' => $wid, 'net_weight_kg' => $netKg, 'net_weight_qtl' => $netQtl], '2nd weight completed.');
        }
        Session::flash('success', "Ticket {$ticket['ticket_no']} completed! Net Weight: {$netKg} KG ({$netQtl} Qtl).");
        Response::redirect('/modules/weighbridge');
    }

    public function printWeightSlip(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $ticket = Database::queryOne('SELECT * FROM weighbridge_entries WHERE id = ? AND tenant_id = ?', [(int) $id, $tid]);
        if ($ticket === null) {
            Response::redirect('/modules/weighbridge');
        }
        $this->render('documents/weighbridge_slip', [
            'pageTitle' => 'Weight Slip ' . $ticket['ticket_no'],
            'activeModule' => 'weighbridge',
            'ticket' => $ticket,
        ]);
    }

    public function purchasesIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $purchases = Database::query(
            'SELECT p.*, f.name AS supplier_name, pv.name AS variety_name, g.name AS godown_name
             FROM paddy_purchases p
             LEFT JOIN farmers_suppliers f ON f.id = p.supplier_id
             LEFT JOIN paddy_varieties pv ON pv.id = p.paddy_variety_id
             LEFT JOIN godowns g ON g.id = p.godown_id
             WHERE p.tenant_id = ?
             ORDER BY p.id DESC LIMIT 100',
            [$tid]
        );
        $farmers = Database::query('SELECT id, code, name, village FROM farmers_suppliers WHERE tenant_id = ? AND is_active = 1 ORDER BY name ASC', [$tid]);
        $varieties = Database::query('SELECT id, name, category FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1 ORDER BY id ASC', [$tid]);
        $godowns = Database::query("SELECT id, name, code FROM godowns WHERE tenant_id = ? AND is_active = 1 ORDER BY id ASC", [$tid]);
        $stats = Database::queryOne(
            'SELECT
                COUNT(*) AS total_purchases,
                COALESCE(SUM(billable_weight_qtl), 0) AS total_procured_qtl,
                COALESCE(SUM(total_bags), 0) AS total_bags,
                COALESCE(SUM(net_payable_amount), 0) AS total_value,
                COALESCE(SUM(balance_amount), 0) AS balance_payable
             FROM paddy_purchases WHERE tenant_id = ?',
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $purchases, 'summary' => $stats]);
        }

        $this->render('modules/paddy_purchase', [
            'pageTitle' => 'Paddy Procurement & Inward Stock',
            'activeModule' => 'paddy-purchase',
            'purchases' => $purchases,
            'farmers' => $farmers,
            'varieties' => $varieties,
            'godowns' => $godowns,
            'stats' => $stats,
        ]);
    }

    public function storePurchase(Request $request): void
    {
        $tid = $this->tenantId();
        $supplierId = $request->int('supplier_id');
        $varietyId = $request->int('paddy_variety_id');
        $godownId = $request->int('godown_id');
        $netQtl = $request->float('net_weight_qtl', 0.0);
        $rateQtl = $request->float('rate_per_qtl', 0.0);

        $supplier = Database::queryOne('SELECT id, name FROM farmers_suppliers WHERE id = ? AND tenant_id = ?', [$supplierId, $tid]);
        $variety = Database::queryOne('SELECT id, name FROM paddy_varieties WHERE id = ? AND tenant_id = ?', [$varietyId, $tid]);
        $godown = Database::queryOne('SELECT id, name FROM godowns WHERE id = ? AND tenant_id = ?', [$godownId, $tid]);

        if ($supplier === null || $variety === null || $godown === null || $netQtl <= 0 || $rateQtl <= 0) {
            $err = 'Please select valid Farmer, Paddy Variety, Godown, Net Weight (>0), and Rate (>0).';
            if ($request->isAjax()) {
                Response::error($err, 422);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/paddy-purchase');
        }

        $in = [
            'net_weight_qtl' => $netQtl,
            'moisture_pct' => $request->float('moisture_pct', 14.0),
            'moisture_deduction_qtl' => $request->float('moisture_deduction_qtl', 0.0),
            'foreign_matter_deduction_qtl' => $request->float('foreign_matter_deduction_qtl', 0.0),
            'rate_per_qtl' => $rateQtl,
            'transport_charges' => $request->float('transport_charges', 0.0),
            'hamali_charges' => $request->float('hamali_charges', 0.0),
            'other_deductions' => $request->float('other_deductions', 0.0),
            'advance_paid' => $request->float('advance_paid', 0.0),
        ];
        $calc = MillDataService::paddyPurchaseMath($in);
        $totalBags = $request->int('total_bags', 0);
        $vehicleNo = strtoupper($request->string('vehicle_no'));
        $bagType = $request->string('bag_type', 'JUTE');
        $remarks = $request->string('remarks');

        $result = Database::transaction(static function () use ($tid, $supplierId, $varietyId, $godownId, $netQtl, $rateQtl, $in, $calc, $totalBags, $vehicleNo, $bagType, $remarks): array {
            $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM paddy_purchases WHERE tenant_id = ?', [$tid]);
            $seq = (int) ($cntRow['cnt'] ?? 0) + 1;
            $purchaseNo = 'PP-' . date('Y') . '-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
            $lotNumber = 'LOT-OWN-' . date('Y') . '-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
            $today = date('Y-m-d');
            $now = date('Y-m-d H:i:s');

            $pRes = Database::execute(
                'INSERT INTO paddy_purchases (tenant_id, purchase_no, purchase_date, supplier_id, paddy_variety_id, godown_id, vehicle_no, bag_type, total_bags, net_weight_qtl, moisture_pct, moisture_deduction_qtl, foreign_matter_deduction_qtl, billable_weight_qtl, rate_per_qtl, gross_amount, transport_charges, hamali_charges, other_deductions, net_payable_amount, advance_paid, balance_amount, payment_status, created_by, remarks, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    $tid, $purchaseNo, $today, $supplierId, $varietyId, $godownId, $vehicleNo, $bagType, $totalBags,
                    $netQtl, $in['moisture_pct'], $in['moisture_deduction_qtl'], $in['foreign_matter_deduction_qtl'],
                    $calc['billable_weight_qtl'], $rateQtl, $calc['gross_amount'], $in['transport_charges'],
                    $in['hamali_charges'], $in['other_deductions'], $calc['net_payable_amount'], $in['advance_paid'],
                    $calc['balance_amount'], $calc['payment_status'], Auth::id(), $remarks, $now,
                ]
            );
            $pid = $pRes['lastInsertId'];

            $lotRes = Database::execute(
                "INSERT INTO inventory_lots (tenant_id, lot_number, ownership_type, item_category, item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl, bag_count, source_type, source_ref_id, lot_status, created_at, updated_at)
                 VALUES (?, ?, 'OWN', 'PADDY', ?, ?, ?, ?, ?, 'PURCHASE', ?, 'ACTIVE', ?, ?)",
                [$tid, $lotNumber, $varietyId, $godownId, $calc['billable_weight_qtl'], $calc['billable_weight_qtl'], $totalBags, $pid, $now, $now]
            );

            Database::execute(
                "INSERT INTO stock_transactions (tenant_id, lot_id, godown_id, transaction_type, quantity_qtl, bags, reference_module, reference_id, operator_id, notes, created_at)
                 VALUES (?, ?, ?, 'PURCHASE_IN', ?, ?, 'PADDY_PURCHASE', ?, ?, ?, ?)",
                [$tid, $lotRes['lastInsertId'], $godownId, $calc['billable_weight_qtl'], $totalBags, $pid, Auth::id(), "Inward {$purchaseNo}", $now]
            );

            Database::execute(
                'UPDATE farmers_suppliers SET current_balance = COALESCE(current_balance, 0) + ? WHERE id = ? AND tenant_id = ?',
                [$calc['balance_amount'], $supplierId, $tid]
            );

            return ['id' => $pid, 'purchase_no' => $purchaseNo, 'lot_number' => $lotNumber];
        });

        $this->audit('CREATE_PURCHASE', 'paddy_purchases', $result['id'], array_merge($result, $calc));

        if ($request->isAjax()) {
            Response::success(array_merge($result, $calc), 'Paddy purchase recorded.', 201);
        }
        Session::flash('success', "Purchase {$result['purchase_no']} & Lot {$result['lot_number']} saved!");
        Response::redirect('/modules/paddy-purchase');
    }

    public function qualityLabIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM quality_inspections WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $varieties = Database::query('SELECT name FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1 ORDER BY id ASC', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_tests,
                COALESCE(SUM(CASE WHEN grade_status = 'GRADE_A_PREMIUM' THEN 1 ELSE 0 END), 0) AS grade_a_count,
                COALESCE(AVG(moisture_pct), 0) AS avg_moisture,
                COALESCE(AVG(predicted_head_rice_yield_pct), 0) AS avg_yield
             FROM quality_inspections WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }

        $this->render('modules/quality_lab', [
            'pageTitle' => 'Quality Lab & Grading',
            'activeModule' => 'quality-lab',
            'inspections' => $rows,
            'varieties' => $varieties,
            'stats' => $stats,
        ]);
    }

    public function storeQualityTest(Request $request): void
    {
        $tid = $this->tenantId();
        $party = $request->string('party_name');
        $vehicle = strtoupper($request->string('vehicle_no'));
        $variety = $request->string('paddy_variety', 'Sona Masoori');

        $errors = Validator::validate(['party_name' => $party, 'paddy_variety' => $variety], [
            'party_name' => 'required|min:2',
            'paddy_variety' => 'required',
        ]);
        if ($errors !== []) {
            $err = (string) reset($errors);
            if ($request->isAjax()) {
                Response::error($err, 422, $errors);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/quality-lab');
        }

        $moisture = $request->float('moisture_pct', 14.0);
        $length = $request->float('grain_length_mm', 5.8);
        $broken = $request->float('broken_pct', 1.5);
        $fm = $request->float('foreign_matter_pct', 0.8);
        $green = $request->float('green_chalky_pct', 1.5);
        $pred = MillDataService::qualityLabPrediction($moisture, $broken, $fm, $green);

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM quality_inspections WHERE tenant_id = ?', [$tid]);
        $sampleNo = $request->string('sample_no');
        if ($sampleNo === '') {
            $sampleNo = 'QC-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);
        }

        $res = Database::execute(
            'INSERT INTO quality_inspections (tenant_id, sample_no, inspection_date, party_name, vehicle_no, paddy_variety, moisture_pct, grain_length_mm, broken_pct, foreign_matter_pct, green_chalky_pct, predicted_head_rice_yield_pct, grade_status, inspector_name, remarks, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $tid, $sampleNo, date('Y-m-d'), $party, $vehicle, $variety,
                $moisture, $length, $broken, $fm, $green,
                $pred['predicted_head_rice_yield_pct'], $pred['grade_status'],
                $request->string('inspector_name', 'QC Lab Officer'),
                $request->string('remarks'), date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_QC_TEST', 'quality_inspections', $res['lastInsertId'], ['sample_no' => $sampleNo, 'grade' => $pred['grade_status']]);

        if ($request->isAjax()) {
            Response::success(array_merge(['id' => $res['lastInsertId'], 'sample_no' => $sampleNo], $pred), 'Quality test saved.', 201);
        }
        Session::flash('success', "Lab Sample {$sampleNo} saved ({$pred['grade_status']}, Est. Yield {$pred['predicted_head_rice_yield_pct']}%).");
        Response::redirect('/modules/quality-lab');
    }
}
