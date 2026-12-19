<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Bardana (Gunny Bags)</h1>
    <p class="page-subtitle">HDPE woven &amp; jute gunny bag receipts, packing line issues &amp; running balance ledger</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">HDPE Bag Balance</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['hdpe_bags'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Jute Gunny Balance</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['jute_bags'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Net Bardana Value</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['net_value'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Ledger Mode</div>
    <div class="kpi-value" style="font-size:15px;color:#059669">FIFO Running Balance</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Add Gunny Bag / Bardana Entry</h2>
  <form method="POST" action="/modules/bardana">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Bag Type *</label>
        <select name="bag_type" class="select">
          <option value="HDPE_NEW_50KG">HDPE New Woven (50Kg)</option>
          <option value="JUTE_GUNNY_50KG">Jute Gunny Sack (50Kg)</option>
          <option value="PP_25KG">PP Rice Bag (25Kg)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Transaction Type *</label>
        <select name="transaction_type" class="select">
          <option value="PURCHASE_IN">Purchase Inward (+)</option>
          <option value="ISSUE_MILL">Issue to Packing Line (-)</option>
          <option value="RETURN">Return to Godown (+)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Quantity (Bags) *</label>
        <input type="number" min="1" name="quantity_bags" class="input mono" required value="500" />
      </div>
      <div class="form-group">
        <label class="form-label">Rate (&#8377;/Bag)</label>
        <input type="number" step="0.5" min="1" name="rate_per_bag" class="input mono" value="24" />
      </div>
      <div class="form-group">
        <label class="form-label">Party / Packing Line</label>
        <input type="text" name="party_or_supplier" class="input" value="Gunny Mill Supplier / Line A" />
      </div>
      <div class="form-group">
        <label class="form-label">Remarks</label>
        <input type="text" name="remarks" class="input" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button type="submit" class="btn btn-primary">+ Record Bardana Entry</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Bardana Movement Ledger</h2>
  <div class="table-wrap">
    <?php if (empty($entries)): ?>
      <div class="empty-state">No bardana entries yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr><th>Date</th><th>Bag Type</th><th>Transaction</th><th class="text-right">Quantity</th><th>Party / Line</th><th class="text-right">Value</th><th class="text-right">Balance Bags</th></tr>
        </thead>
        <tbody>
          <?php foreach ($entries as $b): ?>
            <tr>
              <td class="mono"><?= Formatter::ddmmyyyy($b['entry_date']) ?></td>
              <td><?= Formatter::e($b['bag_type']) ?></td>
              <td><span class="badge <?= $b['transaction_type'] === 'ISSUE_MILL' ? 'badge-amber' : 'badge-emerald' ?>"><?= Formatter::e($b['transaction_type']) ?></span></td>
              <td class="text-right mono"><?= (int) $b['quantity_bags'] ?></td>
              <td><?= Formatter::e($b['party_or_supplier']) ?></td>
              <td class="text-right mono"><?= Formatter::inr((float) $b['total_value']) ?></td>
              <td class="text-right mono"><strong><?= (int) $b['balance_stock_bags'] ?> Bags</strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
