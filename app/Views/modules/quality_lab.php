<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Quality Lab &amp; Grading</h1>
    <p class="page-subtitle">Moisture analysis, grain length, broken % &amp; automated Head Rice Yield forecast</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Lab Samples</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_tests'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Grade A Premium</div>
    <div class="kpi-value mono" style="color:#059669"><?= (int) ($stats['grade_a_count'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Avg Moisture %</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['avg_moisture'] ?? 0), 1) ?>%</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Avg Est. HRY %</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['avg_yield'] ?? 0), 1) ?>%</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">New Paddy Quality Lab Inspection</h2>
  <form method="POST" action="/modules/quality-lab">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Farmer / Party Name *</label>
        <input type="text" name="party_name" class="input" required placeholder="e.g. Rajesh Farmer / Lot Party" />
      </div>
      <div class="form-group">
        <label class="form-label">Vehicle Truck No *</label>
        <input type="text" name="vehicle_no" class="input mono" required placeholder="e.g. TS05AA1234" />
      </div>
      <div class="form-group">
        <label class="form-label">Paddy Variety *</label>
        <select name="paddy_variety" class="select">
          <?php foreach ($varieties as $v): ?>
            <option value="<?= Formatter::e($v['name']) ?>"><?= Formatter::e($v['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Moisture % *</label>
        <input type="number" step="0.1" min="5" max="35" name="moisture_pct" class="input mono" required value="13.8" />
      </div>
      <div class="form-group">
        <label class="form-label">Grain Length (mm)</label>
        <input type="number" step="0.1" min="2" max="12" name="grain_length_mm" class="input mono" value="5.9" />
      </div>
      <div class="form-group">
        <label class="form-label">Broken Grain %</label>
        <input type="number" step="0.1" min="0" max="50" name="broken_pct" class="input mono" value="1.5" />
      </div>
      <div class="form-group">
        <label class="form-label">Foreign Matter %</label>
        <input type="number" step="0.1" min="0" max="20" name="foreign_matter_pct" class="input mono" value="0.6" />
      </div>
      <div class="form-group">
        <label class="form-label">Green / Chalky %</label>
        <input type="number" step="0.1" min="0" max="25" name="green_chalky_pct" class="input mono" value="1.2" />
      </div>
      <div class="form-group">
        <label class="form-label">Remarks / Sample Tag</label>
        <input type="text" name="remarks" class="input" placeholder="Optional QC notes or Lot ID" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button type="submit" class="btn btn-primary">+ Save Quality Inspection</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Quality Inspection Registry</h2>
  <div class="table-wrap">
    <?php if (empty($inspections)): ?>
      <div class="empty-state">No quality inspections logged yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Sample No</th>
            <th>Date &amp; Party</th>
            <th>Variety &amp; Truck</th>
            <th class="text-right">Moisture</th>
            <th class="text-right">Broken %</th>
            <th class="text-right">Est. Yield</th>
            <th>Grade</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($inspections as $q): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($q['sample_no']) ?></strong></td>
              <td><?= Formatter::e($q['party_name']) ?> <div style="font-size:11px;color:#64748b"><?= Formatter::ddmmyyyy($q['inspection_date']) ?></div></td>
              <td><?= Formatter::e($q['paddy_variety']) ?> &bull; <span class="mono"><?= Formatter::e($q['vehicle_no'] ?: '—') ?></span></td>
              <td class="text-right mono"><?= number_format((float) $q['moisture_pct'], 1) ?>%</td>
              <td class="text-right mono"><?= number_format((float) $q['broken_pct'], 1) ?>%</td>
              <td class="text-right mono"><strong><?= number_format((float) $q['predicted_head_rice_yield_pct'], 1) ?>%</strong></td>
              <td>
                <span class="badge <?= str_contains($q['grade_status'], 'GRADE_A') ? 'badge-emerald' : (str_contains($q['grade_status'], 'GRADE_B') ? 'badge-amber' : 'badge-red') ?>">
                  <?= Formatter::e($q['grade_status']) ?>
                </span>
              </td>
              <td style="font-size:12px;color:#475569"><?= Formatter::e($q['remarks'] ?: '—') ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
