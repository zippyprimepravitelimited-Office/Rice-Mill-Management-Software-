<?php
use App\Core\Formatter;
$s = $inv;
$c = $activeCompany;
?>
<div class="page-header no-print">
  <div>
    <h1 class="page-title">GST Tax Invoice &amp; Gate Pass</h1>
    <p class="page-subtitle"><?= Formatter::e($s['invoice_no']) ?></p>
  </div>
  <div style="display:flex;gap:8px">
    <a href="/modules/sales-dispatch" class="btn btn-secondary btn-sm">&#8592; Back to Sales</a>
    <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Print Invoice</button>
  </div>
</div>

<div class="card" style="max-width:760px;margin:0 auto;padding:24px">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:16px">
    <div>
      <h2 style="margin:0;font-size:20px;font-weight:800"><?= Formatter::e($c['name'] ?? 'Rice Mill') ?></h2>
      <div style="font-size:12px;color:#475569"><?= Formatter::e($c['address'] ?? '') ?>, <?= Formatter::e($c['state'] ?? '') ?></div>
      <div class="mono" style="font-size:12px;color:#334155">GSTIN: <?= Formatter::e($c['gstin'] ?: 'N/A') ?> &bull; FSSAI: <?= Formatter::e($c['fssai_number'] ?: 'N/A') ?></div>
    </div>
    <div style="text-align:right">
      <div style="font-size:16px;font-weight:800;color:#1d4ed8">TAX INVOICE</div>
      <div class="mono"><strong><?= Formatter::e($s['invoice_no']) ?></strong></div>
      <div style="font-size:12px;color:#64748b">Date: <?= Formatter::ddmmyyyy($s['date']) ?></div>
    </div>
  </div>

  <div class="preview-grid" style="margin-bottom:16px">
    <div class="preview-field">
      <div class="preview-label">Billed To Buyer</div>
      <div class="preview-val"><?= Formatter::e($s['buyer_name']) ?></div>
      <div style="font-size:12px;color:#64748b">State: <?= Formatter::e($s['buyer_state']) ?> &bull; GSTIN: <span class="mono"><?= Formatter::e($s['buyer_gstin'] ?: 'Unregistered') ?></span></div>
    </div>
    <div class="preview-field">
      <div class="preview-label">Dispatch &amp; Gate Pass</div>
      <div class="preview-val mono"><?= Formatter::e($s['gate_pass_no']) ?> &bull; <?= Formatter::e($s['vehicle_no']) ?></div>
      <div style="font-size:12px;color:#64748b">E-Way Bill: <span class="mono"><?= Formatter::e($s['eway_bill_no'] ?: 'N/A') ?></span></div>
    </div>
  </div>

  <table class="erp-table" style="border:1px solid #e2e8f0">
    <thead>
      <tr><th>Item &amp; Variety</th><th class="text-right">Bags</th><th class="text-right">Weight (Qtl)</th><th class="text-right">Rate</th><th class="text-right">Taxable Value</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong><?= Formatter::e($s['item_description']) ?></strong> (<?= Formatter::e($s['variety']) ?>)</td>
        <td class="text-right mono"><?= (int) $s['total_bags'] ?></td>
        <td class="text-right mono"><?= number_format((float) $s['total_weight_qtl'], 2) ?></td>
        <td class="text-right mono"><?= Formatter::inr((float) $s['rate_per_qtl']) ?></td>
        <td class="text-right mono"><?= Formatter::inr((float) $s['subtotal']) ?></td>
      </tr>
    </tbody>
  </table>

  <div style="margin-top:16px;text-align:right;font-size:13.5px">
    <?php if ((float) $s['igst_amount'] > 0): ?>
      <div>IGST (<?= (float) $s['gst_rate_pct'] ?>%): <strong class="mono"><?= Formatter::inr((float) $s['igst_amount']) ?></strong></div>
    <?php else: ?>
      <div>CGST (<?= (float) $s['gst_rate_pct'] / 2 ?>%): <strong class="mono"><?= Formatter::inr((float) $s['cgst_amount']) ?></strong> &bull; SGST: <strong class="mono"><?= Formatter::inr((float) $s['sgst_amount']) ?></strong></div>
    <?php endif; ?>
    <div style="font-size:19px;font-weight:800;margin-top:6px">Grand Total: <span class="mono"><?= Formatter::inr((float) $s['grand_total']) ?></span></div>
  </div>
</div>
