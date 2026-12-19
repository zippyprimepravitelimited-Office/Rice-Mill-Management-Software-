<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Farmers &amp; Suppliers</h1>
    <p class="page-subtitle">Manage direct growers, mandi agents, bank payment details, and payables</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Active Parties</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_count'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Grower Farmers</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_farmers'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Mandi Agents / Traders</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_agents'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Total Payable Due</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_payable'] ?? 0), 0) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Add New Farmer / Supplier</h2>
  <form method="POST" action="/modules/farmers">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Party Type *</label>
        <select name="party_type" class="select">
          <option value="FARMER">Farmer (Rythu)</option>
          <option value="MANDI_AGENT">Mandi Commission Agent</option>
          <option value="TRADER">Paddy Trader</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Full Name *</label>
        <input type="text" name="name" class="input" required placeholder="e.g. Ramulu Goud" />
      </div>
      <div class="form-group">
        <label class="form-label">Phone Number *</label>
        <input type="text" name="phone" class="input mono" required placeholder="10-digit mobile" />
      </div>
      <div class="form-group">
        <label class="form-label">Village / Town</label>
        <input type="text" name="village" class="input" placeholder="e.g. Vemulapally" />
      </div>
      <div class="form-group">
        <label class="form-label">Mandal / Taluka</label>
        <input type="text" name="mandal" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">District</label>
        <input type="text" name="district" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">Bank Name</label>
        <input type="text" name="bank_name" class="input" />
      </div>
      <div class="form-group">
        <label class="form-label">Account Number</label>
        <input type="text" name="bank_account_no" class="input mono" />
      </div>
      <div class="form-group">
        <label class="form-label">IFSC Code</label>
        <input type="text" name="ifsc_code" class="input mono" />
      </div>
      <div class="form-group">
        <label class="form-label">PAN / Aadhaar</label>
        <input type="text" name="pan_or_aadhar" class="input mono" />
      </div>
      <div class="form-group">
        <label class="form-label">Opening Payable Balance (&#8377;)</label>
        <input type="number" step="0.01" min="0" name="opening_balance" class="input mono" value="0" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Save Supplier</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Registered Farmers &amp; Suppliers Directory</h2>
  <div class="table-wrap">
    <?php if (empty($farmers)): ?>
      <div class="empty-state">No farmers or suppliers added yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Code &amp; Name</th>
            <th>Type</th>
            <th>Location</th>
            <th>Mobile</th>
            <th>Bank / IFSC</th>
            <th class="text-right">Balance Payable</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($farmers as $f): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($f['code']) ?></strong> &bull; <?= Formatter::e($f['name']) ?></td>
              <td><span class="badge badge-blue"><?= Formatter::e($f['party_type']) ?></span></td>
              <td><?= Formatter::e(trim(implode(', ', array_filter([$f['village'] ?? '', $f['district'] ?? '']))) ?: '—') ?></td>
              <td class="mono"><?= Formatter::e($f['phone']) ?></td>
              <td class="mono" style="font-size:12px"><?= Formatter::e(trim(($f['bank_name'] ?? '') . ' ' . ($f['ifsc_code'] ?? '')) ?: '—') ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $f['current_balance']) ?></strong></td>
              <td class="text-right">
                <form method="POST" action="/modules/farmers/<?= (int) $f['id'] ?>/delete" style="margin:0;display:inline">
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
