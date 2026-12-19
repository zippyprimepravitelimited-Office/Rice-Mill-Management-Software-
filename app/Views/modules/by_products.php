<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">By-Product Recovery &amp; Dispatches</h1>
    <p class="page-subtitle">Auto-accrued Rice Bran, Paddy Husk &amp; Broken Rice bins with validated stock dispatch</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Stock Value</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['total_value'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Rice Bran Stock</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['bran_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Dry Husk Stock</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['husk_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Broken Rice Stock</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['broken_qtl'] ?? 0)) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Live By-Product Storage Bins</h2>
  <div class="table-wrap">
    <table class="erp-table">
      <thead>
        <tr>
          <th>By-Product Name</th>
          <th>Category</th>
          <th class="text-right">Available Stock</th>
          <th class="text-right">Market Rate/Qtl</th>
          <th class="text-right">Stock Valuation</th>
          <th>Location</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($stocks as $st): ?>
          <tr>
            <td><strong><?= Formatter::e($st['product_name']) ?></strong></td>
            <td><span class="badge badge-blue"><?= Formatter::e($st['category']) ?></span></td>
            <td class="text-right mono"><strong><?= Formatter::qtl((float) $st['current_stock_qtl']) ?></strong></td>
            <td class="text-right mono"><?= Formatter::inr((float) $st['rate_per_qtl']) ?></td>
            <td class="text-right mono"><?= Formatter::inr((float) $st['current_stock_qtl'] * (float) $st['rate_per_qtl']) ?></td>
            <td><?= Formatter::e($st['godown_location'] ?: '—') ?></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Dispatch / Sell By-Product Lot</h2>
  <form method="POST" action="/modules/by-products/sale">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Select By-Product Bin *</label>
        <select name="product_id" class="select" required>
          <?php foreach ($stocks as $st): ?>
            <option value="<?= (int) $st['id'] ?>"><?= Formatter::e($st['product_name']) ?> (Avail: <?= number_format((float) $st['current_stock_qtl'], 2) ?> Qtl)</option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Purchaser / Solvent Mill *</label>
        <input type="text" name="buyer_name" class="input" required placeholder="e.g. Sri Rama Oil Extraction Pvt Ltd" />
      </div>
      <div class="form-group">
        <label class="form-label">Quantity (Qtl) *</label>
        <input type="number" step="0.01" min="0.1" name="quantity_qtl" class="input mono" required value="5" />
      </div>
      <div class="form-group">
        <label class="form-label">Rate (&#8377;/Qtl) *</label>
        <input type="number" step="0.01" min="1" name="rate_per_qtl" class="input mono" required value="2200" />
      </div>
      <div class="form-group">
        <label class="form-label">Vehicle Truck No *</label>
        <input type="text" name="vehicle_no" class="input mono" required placeholder="TS05BB7788" />
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">Dispatch &amp; Deduct Stock</button>
      </div>
    </div>
  </form>
</div>

<?php if (!empty($sales)): ?>
  <div class="card">
    <h2 class="card-title">By-Product Sales History</h2>
    <div class="table-wrap">
      <table class="erp-table">
        <thead>
          <tr><th>Date</th><th>By-Product</th><th>Buyer</th><th>Vehicle</th><th class="text-right">Qty (Qtl)</th><th class="text-right">Total Amount</th></tr>
        </thead>
        <tbody>
          <?php foreach ($sales as $sl): ?>
            <tr>
              <td class="mono"><?= Formatter::ddmmyyyy($sl['sale_date']) ?></td>
              <td><?= Formatter::e($sl['product_name']) ?></td>
              <td><?= Formatter::e($sl['buyer_name']) ?></td>
              <td class="mono"><?= Formatter::e($sl['vehicle_no'] ?: '—') ?></td>
              <td class="text-right mono"><?= number_format((float) $sl['quantity_qtl'], 2) ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $sl['total_amount']) ?></strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
<?php endif; ?>
