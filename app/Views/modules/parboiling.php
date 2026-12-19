<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Hydrothermal Parboiling &amp; Drying</h1>
    <p class="page-subtitle">Soaking vats, boiler steam curing, LSU dryer moisture reduction &amp; husk fuel tracking</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Batches</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_batches'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Active Drying (Qtl)</div>
    <div class="kpi-value mono" style="color:#d97706"><?= Formatter::qtl((float) ($stats['active_drying_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Completed Parboiled</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::qtl((float) ($stats['completed_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Boiler Steam Spec</div>
    <div class="kpi-value mono">4.5 Bar</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Start Parboiling &amp; LSU Drying Batch</h2>
  <form method="POST" action="/modules/parboiling">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Process Type *</label>
        <select name="process_type" class="select">
          <option value="PARBOILED_SINGLE_STEAM">Single Steam Curing</option>
          <option value="DOUBLE_BOILED">Double Boiled Parboiling</option>
          <option value="DRYING_ONLY">Direct LSU Column Drying</option>
        </select>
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
        <label class="form-label">Input Paddy (Quintals) *</label>
        <input type="number" step="0.1" min="1" name="input_qtl" class="input mono" required value="180" />
      </div>
      <div class="form-group">
        <label class="form-label">Soaking Vat No</label>
        <input type="text" name="soaking_vat_no" class="input mono" value="VAT-01" />
      </div>
      <div class="form-group">
        <label class="form-label">Dryer Column No</label>
        <input type="text" name="dryer_column_no" class="input mono" value="LSU-DRYER-A" />
      </div>
      <div class="form-group">
        <label class="form-label">Boiler Steam (Bar)</label>
        <input type="number" step="0.1" min="1" name="boiler_steam_pressure_bar" class="input mono" value="4.5" />
      </div>
      <div class="form-group">
        <label class="form-label">Start Moisture %</label>
        <input type="number" step="0.1" min="8" max="35" name="initial_moisture_pct" class="input mono" value="16.2" />
      </div>
      <div class="form-group">
        <label class="form-label">Target Moisture %</label>
        <input type="number" step="0.1" min="8" max="20" name="final_moisture_pct" class="input mono" value="13.8" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Start Parboiling Batch</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Parboiling &amp; Drying Batches</h2>
  <div class="table-wrap">
    <?php if (empty($batches)): ?>
      <div class="empty-state">No parboiling batches logged yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Batch No</th>
            <th>Process &amp; Variety</th>
            <th class="text-right">Input (Qtl)</th>
            <th>Vat &amp; Dryer</th>
            <th class="text-right">Moisture Drop</th>
            <th>Status</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($batches as $b): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($b['batch_no']) ?></strong></td>
              <td><?= Formatter::e($b['paddy_variety']) ?> <div style="font-size:11px;color:#64748b"><?= Formatter::e($b['process_type']) ?></div></td>
              <td class="text-right mono"><?= number_format((float) $b['input_qtl'], 2) ?></td>
              <td class="mono" style="font-size:12px"><?= Formatter::e($b['soaking_vat_no'] . ' / ' . $b['dryer_column_no']) ?></td>
              <td class="text-right mono"><?= $b['initial_moisture_pct'] ?>% &#8594; <?= $b['final_moisture_pct'] ?>%</td>
              <td><span class="badge <?= $b['status'] === 'COMPLETED' ? 'badge-emerald' : 'badge-amber' ?>"><?= Formatter::e($b['status']) ?></span></td>
              <td class="text-right">
                <?php if ($b['status'] !== 'COMPLETED'): ?>
                  <form method="POST" action="/modules/parboiling/<?= (int) $b['id'] ?>/complete" style="margin:0;display:inline">
                    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
                    <button type="submit" class="btn btn-emerald btn-sm">Mark Done</button>
                  </form>
                <?php else: ?>
                  <span style="font-size:11.5px;color:#64748b">Done</span>
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
