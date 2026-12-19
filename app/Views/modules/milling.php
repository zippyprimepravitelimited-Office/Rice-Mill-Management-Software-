<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Milling &amp; Emery Whitening</h1>
    <p class="page-subtitle">De-husking, emery whitener runs, head rice yield % &amp; automatic Bran (8%) / Husk (22%) accrual</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Milling Runs</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_runs'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Paddy Milled</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['total_input_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Head Rice Produced</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::qtl((float) ($stats['head_rice_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Avg Head Rice Yield</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['avg_hry'] ?? 0), 1) ?>%</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Record Milling &amp; Whitening Run</h2>
  <form method="POST" action="/modules/milling">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Paddy Variety *</label>
        <select name="paddy_variety" class="select">
          <?php foreach ($varieties as $v): ?>
            <option value="<?= Formatter::e($v['name']) ?>"><?= Formatter::e($v['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Milling Line *</label>
        <select name="milling_line" class="select">
          <option value="LINE_A_8TPH">Line A — 8 TPH Automated</option>
          <option value="LINE_B_4TPH">Line B — 4 TPH Specialty</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Paddy Intake (Qtl) *</label>
        <input type="number" step="0.01" min="1" name="input_paddy_qtl" class="input mono" required value="200" />
      </div>
      <div class="form-group">
        <label class="form-label">Expected HRY %</label>
        <input type="number" step="0.1" min="40" max="75" name="expected_hry_pct" class="input mono" value="67" />
      </div>
      <div class="form-group">
        <label class="form-label">Water Mist Polisher (LPH)</label>
        <input type="number" step="0.5" min="0" name="polisher_mist_flow_lph" class="input mono" value="12.5" />
      </div>
      <div class="form-group">
        <label class="form-label">Shift Supervisor</label>
        <input type="text" name="supervisor_name" class="input" value="Shift Supervisor" />
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
      <span style="font-size:12px;color:#64748b">Automatically accrues 8% Rice Bran &amp; 22% Husk into By-Product Stock bins.</span>
      <button type="submit" class="btn btn-primary">+ Log Milling Run</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Milling Production Runs</h2>
  <div class="table-wrap">
    <?php if (empty($runs)): ?>
      <div class="empty-state">No milling runs logged yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Run No &amp; Date</th>
            <th>Variety &amp; Line</th>
            <th class="text-right">Input (Qtl)</th>
            <th class="text-right">Head Rice</th>
            <th class="text-right">Broken</th>
            <th class="text-right">Bran (8%)</th>
            <th class="text-right">Husk (22%)</th>
            <th class="text-right">HRY %</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($runs as $r): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($r['run_no']) ?></strong><div style="font-size:11px;color:#64748b"><?= Formatter::ddmmyyyy($r['run_date']) ?></div></td>
              <td><?= Formatter::e($r['paddy_variety']) ?> <div style="font-size:11px;color:#64748b"><?= Formatter::e($r['milling_line']) ?></div></td>
              <td class="text-right mono"><?= number_format((float) $r['input_paddy_qtl'], 2) ?></td>
              <td class="text-right mono"><strong><?= number_format((float) $r['output_head_rice_qtl'], 2) ?></strong></td>
              <td class="text-right mono"><?= number_format((float) $r['output_broken_rice_qtl'], 2) ?></td>
              <td class="text-right mono"><?= number_format((float) $r['output_bran_qtl'], 2) ?></td>
              <td class="text-right mono"><?= number_format((float) $r['output_husk_qtl'], 2) ?></td>
              <td class="text-right"><span class="badge badge-emerald"><?= number_format((float) $r['head_rice_yield_pct'], 1) ?>%</span></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
