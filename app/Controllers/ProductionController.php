<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

/**
 * Handles Modules 6, 7, 8 & 9:
 * - Hydrothermal Parboiling & Drying
 * - Milling & Emery Whitening (Auto-accrues Bran 8% & Husk 22% to By-Product Stocks)
 * - AI Optical Color Sorting (Sortex purity & rejections)
 * - Finished Goods & Godowns (Stack lots, bags -> weight Qtl)
 */
final class ProductionController extends BaseController
{
    public function parboilingIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM parboiling_batches WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $varieties = Database::query('SELECT name FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1 ORDER BY id ASC', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_batches,
                COALESCE(SUM(CASE WHEN status != 'COMPLETED' THEN input_qtl ELSE 0 END), 0) AS active_drying_qtl,
                COALESCE(SUM(CASE WHEN status = 'COMPLETED' THEN input_qtl ELSE 0 END), 0) AS completed_qtl
             FROM parboiling_batches WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/parboiling', [
            'pageTitle' => 'Hydrothermal Parboiling & Drying',
            'activeModule' => 'parboiling',
            'batches' => $rows,
            'varieties' => $varieties,
            'stats' => $stats,
        ]);
    }

    public function storeParboiling(Request $request): void
    {
        $tid = $this->tenantId();
        $inputQtl = $request->float('input_qtl', 0.0);
        if ($inputQtl <= 0) {
            if ($request->isAjax()) {
                Response::error('Input Paddy Qtl must be positive.', 422);
            }
            Session::flash('error', 'Input Paddy Qtl must be greater than 0.');
            Response::redirect('/modules/parboiling');
        }

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM parboiling_batches WHERE tenant_id = ?', [$tid]);
        $batchNo = 'PB-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            "INSERT INTO parboiling_batches (tenant_id, batch_no, start_time, soaking_vat_no, paddy_variety, input_qtl, process_type, boiler_steam_pressure_bar, initial_moisture_pct, final_moisture_pct, dryer_column_no, husk_fuel_used_kg, status, operator_name, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRYING', ?, ?)",
            [
                $tid, $batchNo, date('Y-m-d H:i'), $request->string('soaking_vat_no', 'VAT-01'),
                $request->string('paddy_variety', 'Sona Masoori'), $inputQtl,
                $request->string('process_type', 'PARBOILED_SINGLE_STEAM'),
                $request->float('boiler_steam_pressure_bar', 4.5),
                $request->float('initial_moisture_pct', 16.0),
                $request->float('final_moisture_pct', 13.8),
                $request->string('dryer_column_no', 'LSU-DRYER-A'),
                $request->float('husk_fuel_used_kg', round($inputQtl * 12, 1)),
                $request->string('operator_name', 'Boiler Operator'),
                date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_PARBOIL', 'parboiling_batches', $res['lastInsertId'], ['batch_no' => $batchNo, 'input_qtl' => $inputQtl]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'batch_no' => $batchNo], 'Parboiling batch started.', 201);
        }
        Session::flash('success', "Parboiling batch {$batchNo} started.");
        Response::redirect('/modules/parboiling');
    }

    public function completeParboiling(Request $request, string $id): void
    {
        $tid = $this->tenantId();
        $bid = (int) $id;
        Database::execute(
            "UPDATE parboiling_batches SET status = 'COMPLETED', completion_time = ? WHERE id = ? AND tenant_id = ?",
            [date('Y-m-d H:i'), $bid, $tid]
        );
        if ($request->isAjax()) {
            Response::success(['id' => $bid, 'status' => 'COMPLETED'], 'Batch completed.');
        }
        Session::flash('success', 'Batch marked COMPLETED.');
        Response::redirect('/modules/parboiling');
    }

    public function millingIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM milling_runs WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $varieties = Database::query('SELECT name FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1 ORDER BY id ASC', [$tid]);
        $stats = Database::queryOne(
            'SELECT
                COUNT(*) AS total_runs,
                COALESCE(SUM(input_paddy_qtl), 0) AS total_input_qtl,
                COALESCE(SUM(output_head_rice_qtl), 0) AS head_rice_qtl,
                COALESCE(AVG(head_rice_yield_pct), 0) AS avg_hry
             FROM milling_runs WHERE tenant_id = ?',
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/milling', [
            'pageTitle' => 'Milling & Emery Whitening',
            'activeModule' => 'milling',
            'runs' => $rows,
            'varieties' => $varieties,
            'stats' => $stats,
        ]);
    }

    public function storeMilling(Request $request): void
    {
        $tid = $this->tenantId();
        $inputQtl = $request->float('input_paddy_qtl', 0.0);
        if ($inputQtl <= 0) {
            if ($request->isAjax()) {
                Response::error('Paddy intake Qtl must be positive.', 422);
            }
            Session::flash('error', 'Paddy intake Qtl must be greater than 0.');
            Response::redirect('/modules/milling');
        }

        $expectedHry = $request->float('expected_hry_pct', 67.0);
        $headRice = $request->float('output_head_rice_qtl', round($inputQtl * ($expectedHry / 100.0), 2));
        $broken = $request->float('output_broken_rice_qtl', round($inputQtl * 0.07, 2));
        $bran = round($inputQtl * 0.08, 2);
        $husk = round($inputQtl * 0.22, 2);
        $hryPct = round(($headRice / $inputQtl) * 100.0, 2);
        $recPct = round((($headRice + $broken + $bran) / $inputQtl) * 100.0, 2);

        $res = Database::transaction(static function () use ($tid, $request, $inputQtl, $headRice, $broken, $bran, $husk, $hryPct, $recPct): array {
            $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM milling_runs WHERE tenant_id = ?', [$tid]);
            $runNo = 'MILL-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);
            $today = date('Y-m-d');
            $now = date('Y-m-d H:i:s');

            $ins = Database::execute(
                "INSERT INTO milling_runs (tenant_id, run_no, run_date, paddy_variety, milling_line, input_paddy_qtl, output_head_rice_qtl, output_broken_rice_qtl, output_bran_qtl, output_husk_qtl, head_rice_yield_pct, total_recovery_pct, polisher_mist_flow_lph, status, supervisor_name, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?)",
                [
                    $tid, $runNo, $today, $request->string('paddy_variety', 'Sona Masoori'),
                    $request->string('milling_line', 'LINE_A_8TPH'),
                    $inputQtl, $headRice, $broken, $bran, $husk, $hryPct, $recPct,
                    $request->float('polisher_mist_flow_lph', 12.5),
                    $request->string('supervisor_name', 'Mill Supervisor'), $now,
                ]
            );

            // Auto-accrue bran & husk in by_product_stocks
            Database::execute(
                "UPDATE by_product_stocks SET current_stock_qtl = current_stock_qtl + ?, last_updated = ? WHERE tenant_id = ? AND category = 'BRAN'",
                [$bran, $today, $tid]
            );
            Database::execute(
                "UPDATE by_product_stocks SET current_stock_qtl = current_stock_qtl + ?, last_updated = ? WHERE tenant_id = ? AND category = 'HUSK'",
                [$husk, $today, $tid]
            );

            return ['id' => $ins['lastInsertId'], 'run_no' => $runNo, 'bran_accrued' => $bran, 'husk_accrued' => $husk];
        });

        $this->audit('CREATE_MILLING_RUN', 'milling_runs', $res['id'], $res);

        if ($request->isAjax()) {
            Response::success($res, 'Milling run saved & by-products accrued.', 201);
        }
        Session::flash('success', "Milling Run {$res['run_no']} recorded! Auto-added {$bran} Qtl Bran & {$husk} Qtl Husk to By-Product Stocks.");
        Response::redirect('/modules/milling');
    }

    public function colorSortingIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM color_sorting_runs WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $stats = Database::queryOne(
            'SELECT
                COUNT(*) AS total_runs,
                COALESCE(SUM(accepted_rice_qtl), 0) AS accepted_qtl,
                COALESCE(SUM(rejected_defects_kg), 0) AS rejected_kg,
                COALESCE(AVG(purity_pct), 99.8) AS avg_purity
             FROM color_sorting_runs WHERE tenant_id = ?',
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/color_sorting', [
            'pageTitle' => 'AI Optical Color Sorting',
            'activeModule' => 'color-sorting',
            'runs' => $rows,
            'stats' => $stats,
        ]);
    }

    public function storeColorSorting(Request $request): void
    {
        $tid = $this->tenantId();
        $feedQtl = $request->float('input_feed_qtl', 0.0);
        if ($feedQtl <= 0) {
            if ($request->isAjax()) {
                Response::error('Input feed Qtl must be greater than 0.', 422);
            }
            Session::flash('error', 'Input feed Qtl must be greater than 0.');
            Response::redirect('/modules/color-sorting');
        }

        $blackPct = $request->float('black_peck_rejection_pct', 0.15);
        $chalkPct = $request->float('chalky_grain_rejection_pct', 0.10);
        $totalRejPct = $blackPct + $chalkPct;
        $rejKg = round($feedQtl * 100.0 * ($totalRejPct / 100.0), 2);
        $acceptedQtl = round($feedQtl - ($rejKg / 100.0), 2);
        $purityPct = round(100.0 - $totalRejPct, 2);

        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM color_sorting_runs WHERE tenant_id = ?', [$tid]);
        $batchNo = 'SRT-' . date('Y') . '-' . str_pad((string) ((int) ($cntRow['cnt'] ?? 0) + 1), 3, '0', STR_PAD_LEFT);

        $res = Database::execute(
            "INSERT INTO color_sorting_runs (tenant_id, batch_no, run_date, chute_channels_active, rice_grade, input_feed_qtl, accepted_rice_qtl, rejected_defects_kg, black_peck_rejection_pct, chalky_grain_rejection_pct, purity_pct, status, operator_name, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?)",
            [
                $tid, $batchNo, date('Y-m-d'), $request->int('chute_channels_active', 12),
                $request->string('rice_grade', 'RAW_SONA_PREMIUM'), $feedQtl, $acceptedQtl, $rejKg,
                $blackPct, $chalkPct, $purityPct, $request->string('operator_name', 'Sortex Operator'),
                date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_SORTEX', 'color_sorting_runs', $res['lastInsertId'], ['batch_no' => $batchNo, 'purity_pct' => $purityPct]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'batch_no' => $batchNo, 'purity_pct' => $purityPct], 'Sortex run recorded.', 201);
        }
        Session::flash('success', "Sortex Run {$batchNo} saved ({$purityPct}% purity, {$acceptedQtl} Qtl clean).");
        Response::redirect('/modules/color-sorting');
    }

    public function finishedGoodsIndex(Request $request): void
    {
        $tid = $this->tenantId();
        $rows = Database::query('SELECT * FROM finished_goods_inventory WHERE tenant_id = ? ORDER BY id DESC LIMIT 100', [$tid]);
        $godowns = Database::query('SELECT name FROM godowns WHERE tenant_id = ? AND is_active = 1', [$tid]);
        $varieties = Database::query('SELECT name FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1', [$tid]);
        $stats = Database::queryOne(
            "SELECT
                COUNT(*) AS total_lots,
                COALESCE(SUM(total_bags), 0) AS total_bags,
                COALESCE(SUM(total_weight_qtl), 0) AS total_qtl,
                COALESCE(SUM(CASE WHEN item_type = 'BROKEN_RICE' THEN total_weight_qtl ELSE 0 END), 0) AS broken_qtl
             FROM finished_goods_inventory WHERE tenant_id = ?",
            [$tid]
        );

        if ($request->isAjax()) {
            Response::success(['items' => $rows, 'summary' => $stats]);
        }
        $this->render('modules/finished_goods', [
            'pageTitle' => 'Finished Goods & Godowns',
            'activeModule' => 'finished-goods',
            'lots' => $rows,
            'godowns' => $godowns,
            'varieties' => $varieties,
            'stats' => $stats,
        ]);
    }

    public function storeFinishedGood(Request $request): void
    {
        $tid = $this->tenantId();
        $bags = $request->int('total_bags', 0);
        $bagSizeKg = $request->float('bag_size_kg', 25.0);
        if ($bags <= 0 || $bagSizeKg <= 0 || $request->string('item_name') === '') {
            if ($request->isAjax()) {
                Response::error('Item Name, positive Bag Count & Bag Size are required.', 422);
            }
            Session::flash('error', 'Item Name, positive Bags Count & Bag Size are required.');
            Response::redirect('/modules/finished-goods');
        }

        $totalQtl = round(($bags * $bagSizeKg) / 100.0, 2);
        $cntRow = Database::queryOne('SELECT COUNT(*) AS cnt FROM finished_goods_inventory WHERE tenant_id = ?', [$tid]);
        $seq = (int) ($cntRow['cnt'] ?? 0) + 1;
        $lotNo = 'FG-' . date('Y') . '-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
        $qrRef = 'QR-' . $lotNo . '-' . strtoupper(bin2hex(random_bytes(2)));

        $res = Database::execute(
            'INSERT INTO finished_goods_inventory (tenant_id, lot_no, item_name, item_type, variety, godown_name, stack_no, bag_size_kg, total_bags, total_weight_qtl, packaging_type, manufacture_date, qr_code_ref, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $tid, $lotNo, $request->string('item_name'), $request->string('item_type', 'HEAD_RICE'),
                $request->string('variety', 'Sona Masoori'), $request->string('godown_name', 'Finished Rice Godown B'),
                $request->string('stack_no', 'STK-1'), $bagSizeKg, $bags, $totalQtl,
                $request->string('packaging_type', 'PP_BAG'), date('Y-m-d'), $qrRef, date('Y-m-d H:i:s'),
            ]
        );
        $this->audit('CREATE_FINISHED_GOOD', 'finished_goods_inventory', $res['lastInsertId'], ['lot_no' => $lotNo, 'total_weight_qtl' => $totalQtl]);

        if ($request->isAjax()) {
            Response::success(['id' => $res['lastInsertId'], 'lot_no' => $lotNo, 'total_weight_qtl' => $totalQtl, 'qr_code_ref' => $qrRef], 'Finished goods lot saved.', 201);
        }
        Session::flash('success', "Lot {$lotNo} added ({$totalQtl} Qtl packed, {$qrRef}).");
        Response::redirect('/modules/finished-goods');
    }
}
