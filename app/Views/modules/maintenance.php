<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Mill Machinery Maintenance</h1>
    <p class="page-subtitle">Boiler, rubber-roll sheller, sortex &amp; emery whitener service logs with automatic DUE_SOON alerts</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Service Logs</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_logs'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Total Maintenance Spend</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_cost'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Due Soon Alerts</div>
    <div class="kpi-value mono" style="color:#d97706"><?= (int) ($stats['due_soon_count'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Alert Rule</div>
    <div class="kpi-value" style="font-size:14px">Next Due &le; 50 Hrs</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Record Machinery Service / Repair</h2>
  <form method="POST" action="/modules/maintenance">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Equipment / Machine Name *</label>
        <input type="text" name="equipment_name" class="input" required placeholder="e.g. Emery Whitener #2 / Husker Rubber Rolls" />
      </div>
      <div class="form-group">
        <label class="form-label">Machine Tag</label>
        <input type="text" name="machine_tag" class="input mono" value="WHT-02" />
      </div>
      <div class="form-group">
        <label class="form-label">Maintenance Type</label>
        <select name="maintenance_type" class="select">
          <option value="PREVENTIVE_SERVICE">Preventive Scheduled Service</option>
          <option value="BREAKDOWN_REPAIR">Breakdown / Emergency Repair</option>
          <option value="CALIBRATION">Sensor / Scale Calibration</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Current Running Hours *</label>
        <input type="number" step="1" min="0" name="operating_hours" class="input mono" required value="480" />
      </div>
      <div class="form-group">
        <label class="form-label">Next Service Due (Hours) *</label>
        <input type="number" step="1" min="0" name="next_service_due_hours" class="input mono" required value="500" />
      </div>
      <div class="form-group">
        <label class="form-label">Service Cost (&#8377;)</label>
        <input type="number" step="0.01" min="0" name="cost" class="input mono" value="3500" />
      </div>
      <div class="form-group">
        <label class="form-label">Parts Replaced</label>
        <input type="text" name="parts_replaced" class="input" placeholder="e.g. Rubber Rolls + Bearing 6308" />
      </div>
      <div class="form-group">
        <label class="form-label">Engineer / Technician</label>
        <input type="text" name="technician_name" class="input" value="Chief Mill Mechanic" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Save Service Log</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Machinery Service Ledger</h2>
  <div class="table-wrap">
    <?php if (empty($records)): ?>
      <div class="empty-state">No maintenance records logged yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr><th>Tag &amp; Date</th><th>Equipment Name</th><th>Type</th><th class="text-right">Running / Due Hrs</th><th>Parts Replaced</th><th class="text-right">Cost</th><th>Status</th></tr>
        </thead>
        <tbody>
          <?php foreach ($records as $m): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($m['machine_tag']) ?></strong> <span style="font-size:11px;color:#64748b"><?= Formatter::ddmmyyyy($m['service_date']) ?></span></td>
              <td><?= Formatter::e($m['equipment_name']) ?></td>
              <td><?= Formatter::e($m['maintenance_type']) ?></td>
              <td class="text-right mono"><?= (float) $m['operating_hours'] ?> / <?= (float) $m['next_service_due_hours'] ?> hrs</td>
              <td><?= Formatter::e($m['parts_replaced'] ?: '—') ?></td>
              <td class="text-right mono"><?= Formatter::inr((float) $m['cost']) ?></td>
              <td><span class="badge <?= $m['status'] === 'DUE_SOON' ? 'badge-red' : 'badge-emerald' ?>"><?= Formatter::e($m['status']) ?></span></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
