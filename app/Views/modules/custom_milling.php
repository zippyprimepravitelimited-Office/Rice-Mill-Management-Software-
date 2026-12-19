<?php
use App\Core\Formatter;
use App\Core\IndiaStandards;
$states = IndiaStandards::stateNames();
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Custom Milling (Job Work &amp; CMR)</h1>
    <p class="page-subtitle">Government FCI / Civil Supplies 67% outturn quota agreements, rice delivery &amp; job billing</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Active Agreements</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_jobs'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Govt / Party Paddy In</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['received_paddy_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">CMR Rice Delivered</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::qtl((float) ($stats['delivered_rice_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Pending CMR Quota</div>
    <div class="kpi-value mono" style="color:#d97706"><?= Formatter::qtl((float) ($stats['pending_cmr_qtl'] ?? 0)) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Register Custom Milling / CMR Agreement</h2>
  <form method="POST" action="/modules/custom-milling">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Customer / Govt Agency Name *</label>
        <input type="text" name="customer_name" class="input" required placeholder="e.g. TS Civil Supplies Corp / Party Name" />
      </div>
      <div class="form-group">
        <label class="form-label">Party Category</label>
        <select name="party_type" class="select">
          <option value="FCI_GOVERNMENT">FCI / State Civil Supplies</option>
          <option value="PRIVATE_JOB_WORK">Private Party Job Work</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">State</label>
        <select name="state" class="select">
          <?php foreach ($states as $st): ?>
            <option value="<?= Formatter::e($st) ?>" <?= $st === ($activeCompany['state'] ?? 'Telangana') ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Received Paddy (Qtl) *</label>
        <input type="number" step="0.01" min="1" name="received_paddy_qtl" class="input mono" required value="500" />
      </div>
      <div class="form-group">
        <label class="form-label">Bags Count</label>
        <input type="number" min="0" name="received_bags" class="input mono" value="1000" />
      </div>
      <div class="form-group">
        <label class="form-label">Outturn Ratio % *</label>
        <input type="number" step="0.1" min="50" max="75" name="agreed_outturn_ratio_pct" class="input mono" value="67" />
      </div>
      <div class="form-group">
        <label class="form-label">Milling Fee (&#8377;/Qtl)</label>
        <input type="number" step="1" min="0" name="milling_charge_per_qtl" class="input mono" value="150" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Save CMR Job Order</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">CMR &amp; Job Work Orders Ledger</h2>
  <div class="table-wrap">
    <?php if (empty($orders)): ?>
      <div class="empty-state">No CMR orders registered yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Job No</th>
            <th>Agency / Party</th>
            <th class="text-right">Paddy In (Qtl)</th>
            <th class="text-right">Expected Rice (67%)</th>
            <th class="text-right">Delivered</th>
            <th class="text-right">Pending Quota</th>
            <th>Status</th>
            <th class="text-right">Record Delivery</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($orders as $o): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($o['job_no']) ?></strong></td>
              <td><?= Formatter::e($o['customer_name']) ?> <div style="font-size:11px;color:#64748b"><?= Formatter::e($o['state']) ?></div></td>
              <td class="text-right mono"><?= number_format((float) $o['received_paddy_qtl'], 2) ?></td>
              <td class="text-right mono"><strong><?= number_format((float) $o['expected_rice_qtl'], 2) ?></strong></td>
              <td class="text-right mono"><?= number_format((float) $o['delivered_rice_qtl'], 2) ?></td>
              <td class="text-right mono" style="color:#d97706"><strong><?= number_format((float) $o['pending_delivery_qtl'], 2) ?></strong></td>
              <td><span class="badge <?= $o['job_status'] === 'COMPLETED' ? 'badge-emerald' : 'badge-amber' ?>"><?= Formatter::e($o['job_status']) ?></span></td>
              <td class="text-right">
                <?php if ((float) $o['pending_delivery_qtl'] > 0.01): ?>
                  <form method="POST" action="/modules/custom-milling/<?= (int) $o['id'] ?>/deliver" style="display:inline-flex;gap:5px">
                    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
                    <input type="number" step="0.01" min="0.1" name="deliver_qtl" class="input mono" style="width:90px;padding:4px 6px" required placeholder="Qtl" />
                    <button type="submit" class="btn btn-emerald btn-sm">Deliver</button>
                  </form>
                <?php else: ?>
                  <span style="font-size:11.5px;color:#059669;font-weight:700">Fulfilled</span>
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
