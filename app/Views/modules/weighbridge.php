<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Digital Weighbridge Terminal</h1>
    <p class="page-subtitle">Gate entry 1st weight, tare/gross 2nd weight computation, and printable Weighment Slips</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Tickets</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_tickets'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Pending 2nd Weight</div>
    <div class="kpi-value mono" style="color:#d97706"><?= (int) ($stats['pending_count'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Inward Net Paddy</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['inward_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Outward Net Dispatch</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['outward_qtl'] ?? 0)) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Record 1st Weight (Gate Entry)</h2>
  <form method="POST" action="/modules/weighbridge/first-weight">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Direction *</label>
        <select name="direction" class="select">
          <option value="INWARD">INWARD (Paddy Arrival)</option>
          <option value="OUTWARD">OUTWARD (Rice Dispatch)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Operation Purpose *</label>
        <select name="operation_type" class="select">
          <option value="PADDY_PURCHASE">Paddy Purchase</option>
          <option value="CUSTOM_MILLING">Custom Milling (CMR)</option>
          <option value="RICE_SALES">Finished Rice Sales</option>
          <option value="BYPRODUCT_SALE">By-Product Sale</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Vehicle / Truck No *</label>
        <input type="text" name="vehicle_no" class="input mono" required placeholder="e.g. TS05UA4488" />
      </div>
      <div class="form-group">
        <label class="form-label">1st Weight Type *</label>
        <select name="first_weight_type" class="select">
          <option value="GROSS">GROSS (Loaded Vehicle)</option>
          <option value="TARE">TARE (Empty Vehicle)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Scale Reading (KG) *</label>
        <input type="number" step="1" min="1" name="weight_kg" class="input mono" required placeholder="e.g. 28500" />
      </div>
      <div class="form-group">
        <label class="form-label">Driver Name</label>
        <input type="text" name="driver_name" class="input" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button type="submit" class="btn btn-primary">+ Capture 1st Weight</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Weighbridge Tickets Ledger</h2>
  <div class="table-wrap">
    <?php if (empty($tickets)): ?>
      <div class="empty-state">No weighbridge tickets yet. Record a 1st weight above.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Ticket No</th>
            <th>Direction &amp; Vehicle</th>
            <th class="text-right">Gross (KG)</th>
            <th class="text-right">Tare (KG)</th>
            <th class="text-right">Net Weight</th>
            <th>Status</th>
            <th class="text-right">Capture 2nd / Slip</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($tickets as $t): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($t['ticket_no']) ?></strong></td>
              <td><span class="badge badge-blue"><?= Formatter::e($t['direction']) ?></span> <strong class="mono"><?= Formatter::e($t['vehicle_no']) ?></strong></td>
              <td class="text-right mono"><?= number_format((float) $t['gross_weight_kg'], 0) ?></td>
              <td class="text-right mono"><?= number_format((float) $t['tare_weight_kg'], 0) ?></td>
              <td class="text-right mono"><strong><?= number_format((float) $t['net_weight_kg'], 0) ?> KG</strong> (<?= number_format((float) $t['net_weight_qtl'], 2) ?> Qtl)</td>
              <td>
                <?php if ($t['status'] === 'COMPLETED'): ?>
                  <span class="badge badge-emerald">Completed</span>
                <?php else: ?>
                  <span class="badge badge-amber">Pending 2nd</span>
                <?php endif; ?>
              </td>
              <td class="text-right">
                <?php if ($t['status'] !== 'COMPLETED'): ?>
                  <form method="POST" action="/modules/weighbridge/<?= (int) $t['id'] ?>/second-weight" style="display:inline-flex;gap:5px;align-items:center">
                    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
                    <input type="number" step="1" min="1" name="second_weight_kg" class="input mono" style="width:110px;padding:4px 6px" required placeholder="<?= $t['first_weight_type'] === 'GROSS' ? 'Tare KG' : 'Gross KG' ?>" />
                    <button type="submit" class="btn btn-emerald btn-sm">Complete</button>
                  </form>
                <?php else: ?>
                  <a href="/modules/weighbridge/<?= (int) $t['id'] ?>/slip" class="btn btn-secondary btn-sm">Print Slip</a>
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
