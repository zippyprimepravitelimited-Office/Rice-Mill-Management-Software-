<?php
use App\Core\Formatter;
$t = $ticket;
$c = $activeCompany;
?>
<div class="page-header no-print">
  <div>
    <h1 class="page-title">Weighbridge Ticket Slip</h1>
    <p class="page-subtitle"><?= Formatter::e($t['ticket_no']) ?></p>
  </div>
  <div style="display:flex;gap:8px">
    <a href="/modules/weighbridge" class="btn btn-secondary btn-sm">&#8592; Back to Weighbridge</a>
    <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Print Slip</button>
  </div>
</div>

<div class="card" style="max-width:680px;margin:0 auto;padding:24px">
  <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:16px">
    <h2 style="margin:0;font-size:20px;font-weight:800"><?= Formatter::e($c['name'] ?? 'Rice Mill') ?></h2>
    <div style="font-size:12.5px;color:#475569"><?= Formatter::e($c['address'] ?? '') ?> &bull; <?= Formatter::e($c['district'] ?? '') ?>, <?= Formatter::e($c['state'] ?? '') ?></div>
    <div style="margin-top:6px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em">Digital Weighbridge Slip</div>
  </div>

  <div class="preview-grid">
    <div class="preview-field"><div class="preview-label">Ticket No</div><div class="preview-val mono"><?= Formatter::e($t['ticket_no']) ?></div></div>
    <div class="preview-field"><div class="preview-label">Vehicle Truck No</div><div class="preview-val mono"><?= Formatter::e($t['vehicle_no']) ?></div></div>
    <div class="preview-field"><div class="preview-label">Direction / Operation</div><div class="preview-val"><?= Formatter::e($t['direction'] . ' — ' . $t['operation_type']) ?></div></div>
    <div class="preview-field"><div class="preview-label">Driver</div><div class="preview-val"><?= Formatter::e($t['driver_name'] ?: '—') ?></div></div>
    <div class="preview-field"><div class="preview-label">Gross Weight</div><div class="preview-val mono"><?= number_format((float) $t['gross_weight_kg'], 0) ?> KG</div></div>
    <div class="preview-field"><div class="preview-label">Tare Weight</div><div class="preview-val mono"><?= number_format((float) $t['tare_weight_kg'], 0) ?> KG</div></div>
    <div class="preview-field"><div class="preview-label">Net Weight (KG)</div><div class="preview-val mono" style="font-size:18px;color:#059669"><?= number_format((float) $t['net_weight_kg'], 0) ?> KG</div></div>
    <div class="preview-field"><div class="preview-label">Net Weight (Quintals)</div><div class="preview-val mono" style="font-size:18px;color:#1d4ed8"><?= number_format((float) $t['net_weight_qtl'], 2) ?> Qtl</div></div>
  </div>
</div>
