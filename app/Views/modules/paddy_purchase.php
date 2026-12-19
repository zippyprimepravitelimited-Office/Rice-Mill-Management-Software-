<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Paddy Procurement (Own Purchase)</h1>
    <p class="page-subtitle">Billable weight after moisture &amp; FM cuts, supplier payable balance &amp; atomic godown stock lot creation</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Purchase Bills</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_purchases'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Billable Paddy Procured</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['total_procured_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Net Purchase Value</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_value'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Pending Farmer Dues</div>
    <div class="kpi-value mono" style="color:#d97706"><?= Formatter::inr((float) ($stats['balance_payable'] ?? 0), 0) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">New Paddy Purchase &amp; Inward Lot Entry</h2>
  <form method="POST" action="/modules/paddy-purchase" oninput="calcPurchasePreview()">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Farmer / Supplier *</label>
        <select name="supplier_id" class="select" required>
          <?php if (empty($farmers)): ?>
            <option value="">-- Add Farmer first --</option>
          <?php endif; ?>
          <?php foreach ($farmers as $f): ?>
            <option value="<?= (int) $f['id'] ?>"><?= Formatter::e($f['name']) ?> (<?= Formatter::e($f['code']) ?>)</option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Paddy Variety *</label>
        <select name="paddy_variety_id" class="select" required>
          <?php foreach ($varieties as $v): ?>
            <option value="<?= (int) $v['id'] ?>"><?= Formatter::e($v['name']) ?> (<?= Formatter::e($v['category']) ?>)</option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Target Storage Godown *</label>
        <select name="godown_id" class="select" required>
          <?php foreach ($godowns as $g): ?>
            <option value="<?= (int) $g['id'] ?>"><?= Formatter::e($g['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Vehicle No</label>
        <input type="text" name="vehicle_no" class="input mono" placeholder="TS05UA4488" />
      </div>
      <div class="form-group">
        <label class="form-label">Total Bags Count</label>
        <input type="number" min="0" name="total_bags" class="input mono" value="200" />
      </div>
      <div class="form-group">
        <label class="form-label">Net Weight (QTL) *</label>
        <input type="number" step="0.01" min="0.1" id="pp-net" name="net_weight_qtl" class="input mono" required value="150" />
      </div>
      <div class="form-group">
        <label class="form-label">Moisture %</label>
        <input type="number" step="0.1" min="5" max="35" name="moisture_pct" class="input mono" value="14.5" />
      </div>
      <div class="form-group">
        <label class="form-label">Moisture Cut (QTL)</label>
        <input type="number" step="0.01" min="0" id="pp-mcut" name="moisture_deduction_qtl" class="input mono" value="0" />
      </div>
      <div class="form-group">
        <label class="form-label">Foreign Matter Cut (QTL)</label>
        <input type="number" step="0.01" min="0" id="pp-fmcut" name="foreign_matter_deduction_qtl" class="input mono" value="0" />
      </div>
      <div class="form-group">
        <label class="form-label">Rate per QTL (&#8377;) *</label>
        <input type="number" step="0.01" min="1" id="pp-rate" name="rate_per_qtl" class="input mono" required value="2320" />
      </div>
      <div class="form-group">
        <label class="form-label">Transport + Hamali (&#8377;)</label>
        <input type="number" step="0.01" min="0" id="pp-hamali" name="hamali_charges" class="input mono" value="0" />
      </div>
      <div class="form-group">
        <label class="form-label">Advance Paid (&#8377;)</label>
        <input type="number" step="0.01" min="0" id="pp-adv" name="advance_paid" class="input mono" value="0" />
      </div>
    </div>

    <div class="alert alert-info" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:6px">
      <span>Live Calculation: Billable <strong class="mono" id="pp-prev-billable">150.00 Qtl</strong> &bull; Net Payable <strong class="mono" id="pp-prev-payable">&#8377;3,48,000</strong></span>
      <button type="submit" class="btn btn-primary">+ Save Paddy Purchase &amp; Stock Lot</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Recent Paddy Purchases</h2>
  <div class="table-wrap">
    <?php if (empty($purchases)): ?>
      <div class="empty-state">No paddy purchases logged yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Purchase No / Date</th>
            <th>Farmer / Supplier</th>
            <th>Variety &amp; Godown</th>
            <th class="text-right">Billable (Qtl)</th>
            <th class="text-right">Rate/Qtl</th>
            <th class="text-right">Net Payable</th>
            <th class="text-right">Balance</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($purchases as $p): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($p['purchase_no']) ?></strong><div style="font-size:11px;color:#64748b"><?= Formatter::ddmmyyyy($p['purchase_date']) ?></div></td>
              <td><?= Formatter::e($p['supplier_name'] ?? 'Supplier #' . $p['supplier_id']) ?></td>
              <td><?= Formatter::e($p['variety_name'] ?? '') ?> &bull; <span style="color:#64748b"><?= Formatter::e($p['godown_name'] ?? '') ?></span></td>
              <td class="text-right mono"><?= number_format((float) $p['billable_weight_qtl'], 2) ?></td>
              <td class="text-right mono"><?= Formatter::inr((float) $p['rate_per_qtl']) ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $p['net_payable_amount']) ?></strong></td>
              <td class="text-right mono"><?= Formatter::inr((float) $p['balance_amount']) ?></td>
              <td><span class="badge <?= $p['payment_status'] === 'PAID' ? 'badge-emerald' : ($p['payment_status'] === 'PARTIAL' ? 'badge-amber' : 'badge-red') ?>"><?= Formatter::e($p['payment_status']) ?></span></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>

<script>
function calcPurchasePreview() {
  var n = parseFloat(document.getElementById('pp-net')?.value || 0);
  var mc = parseFloat(document.getElementById('pp-mcut')?.value || 0);
  var fm = parseFloat(document.getElementById('pp-fmcut')?.value || 0);
  var r = parseFloat(document.getElementById('pp-rate')?.value || 0);
  var h = parseFloat(document.getElementById('pp-hamali')?.value || 0);
  var billable = Math.max(0, n - mc - fm);
  var payable = Math.max(0, billable * r - h);
  document.getElementById('pp-prev-billable').textContent = billable.toFixed(2) + ' Qtl';
  document.getElementById('pp-prev-payable').textContent = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(payable);
}
calcPurchasePreview();
</script>
