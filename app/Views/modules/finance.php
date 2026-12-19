<?php
use App\Core\Formatter;
?>
<div class="page-header">
  <div>
    <h1 class="page-title">Financial Ledger &amp; Accounts</h1>
    <p class="page-subtitle">Cash &amp; bank receipts, farmer/expense payment vouchers &amp; net cash flow tracking</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Total Receipts</div>
    <div class="kpi-value mono" style="color:#059669"><?= Formatter::inr((float) ($stats['receipts'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Total Payments</div>
    <div class="kpi-value mono" style="color:#dc2626"><?= Formatter::inr((float) ($stats['payments'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Net Cash Flow</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($stats['net_cash_flow'] ?? 0), 0) ?></div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Audit Compliance</div>
    <div class="kpi-value" style="font-size:15px;color:#1d4ed8">Atomic Voucher Book</div>
  </div>
</div>

<div class="card">
  <h2 class="card-title">Post Accounting Voucher</h2>
  <form method="POST" action="/modules/finance">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Voucher Type *</label>
        <select name="voucher_type" class="select">
          <option value="RECEIPT">Receipt Voucher (Cash/Bank In)</option>
          <option value="PAYMENT">Payment Voucher (Cash/Bank Out)</option>
          <option value="SALES_RECEIPT">Sales Realisation Receipt</option>
          <option value="EXPENSE">Mill Operating Expense</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Account Head *</label>
        <input type="text" name="account_head" class="input" required value="Paddy Procurement & Creditors A/c" />
      </div>
      <div class="form-group">
        <label class="form-label">Party / Payee Name *</label>
        <input type="text" name="party_name" class="input" required placeholder="e.g. Venkanna Chowdary / Electricity Board" />
      </div>
      <div class="form-group">
        <label class="form-label">Payment Mode</label>
        <select name="payment_mode" class="select">
          <option value="RTGS_NEFT">RTGS / NEFT</option>
          <option value="UPI">UPI Instant</option>
          <option value="CASH">Cash Book</option>
          <option value="CHEQUE">Cheque</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Amount (&#8377;) *</label>
        <input type="number" step="0.01" min="1" name="amount" class="input mono" required value="50000" />
      </div>
      <div class="form-group">
        <label class="form-label">UTR / Cheque Ref No</label>
        <input type="text" name="reference_no" class="input mono" />
      </div>
      <div class="form-group" style="grid-column:1 / -1">
        <label class="form-label">Narration</label>
        <input type="text" name="narration" class="input" placeholder="Voucher purpose details" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button type="submit" class="btn btn-primary">+ Post Voucher</button>
    </div>
  </form>
</div>

<div class="card">
  <h2 class="card-title">Ledger Vouchers Register</h2>
  <div class="table-wrap">
    <?php if (empty($vouchers)): ?>
      <div class="empty-state">No financial vouchers posted yet.</div>
    <?php else: ?>
      <table class="erp-table">
        <thead>
          <tr><th>Voucher No &amp; Date</th><th>Type</th><th>Account Head</th><th>Party Name</th><th>Mode / Ref</th><th class="text-right">Amount</th></tr>
        </thead>
        <tbody>
          <?php foreach ($vouchers as $v): ?>
            <tr>
              <td><strong class="mono"><?= Formatter::e($v['voucher_no']) ?></strong> <span style="font-size:11px;color:#64748b"><?= Formatter::ddmmyyyy($v['date']) ?></span></td>
              <td><span class="badge <?= in_array($v['voucher_type'], ['RECEIPT', 'SALES_RECEIPT'], true) ? 'badge-emerald' : 'badge-amber' ?>"><?= Formatter::e($v['voucher_type']) ?></span></td>
              <td><?= Formatter::e($v['account_head']) ?></td>
              <td><?= Formatter::e($v['party_name']) ?></td>
              <td class="mono" style="font-size:12px"><?= Formatter::e($v['payment_mode'] . ($v['reference_no'] ? ' #' . $v['reference_no'] : '')) ?></td>
              <td class="text-right mono"><strong><?= Formatter::inr((float) $v['amount']) ?></strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
</div>
