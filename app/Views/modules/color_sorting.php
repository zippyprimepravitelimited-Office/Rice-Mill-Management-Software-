<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">AI Optical Color Sorting</h1>
    <p class="page-subtitle">High-speed CCD Sortex chute control, black-peck &amp; chalky rejection &amp; purity % log</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Sortex Batches</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_runs'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Clean Sortex Rice</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::qtl((float) ($stats['accepted_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Rejected Defects</div>
    <div class="kpi-value mono" style="color:#dc2626"><?= number_format((float) ($stats['rejected_kg'] ?? 0), 1) ?> Kg</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Avg Purity Grade</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['avg_purity'] ?? 99.8), 2) ?>%</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Launch Optical Color Sorting Run</h2>
  <form method="POST" action="/modules/color-sorting">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Rice Grade / Variety *</label>
        <input type="text" name="rice_grade" class="input" required value="RAW_SONA_PREMIUM" />
      </div>
      <div class="form-group">
        <label class="form-label">Active Sortex Chutes *</label>
        <input type="number" min="1" max="24" name="chute_channels_active" class="input mono" value="12" />
      </div>
      <div class="form-group">
        <label class="form-label">Input Feed (Qtl) *</label>
        <input type="number" step="0.1" min="1" name="input_feed_qtl" class="input mono" required value="120" />
      </div>
      <div class="form-group">
        <label class="form-label">Black Peck Rejection %</label>
        <input type="number" step="0.01" min="0" max="10" name="black_peck_rejection_pct" class="input mono" value="0.15" />
      </div>
      <div class="form-group">
        <label class="form-label">Chalky Grain Rejection %</label>
        <input type="number" step="0.01" min="0" max="10" name="chalky_grain_rejection_pct" class="input mono" value="0.10" />
      </div>
      <div class="form-group">
        <label class="form-label">Sortex Operator</label>
        <input type="text" name="operator_name" class="input" value="Sortex Operator" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button type="submit" class="btn btn-primary">+ Log Color Sorting Run</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Optical Color Sorting Runs</h2>
  <div class="table-wrap">
    <?php if (empty($runs)): ?>
      <div class="empty-state">No color sorting runs recorded yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Batch No</th>
            <th>Rice Grade &amp; Chutes</th>
            <th class="text-right">Input (Qtl)</th>
            <th class="text-right">Clean Sortex</th>
            <th class="text-right">Rejected (Kg)</th>
            <th class="text-right">Purity %</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($runs as $s): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($s['batch_no']) ?></strong></td>
              <td><?= Formatter::e($s['rice_grade']) ?> (<?= (int) $s['chute_channels_active'] ?> chutes)</td>
              <td class="text-right mono"><?= number_format((float) $s['input_feed_qtl'], 2) ?></td>
              <td class="text-right mono"><strong><?= number_format((float) $s['accepted_rice_qtl'], 2) ?></strong></td>
              <td class="text-right mono"><?= number_format((float) $s['rejected_defects_kg'], 1) ?></td>
              <td class="text-right"><span class="badge badge-emerald"><?= number_format((float) $s['purity_pct'], 2) ?>%</span></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
