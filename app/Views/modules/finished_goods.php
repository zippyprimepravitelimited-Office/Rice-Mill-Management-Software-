<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Finished Goods &amp; Godowns</h1>
    <p class="page-subtitle">Packed rice bag stacks, warehouse bin mapping, QR tracking &amp; weight tallying</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Active Stock Lots</div>
    <div class="kpi-value mono"><?= (int) ($stats['total_lots'] ?? 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Total Bags Ready</div>
    <div class="kpi-value mono"><?= number_format((float) ($stats['total_bags'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Finished Rice Stock</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::qtl((float) ($stats['total_qtl'] ?? 0)) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Broken Rice Stock</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($stats['broken_qtl'] ?? 0)) ?></div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Add Finished Goods Stock Lot</h2>
  <form method="POST" action="/modules/finished-goods">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Product Description *</label>
        <input type="text" name="item_name" class="input" required placeholder="e.g. Steam Silky Sona 25Kg" />
      </div>
      <div class="form-group">
        <label class="form-label">Item Category *</label>
        <select name="item_type" class="select">
          <option value="HEAD_RICE">Head Rice</option>
          <option value="BROKEN_RICE">Broken Rice</option>
          <option value="EXPORT_GRADE">Export Grade Sortex</option>
        </select>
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
        <label class="form-label">Godown Storage *</label>
        <select name="godown_name" class="select">
          <?php foreach ($godowns as $g): ?>
            <option value="<?= Formatter::e($g['name']) ?>"><?= Formatter::e($g['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Stack No *</label>
        <input type="text" name="stack_no" class="input mono" required value="STK-B1" />
      </div>
      <div class="form-group">
        <label class="form-label">Bag Packing Size (Kg) *</label>
        <select name="bag_size_kg" class="select mono">
          <option value="25">25 Kg</option>
          <option value="26">26 Kg</option>
          <option value="50">50 Kg</option>
          <option value="10">10 Kg</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Total Bags Packed *</label>
        <input type="number" min="1" name="total_bags" class="input mono" required value="200" />
      </div>
      <div class="form-group">
        <label class="form-label">Packaging Type</label>
        <select name="packaging_type" class="select">
          <option value="PP_BAG">PP Woven Bag</option>
          <option value="BOPP_LAMINATED">BOPP Branded Bag</option>
          <option value="JUTE_BAG">Jute Gunny Bag</option>
        </select>
      </div>
      <div class="form-group" style="display:flex;align-items:flex-end">
        <button type="submit" class="btn btn-primary" style="width:100%">+ Add Stock Lot</button>
      </div>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Godown Stock Registry</h2>
  <div class="table-wrap">
    <?php if (empty($lots)): ?>
      <div class="empty-state">No finished rice lots added yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr>
            <th>Lot No</th>
            <th>Product &amp; Variety</th>
            <th>Godown &amp; Stack</th>
            <th class="text-right">Bags (Size)</th>
            <th class="text-right">Total Weight</th>
            <th>QR Reference</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($lots as $l): ?>
            <tr>
              <td class="mono"><strong><?= Formatter::e($l['lot_no']) ?></strong></td>
              <td><strong><?= Formatter::e($l['item_name']) ?></strong> <div style="font-size:11px;color:#64748b"><?= Formatter::e($l['variety']) ?></div></td>
              <td><?= Formatter::e($l['godown_name']) ?> &bull; <span class="mono"><?= Formatter::e($l['stack_no']) ?></span></td>
              <td class="text-right mono"><?= (int) $l['total_bags'] ?> x <?= (float) $l['bag_size_kg'] ?>kg</td>
              <td class="text-right mono"><strong><?= Formatter::qtl((float) $l['total_weight_qtl']) ?></strong></td>
              <td class="mono" style="font-size:11.5px"><?= Formatter::e($l['qr_code_ref']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
