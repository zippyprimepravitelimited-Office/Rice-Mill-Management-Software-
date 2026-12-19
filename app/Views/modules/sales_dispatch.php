<?php
use App\Core\Formatter;
use App\Core\IndiaStandards;
$states = IndiaStandards::stateNames();
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Sales &amp; Dispatch Challan</h1>
    <p class="page-subtitle">All-India GST Tax Invoice (CGST+SGST / IGST), E-Way Bill &amp; Factory Gate Pass</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Sales Billed</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_sales_value'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">GST Collected</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_gst'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Rice Dispatched</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['dispatched_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Bags Shipped</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['dispatched_bags'] ?? 0), 0) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Create GST Sales Invoice &amp; Gate Pass</h2>
  <form method="POST" action="/modules/sales-dispatch">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Buyer / Party Name *</label>
        <input type="text" name="buyer_name" class="input" required placeholder="e.g. Sri Sai Wholesale Rice Mart" />
      </div>
      <div class="form-group">
        <label class="form-label">Destination State *</label>
        <select name="buyer_state" class="select">
          <?php foreach ($states as $st): ?>
            <option value="<?= Formatter::e($st) ?>" <?= $st === ($activeCompany['state'] ?? 'Telangana') ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Buyer GSTIN</label>
        <input type="text" name="buyer_gstin" class="input mono" placeholder="e.g. 36AABCB1122C1Z9" />
      </div>
      <div class="form-group">
        <label class="form-label">Rice Item Description *</label>
        <input type="text" name="item_description" class="input" required value="Steam Sortex Head Rice (25Kg)" />
      </div>
      <div class="form-group">
        <label class="form-label">Variety *</label>
        <select name="variety" class="select">
          <?php foreach ($varieties as $v): ?>
            <option value="<?= Formatter::e($v['name']) ?>"><?= Formatter::e($v['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Total Bags *</label>
        <input type="number" min="1" name="total_bags" class="input mono" required value="400" />
      </div>
      <div class="form-group">
        <label class="form-label">Net Weight (Qtl) *</label>
        <input type="number" step="0.01" min="0.1" name="total_weight_qtl" class="input mono" required value="100" />
      </div>
      <div class="form-group">
        <label class="form-label">Rate (&#8377;/Qtl) *</label>
        <input type="number" step="0.01" min="1" name="rate_per_qtl" class="input mono" required value="4800" />
      </div>
      <div class="form-group">
        <label class="form-label">GST Slab %</label>
        <select name="gst_rate_pct" class="select mono">
          <option value="5">5% (Branded Pre-Packed 25Kg)</option>
          <option value="0">0% (Exempt / Bulk Loose)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Vehicle Truck No *</label>
        <input type="text" name="vehicle_no" class="input mono" required placeholder="TS05UC9922" />
      </div>
      <div class="form-group">
        <label class="form-label">E-Way Bill No</label>
        <input type="text" name="eway_bill_no" class="input mono" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Issue Tax Invoice &amp; Gate Pass</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Sales &amp; Dispatch Register</h2>
  <div class="table-wrap">
    <?php if (empty($invoices)): ?>
      <div class="empty-state">No GST sales invoices issued yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Invoice No &amp; Gate Pass</th>
            <th>Buyer &amp; State</th>
            <th>Variety &amp; Vehicle</th>
            <th class="text-right">Weight (Qtl)</th>
            <th class="text-right">Tax Split</th>
            <th class="text-right">Grand Total</th>
            <th class="text-right">Print</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($invoices as $s): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($s['invoice_no']) ?></strong><div style="font-size:11px;color:#64748b"><?= Formatter::e($s['gate_pass_no']) ?> &bull; <?= Formatter::ddmmyyyy($s['date']) ?></div></td>
              <td><strong><?= Formatter::e($s['buyer_name']) ?></strong> <div style="font-size:11px;color:#64748b"><?= Formatter::e($s['buyer_state']) ?></div></td>
              <td><?= Formatter::e($s['variety']) ?> <div class="mono" style="font-size:11px;color:#64748b"><?= Formatter::e($s['vehicle_no']) ?></div></td>
              <td class="text-right mono"><?= number_format((float) $s['total_weight_qtl'], 2) ?></td>
              <td class="text-right mono" style="font-size:12px">
                <?php if ((float) $s['igst_amount'] > 0): ?>
                  IGST: <?= Formatter::inr((float) $s['igst_amount']) ?>
                <?php else: ?>
                  C+S: <?= Formatter::inr((float) $s['gst_amount']) ?>
                <?php endif; ?>
              </td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $s['grand_total']) ?></strong></td>
              <td class="text-right"><a href="/modules/sales-dispatch/<?= (int) $s['id'] ?>/invoice" class="btn btn-secondary btn-sm">Invoice</a></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
