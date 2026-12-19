<?php
use App\Core\Formatter;
use App\Core\IndiaStandards;
$states = IndiaStandards::stateNames();
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Customers &amp; Milling Parties</h1>
    <p class="page-subtitle">Wholesalers, institutional buyers, exporters, and Custom Milling (CMR) parties</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Active Customers</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_count'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Custom Milling Parties</div>
    <div class="kpi-value mono"><?= (int) ($stats['custom_parties'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Total Receivables</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_receivable'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Pan-India GST Engine</div>
    <div class="kpi-value" style="font-size:15px;color:#059669">CGST/SGST &amp; IGST Ready</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Add New Customer / Trade Party</h2>
  <form method="POST" action="/modules/customers">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Customer Type *</label>
        <select name="customer_type" class="select">
          <option value="WHOLESALER">Wholesale Grain Dealer</option>
          <option value="RETAILER">Supermarket / Retailer</option>
          <option value="EXPORTER">Rice Exporter</option>
          <option value="CUSTOM_MILLING">Custom Milling (Job Work)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Contact Person Name *</label>
        <input type="text" name="name" class="input" required />
      </div>
      <div class="form-group">
        <label class="form-label">Business / Firm Name</label>
        <input type="text" name="business_name" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">Mobile Number *</label>
        <input type="text" name="phone" class="input mono" required />
      </div>
      <div class="form-group">
        <label class="form-label">GSTIN (15 Digits)</label>
        <input type="text" name="gstin" class="input mono" placeholder="e.g. 36AABCB1122C1Z9" />
      </div>
      <div class="form-group">
        <label class="form-label">State *</label>
        <select name="state" class="select">
          <?php foreach ($states as $st): ?>
            <option value="<?= Formatter::e($st) ?>" <?= $st === 'Telangana' ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Email Address</label>
        <input type="email" name="email" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">Billing Address</label>
        <input type="text" name="address" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">Opening Receivable (&#8377;)</label>
        <input type="number" step="0.01" min="0" name="opening_balance" class="input mono" value="0" />
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
      <label style="font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px">
        <input type="checkbox" name="supports_custom_milling" value="1" /> Eligible for Segregated Custom Milling (Job Work)
      </label>
      <button type="submit" class="btn btn-primary">+ Save Customer</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Customer &amp; Party Directory</h2>
  <div class="table-wrap">
    <?php if (empty($customers)): ?>
      <div class="empty-state">No customers registered yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Code &amp; Business</th>
            <th>Segment</th>
            <th>State &amp; Contact</th>
            <th>GSTIN</th>
            <th>CMR Eligible</th>
            <th class="text-right">Receivable</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($customers as $c): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($c['code']) ?></strong> &bull; <?= Formatter::e($c['business_name'] ?: $c['name']) ?></td>
              <td><span class="badge badge-blue"><?= Formatter::e($c['customer_type']) ?></span></td>
              <td><?= Formatter::e($c['state']) ?> &bull; <span class="mono"><?= Formatter::e($c['phone']) ?></span></td>
              <td class="mono"><?= Formatter::e($c['gstin'] ?: '—') ?></td>
              <td><?= (int) $c['supports_custom_milling'] === 1 ? '<span class="badge badge-emerald">Yes</span>' : 'No' ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $c['current_balance']) ?></strong></td>
              <td class="text-right">
                <form method="POST" action="/modules/customers/<?= (int) $c['id'] ?>/delete" style="margin:0;display:inline">
                  <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
                  <button type="submit" class="btn btn-danger btn-sm">Remove</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
