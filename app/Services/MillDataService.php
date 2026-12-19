<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Database;

/**
 * Shared business formulas & live SQL aggregations for Rice Mill Management Software.
 */
final class MillDataService
{
    public static function paddyPurchaseMath(array $in): array
    {
        $netQtl = max(0.0, (float) ($in['net_weight_qtl'] ?? 0));
        $moistCut = max(0.0, (float) ($in['moisture_deduction_qtl'] ?? 0));
        $fmCut = max(0.0, (float) ($in['foreign_matter_deduction_qtl'] ?? 0));
        $billable = max(0.0, round($netQtl - $moistCut - $fmCut, 2));

        $rate = max(0.0, (float) ($in['rate_per_qtl'] ?? 0));
        $grossAmt = round($billable * $rate, 2);

        $freight = max(0.0, (float) ($in['transport_charges'] ?? 0));
        $hamali = max(0.0, (float) ($in['hamali_charges'] ?? 0));
        $otherDed = max(0.0, (float) ($in['other_deductions'] ?? 0));
        $netPayable = max(0.0, round($grossAmt - $freight - $hamali - $otherDed, 2));

        $adv = max(0.0, (float) ($in['advance_paid'] ?? 0));
        $balance = max(0.0, round($netPayable - $adv, 2));
        $status = $balance <= 0.01 ? 'PAID' : ($adv > 0 ? 'PARTIAL' : 'UNPAID');

        return [
            'billable_weight_qtl' => $billable,
            'gross_amount' => $grossAmt,
            'net_payable_amount' => $netPayable,
            'balance_amount' => $balance,
            'payment_status' => $status,
        ];
    }

    public static function qualityLabPrediction(float $moisturePct, float $brokenPct, float $fmPct, float $greenPct): array
    {
        $yield = 72.0 - max(0.0, ($moisturePct - 12.0) * 0.4) - ($brokenPct * 0.85) - ($fmPct * 0.7) - ($greenPct * 0.45);
        $yield = round(max(45.0, min(72.0, $yield)), 2);

        $grade = 'GRADE_A_PREMIUM';
        if ($moisturePct > 17.5 || $brokenPct > 5.0 || $yield < 60.0) {
            $grade = 'GRADE_C_DISCOUNT';
        } elseif ($moisturePct > 14.5 || $brokenPct > 2.5 || $yield < 65.0) {
            $grade = 'GRADE_B_STANDARD';
        }

        return [
            'predicted_head_rice_yield_pct' => $yield,
            'grade_status' => $grade,
        ];
    }

    public static function dashboardSummary(int $tenantId): array
    {
        $pur = Database::queryOne(
            'SELECT COALESCE(SUM(billable_weight_qtl), 0) AS qtl, COALESCE(SUM(net_payable_amount), 0) AS val, COUNT(*) AS cnt
             FROM paddy_purchases WHERE tenant_id = ?',
            [$tenantId]
        );
        $mill = Database::queryOne(
            'SELECT COALESCE(SUM(input_paddy_qtl), 0) AS inp_qtl, COALESCE(SUM(output_head_rice_qtl), 0) AS head_qtl, COALESCE(AVG(head_rice_yield_pct), 67.0) AS avg_hry
             FROM milling_runs WHERE tenant_id = ?',
            [$tenantId]
        );
        $sales = Database::queryOne(
            'SELECT COALESCE(SUM(total_weight_qtl), 0) AS qtl, COALESCE(SUM(grand_total), 0) AS val, COUNT(*) AS cnt
             FROM sales_dispatch_invoices WHERE tenant_id = ?',
            [$tenantId]
        );
        $wb = Database::queryOne(
            "SELECT COUNT(*) AS cnt FROM weighbridge_entries WHERE tenant_id = ? AND status = 'FIRST_WEIGHT_PENDING'",
            [$tenantId]
        );
        $cmr = Database::queryOne(
            'SELECT COALESCE(SUM(pending_delivery_qtl), 0) AS pending_qtl FROM custom_milling_orders WHERE tenant_id = ?',
            [$tenantId]
        );
        $fgi = Database::queryOne(
            'SELECT COALESCE(SUM(total_weight_qtl), 0) AS qtl, COALESCE(SUM(total_bags), 0) AS bags FROM finished_goods_inventory WHERE tenant_id = ?',
            [$tenantId]
        );
        $bp = Database::queryOne(
            'SELECT COALESCE(SUM(current_stock_qtl * rate_per_qtl), 0) AS val FROM by_product_stocks WHERE tenant_id = ?',
            [$tenantId]
        );
        $fin = Database::queryOne(
            "SELECT
                COALESCE(SUM(CASE WHEN voucher_type IN ('RECEIPT', 'SALES_RECEIPT') THEN amount ELSE 0 END), 0) AS receipts,
                COALESCE(SUM(CASE WHEN voucher_type IN ('PAYMENT', 'EXPENSE') THEN amount ELSE 0 END), 0) AS payments
             FROM finance_ledger_vouchers WHERE tenant_id = ?",
            [$tenantId]
        );

        $receipts = (float) ($fin['receipts'] ?? 0);
        $payments = (float) ($fin['payments'] ?? 0);

        return [
            'kpis' => [
                'paddy_procured_qtl' => round((float) ($pur['qtl'] ?? 0), 2),
                'total_purchase_value' => round((float) ($pur['val'] ?? 0), 2),
                'head_rice_milled_qtl' => round((float) ($mill['head_qtl'] ?? 0), 2),
                'avg_head_rice_yield' => round((float) ($mill['avg_hry'] ?? 67.0), 1),
                'total_sales_value' => round((float) ($sales['val'] ?? 0), 2),
                'sales_dispatched_qtl' => round((float) ($sales['qtl'] ?? 0), 2),
                'pending_weighbridge' => (int) ($wb['cnt'] ?? 0),
                'pending_cmr_qtl' => round((float) ($cmr['pending_qtl'] ?? 0), 2),
                'finished_rice_stock_qtl' => round((float) ($fgi['qtl'] ?? 0), 2),
                'finished_rice_bags' => (int) ($fgi['bags'] ?? 0),
                'byproduct_stock_value' => round((float) ($bp['val'] ?? 0), 2),
                'total_receipts' => round($receipts, 2),
                'net_cash_flow' => round($receipts - $payments, 2),
            ],
            'godowns' => Database::query('SELECT * FROM godowns WHERE tenant_id = ? ORDER BY id ASC', [$tenantId]),
            'recent_milling' => Database::query('SELECT * FROM milling_runs WHERE tenant_id = ? ORDER BY id DESC LIMIT 6', [$tenantId]),
            'recent_sales' => Database::query('SELECT * FROM sales_dispatch_invoices WHERE tenant_id = ? ORDER BY id DESC LIMIT 6', [$tenantId]),
        ];
    }
}
