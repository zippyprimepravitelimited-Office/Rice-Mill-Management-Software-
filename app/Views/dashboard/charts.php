<?php

use App\Core\Formatter;

$kpis = $summary['kpis'] ?? [];
$godowns = $summary['godowns'] ?? [];
$millingRuns = $summary['recent_milling'] ?? [];
$recentSales = $summary['recent_sales'] ?? [];
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Executive Operations Summary &amp; Analytics</h1>
    <p class="page-subtitle">Real-time SQLite / MySQL operational totals for <?= Formatter::e($activeCompany['name'] ?? 'Mill') ?></p>
  </div>
  <div style="display:flex;gap:8px">
    <a href="/" class="btn btn-secondary btn-sm">&#8592; Back to Home Boxes</a>
    <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Print Executive Report</button>
  </div>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Paddy Purchase Value</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($kpis['total_purchase_value'] ?? 0), 0) ?></div>
    <div class="kpi-sub"><?= Formatter::qtl((float) ($kpis['paddy_procured_qtl'] ?? 0)) ?> Procured</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Finished Rice Stock</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($kpis['finished_rice_stock_qtl'] ?? 0)) ?></div>
    <div class="kpi-sub"><?= (int) ($kpis['finished_rice_bags'] ?? 0) ?> Packed Bags Ready</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">By-Product Stock Value</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($kpis['byproduct_stock_value'] ?? 0), 0) ?></div>
    <div class="kpi-sub">Bran + Husk + Broken Inventory</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Net Cash Flow (Ledger)</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($kpis['net_cash_flow'] ?? 0), 0) ?></div>
    <div class="kpi-sub">Receipts <?= Formatter::inr((float) ($kpis['total_receipts'] ?? 0), 0) ?></div>
  </div>
</div>

<div class="form-grid-2">
  <div class="card">
    <h2 class="card-title">Active Godowns &amp; Warehouse Capacity</h2>
    <div class="table-wrap">
      <table class="erp-table">
        <thead>
          <tr>
            <th>Godown</th>
            <th>Type</th>
            <th class="text-right">Capacity (Qtl)</th>
            <th>Location</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($godowns as $g): ?>
            <tr>
              <td><strong><?= Formatter::e($g['name']) ?></strong> <span class="mono" style="font-size:11px;color:#64748b">(<?= Formatter::e($g['code']) ?>)</span></td>
              <td><span class="badge badge-blue"><?= Formatter::e($g['storage_type']) ?></span></td>
              <td class="text-right mono"><?= number_format((float) $g['capacity_quintals'], 0) ?></td>
              <td><?= Formatter::e($g['location'] ?? '—') ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <div class="card">
    <h2 class="card-title">Recent Milling Production Runs</h2>
    <?php if (empty($millingRuns)): ?>
      <div class="empty-state">No milling batches logged yet. Launch <strong>Milling &amp; Emery Whitening</strong> to record runs.</div>
    <?php else: ?>
      <div class="table-wrap">
        <table class="erp-table">
          <thead>
            <tr>
              <th>Run No</th>
              <th>Variety</th>
              <th class="text-right">Input (Qtl)</th>
              <th class="text-right">Head Rice</th>
              <th class="text-right">HRY %</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($millingRuns as $r): ?>
              <tr>
                <td class="mono"><?= Formatter::e($r['run_no']) ?></td>
                <td><?= Formatter::e($r['paddy_variety']) ?></td>
                <td class="text-right mono"><?= number_format((float) $r['input_paddy_qtl'], 2) ?></td>
                <td class="text-right mono"><?= number_format((float) $r['output_head_rice_qtl'], 2) ?></td>
                <td class="text-right"><span class="badge badge-emerald"><?= number_format((float) $r['head_rice_yield_pct'], 1) ?>%</span></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    <?php endif; ?>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Recent GST Sales &amp; Dispatch Invoices</h2>
  <?php if (empty($recentSales)): ?>
    <div class="empty-state">No sales invoices recorded yet. Open <strong>Sales &amp; Dispatch Challan</strong> to create GST bills.</div>
  <?php else: ?>
    <div class="table-wrap">
      <table class="erp-table">
        <thead>
          <tr>
            <th>Invoice No</th>
            <th>Date</th>
            <th>Buyer &amp; State</th>
            <th>Item</th>
            <th class="text-right">Weight (Qtl)</th>
            <th class="text-right">GST</th>
            <th class="text-right">Grand Total</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recentSales as $s): ?>
            <tr>
              <td class="mono"><?= Formatter::e($s['invoice_no']) ?></td>
              <td class="mono"><?= Formatter::ddmmyyyy($s['date']) ?></td>
              <td><?= Formatter::e($s['buyer_name']) ?> <span style="color:#64748b;font-size:11.5px">(<?= Formatter::e($s['buyer_state']) ?>)</span></td>
              <td><?= Formatter::e($s['variety']) ?></td>
              <td class="text-right mono"><?= number_format((float) $s['total_weight_qtl'], 2) ?></td>
              <td class="text-right mono"><?= Formatter::inr((float) $s['gst_amount']) ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $s['grand_total']) ?></strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>
