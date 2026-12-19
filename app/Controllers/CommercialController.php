<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Database;
use App\Core\IndiaStandards;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

/**
 * Handles Modules 10, 11 & 12:
 * - By-Product Recovery & Sales (Validates stock & decrements atomically)
 * - Custom Milling / CMR Job Work (Govt 67% outturn quota & rice delivery tracker)
 * - Sales & Dispatch Challan (Pan-India CGST+SGST vs IGST Tax Invoice & Gate Pass)
 */
final class CommercialController extends BaseController
{
    public function byProductsIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $stocks = Database::query('SELECT * FROM by_product_stocks WHERE tenant_id = ? ORDER BY id ASC', [$tid]);
        $sales = Database::query('SELECT * FROM by_product_sales WHERE tenant_id = ? ORDER BY id DESC LIMIT 50', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COALESCE(SUM(current_stock_qtl * rate_per_qtl), 0) AS total_value,
                COALESCE(SUM(CASE WHEN category = 'BRAN' THEN current_stock_qtl ELSE 0 END), 0) AS bran_qtl,
                COALESCE(SUM(CASE WHEN category = 'HUSK' THEN current_stock_qtl ELSE 0 END), 0) AS husk_qtl,
                COALESCE(SUM(CASE WHEN category = 'BROKEN_RICE' THEN current_stock_qtl ELSE 0 END), 0) AS broken_qtl
             FROM by_product_stocks WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['stocks' => $stocks, 'sales' => $sales, 'summary' => $stats]);
        }
        $this->render('modules/by_products', [
            'pageTitle' => 'By-Product Recovery & Dispatches',
            'activeModule' => 'by-products',
            'stocks' => $stocks,
            'sales' => $sales,
            'stats' => $stats,
        ]);
    }

    public function storeByProductSale(Request $request): void
    {
        $tid = $this->tenantId();
        $productId = $request->int('product_id');
        $qty = $request->float('quantity_qtl', 0.0);
        $rate = $request->float('rate_per_qtl', 0.0);
        $buyer = $request->string('buyer_name');

        $bin = Database::queryOne('SELECT * FROM by_product_stocks WHERE id = ? AND tenant_id = ?', [$productId, $tid]);
        if ($bin === null || $buyer === '' || $qty <= 0 || $rate <= 0) {
            $err = 'Please select valid By-Product, Buyer Name, Quantity (>0), and Rate (>0).';
            if ($request->isAjax()) {
                Response::error($err, 422);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/by-products');
        }

        if ((float) $bin['current_stock_qtl'] < $qty) {
            $err = "Insufficient {$bin['product_name']} stock (Available: {$bin['current_stock_qtl']} Qtl).";
            if ($request->isAjax()) {
                Response::error($err, 400);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/by-products');
        }

        $totalAmt = round($qty * $rate, 2);
        $vehicleNo = strtoupper($request->string('vehicle_no'));
        $saleId = Database::transaction(static function () use ($tid, $bin, $productId, $buyer, $qty, $rate, $totalAmt, $vehicleNo): int {
            $today = date('Y-m-d');
            Database::execute(
                'UPDATE by_product_stocks SET current_stock_qtl = ROUND(current_stock_qtl - ?, 2), last_updated = ? WHERE id = ? AND tenant_id = ?',
                [$qty, $today, $productId, $tid]
            );
            $res = Database::execute(
                'INSERT INTO by_product_sales (tenant_id, product_id, product_name, buyer_name, quantity_qtl, rate_per_qtl, total_amount, vehicle_no, sale_date, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$tid, $productId, $bin['product_name'], $buyer, $qty, $rate, $totalAmt, $vehicleNo, $today, date('Y-m-d H:i:s')]
            );
            return $res['lastInsertId'];
        });

        $this->audit('SALE_BYPRODUCT', 'by_product_sales', $saleId, ['product' => $bin['product_name'], 'qty' => $qty, 'amount' => $totalAmt]);

        if ($request->isAjax()) {
            Response::success(['id' => $saleId, 'total_amount' => $totalAmt], 'By-product dispatched.', 201);
        }
        Session::flash('success', "Dispatched {$qty} Qtl of {$bin['product_name']} to {$buyer}.");
        Response::redirect('/modules/by-products');
    }

    public function customMillingIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM custom_milling_orders WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            'SELECT
                COUNT(*) AS total_jobs,
                COALESCE(SUM(received_paddy_qtl), 0) AS received_paddy_qtl,
                COALESCE(SUM(delivered_rice_qtl), 0) AS delivered_rice_qtl,
                COALESCE(SUM(pending_delivery_qtl), 0) AS pending_cmr_qtl
             FROM custom_milling_orders WHERE tenant_id = ?',
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/custom_milling', [
            'pageTitle' => 'Custom Milling (CMR & Job Work)',
            'activeModule' => 'custom-milling',
            'orders' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeCustomMilling(Request $request): void
    {
        $tid = $this->tenantId();
        $customer = $request->string('customer_name');
        $paddyQtl = $request->float('received_paddy_qtl', 0.0);
        if ($customer === '' || $paddyQtl <= 0) {
            if ($request->isAjax()) {
                Response::error('Customer/Agency Name and positive Paddy Qtl are required.', 422);
            }
            Session::flash('error', 'Customer Name and positive Paddy Qtl are required.');
            Response::redirect('/modules/custom-milling');
        }

        $outturnPct = $request->float('agreed_outturn_ratio_pct', 67.0);
        $expectedRice = round($paddyQtl * ($outturnPct / 100.0), 2);
        $feePerQtl = $request->float('milling_charge_per_qtl', 150.0);
        $billAmt = round($paddyQtl * $feePerQtl, 2);

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM custom_milling_orders WHERE tenant_id = ?', [$tid]);
        $jobNo = 'CMR-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            "INSERT INTO custom_milling_orders (tenant_id, job_no, customer_name, party_type, state, received_paddy_qtl, received_bags, agreed_outturn_ratio_pct, expected_rice_qtl, delivered_rice_qtl, pending_delivery_qtl, milling_charge_per_qtl, total_bill_amount, payment_status, job_status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 'PENDING', 'IN_MILLING', ?)",
            [
                $tid, $jobNo, $customer, $request->string('party_type', 'FCI_GOVERNMENT'),
                $request->string('state', 'Telangana'), $paddyQtl, $request->int('received_bags', 0),
                $outturnPct, $expectedRice, $expectedRice, $feePerQtl, $billAmt, date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_CMR_JOB', 'custom_milling_orders', $res['lastInsertId'], ['job_no' => $jobNo, 'expected_rice_qtl' => $expectedRice]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'job_no' => $jobNo, 'expected_rice_qtl' => $expectedRice], 'CMR agreement created.', 201);
        }
        Session::flash('success', "CMR Job {$jobNo} created (67% Outturn Quota: {$expectedRice} Qtl).");
        Response::redirect('/modules/custom-milling');
    }

    public function deliverCustomMilling(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $jid = (int) $id;
        $order = Database::queryOne('SELECT * FROM custom_milling_orders WHERE id = ? AND tenant_id = ?', [$jid, $tid]);
        $deliverQtl = $request->float('deliver_qtl', 0.0);
        if ($order === null || $deliverQtl <= 0) {
            if ($request->isAjax()) {
                Response::error('Invalid order or delivery quantity.', 422);
            }
            Session::flash('error', 'Enter a valid delivery quantity (>0).');
            Response::redirect('/modules/custom-milling');
        }

        $newDel = round((float) $order['delivered_rice_qtl'] + $deliverQtl, 2);
        $pending = max(0.0, round((float) $order['expected_rice_qtl'] - $newDel, 2));
        $status = $pending <= 0.01 ? 'COMPLETED' : 'PARTIAL_DELIVERED';

        Database::execute(
            'UPDATE custom_milling_orders SET delivered_rice_qtl = ?, pending_delivery_qtl = ?, job_status = ? WHERE id = ? AND tenant_id = ?',
            [$newDel, $pending, $status, $jid, $tid]
        );
        if ($request->isAjax()) {
            Response::success(['id' => $jid, 'pending_delivery_qtl' => $pending, 'job_status' => $status], 'CMR delivery recorded.');
        }
        Session::flash('success', "Delivered {$deliverQtl} Qtl for {$order['job_no']}. Pending: {$pending} Qtl.");
        Response::redirect('/modules/custom-milling');
    }

    public function salesDispatchIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM sales_dispatch_invoices WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $varieties = Database::query('SELECT name FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1', [$tid]);
        $stats = Database::queryOne(
            'SELECT
                COALESCE(SUM(grand_total), 0) AS total_sales_value,
                COALESCE(SUM(gst_amount), 0) AS total_gst,
                COALESCE(SUM(total_weight_qtl), 0) AS dispatched_qtl,
                COALESCE(SUM(total_bags), 0) AS dispatched_bags
             FROM sales_dispatch_invoices WHERE tenant_id = ?',
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/sales_dispatch', [
            'pageTitle' => 'Sales & Dispatch Challan',
            'activeModule' => 'sales-dispatch',
            'invoices' => $rows,
            'varieties' => $varieties,
            'stats' => $stats,
        ]);
    }

    public function storeSalesDispatch(Request $request): void
    {
        $tid = $this->tenantId();
        $buyer = $request->string('buyer_name');
        $weightQtl = $request->float('total_weight_qtl', 0.0);
        $rate = $request->float('rate_per_qtl', 0.0);
        $vehicleNo = strtoupper($request->string('vehicle_no'));

        if ($buyer === '' || $weightQtl <= 0 || $rate <= 0 || $vehicleNo === '') {
            $err = 'Buyer Name, Weight (>0), Rate (>0), and Vehicle Truck No are required.';
            if ($request->isAjax()) {
                Response::error($err, 422);
            }
            Session::flash('error', $err);
            Response::redirect('/modules/sales-dispatch');
        }

        $company = Auth::activeCompany();
        $buyerState = $request->string('buyer_state', $company['state'] ?? 'Telangana');
        $buyerGstin = strtoupper($request->string('buyer_gstin'));
        $gstPct = $request->float('gst_rate_pct', 5.0);
        $subtotal = round($weightQtl * $rate, 2);
        $gstSplit = IndiaStandards::gstBreakdown($subtotal, $gstPct, $company['state'] ?? null, $buyerState, $buyerGstin);

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM sales_dispatch_invoices WHERE tenant_id = ?', [$tid]);
        $seq = (int) ($cntRow['cnt'] ?? 0) + 1;
        $invNo = 'INV-' . date('Y') . '-' . str_pad((string) $seq, 4, '0', STR_PAD_LEFT);
        $gatePassNo = 'GP-' . date('Ymd') . '-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            "INSERT INTO sales_dispatch_invoices (tenant_id, invoice_no, date, buyer_name, buyer_state, buyer_gstin, item_description, variety, total_bags, bag_size_kg, total_weight_qtl, rate_per_qtl, subtotal, gst_rate_pct, cgst_amount, sgst_amount, igst_amount, gst_amount, grand_total, vehicle_no, driver_name, eway_bill_no, gate_pass_no, payment_status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)",
            [
                $tid, $invNo, date('Y-m-d'), $buyer, $buyerState, $buyerGstin,
                $request->string('item_description', 'Sorted Mill White Rice'),
                $request->string('variety', 'Sona Masoori'),
                $request->int('total_bags', 0), $request->float('bag_size_kg', 25.0),
                $weightQtl, $rate, $subtotal, $gstPct,
                $gstSplit['cgst_amount'], $gstSplit['sgst_amount'], $gstSplit['igst_amount'],
                $gstSplit['gst_amount'], $gstSplit['grand_total'],
                $vehicleNo, $request->string('driver_name'), $request->string('eway_bill_no'),
                $gatePassNo, date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_SALES_INVOICE', 'sales_dispatch_invoices', $res['lastInsertId'], ['invoice_no' => $invNo, 'grand_total' => $gstSplit['grand_total']]);

        if ($request->isAjax()) {
            Response::success(array_merge(['id' => $res['lastInsertId'], 'invoice_no' => $invNo, 'gate_pass_no' => $gatePassNo], $gstSplit), 'Tax invoice created.', 201);
        }
        Session::flash('success', "Tax Invoice {$invNo} & Gate Pass {$gatePassNo} generated!");
        Response::redirect('/modules/sales-dispatch');
    }

    public function printSalesInvoice(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $inv = Database::queryOne('SELECT * FROM sales_dispatch_invoices WHERE id = ? AND tenant_id = ?', [(int) $id, $tid]);
        if ($inv === null) {
            Response::redirect('/modules/sales-dispatch');
        }
        $this->render('documents/sales_invoice', [
            'pageTitle' => 'Tax Invoice ' . $inv['invoice_no'],
            'activeModule' => 'sales-dispatch',
            'inv' => $inv,
        ]);
    }
}
