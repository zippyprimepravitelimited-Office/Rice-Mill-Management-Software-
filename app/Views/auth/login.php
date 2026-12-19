<?php

use App\Core\Formatter;
?>
<div class="auth-page">
  <div class="auth-brand-panel">
    <div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:28px">
        <div class="brand-mark" style="width:40px;height:40px;font-size:17px">RF</div>
        <div>
          <div style="font-size:18px;font-weight:700;color:#fff">RiceFlow ERP</div>
          <div style="font-size:12px;color:#94a3b8">SBL Prime Enterprises Private Limited</div>
        </div>
      </div>

      <h1 style="font-size:30px;line-height:1.2;font-weight:700;color:#fff;margin:0 0 14px">
        Commercial Rice Mill Management Software
      </h1>
      <p style="color:#94a3b8;font-size:14px;line-height:1.6;max-width:460px;margin:0">
        Record weighbridge slips, paddy procurement, milling &amp; optical sorting recovery, godown stock lots, CMR outturn, GST billing, and daily book keeping — your own mill software for complete accounts &amp; stock control.
      </p>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:28px">
        <div style="background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.15);padding:14px;border-radius:8px">
          <div style="color:#34d399;font-weight:700;font-size:13px">Own Mill Book Keeping</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:4px">Cash Book, Bank Vouchers, Farmer &amp; Party Ledgers, Trial &amp; GST Books</div>
        </div>
        <div style="background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.15);padding:14px;border-radius:8px">
          <div style="color:#34d399;font-weight:700;font-size:13px">Mill Operations &amp; Stock</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:4px">Weighbridge, Quality Lab, Milling Recovery, By-Products &amp; CMR Quota</div>
        </div>
      </div>

      <div style="margin-top:18px;padding:11px 14px;border-left:3px solid #10b981;background:rgba(16,185,129,0.08);border-radius:0 8px 8px 0;font-size:12.5px;color:#cbd5e1;font-style:italic;max-width:460px">
        &ldquo;Complete ownership of your mill book keeping — accurate daily accounts, zero spreadsheet confusion, and full control from gate weighbridge to final dispatch.&rdquo;
      </div>
    </div>

    <div style="font-size:12px;color:#64748b">
      &copy; <?= date('Y') ?> SBL Prime Enterprises Private Limited &bull; RiceFlow ERP Management Suite
    </div>
  </div>

  <div class="auth-form-panel">
    <div class="auth-card">
      <div style="margin-bottom:20px">
        <h2 style="margin:0 0 4px;font-size:20px;font-weight:700">Sign in to RiceFlow ERP</h2>
        <p style="margin:0;color:#64748b;font-size:12.5px">Enter your registered account credentials to access your mill setup &amp; books</p>
      </div>

      <?php if (!empty($error)): ?>
        <div class="alert alert-error" style="margin-bottom:14px"><?= Formatter::e($error) ?></div>
      <?php endif; ?>
      <?php if (!empty($success)): ?>
        <div class="alert alert-success" style="margin-bottom:14px"><?= Formatter::e($success) ?></div>
      <?php endif; ?>

      <form method="POST" action="/login" autocomplete="off" style="display:flex;flex-direction:column;gap:14px">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />

        <div class="form-group" style="margin-bottom:0">
          <label class="form-label" for="login-identity">Email Address</label>
          <input
            type="text"
            id="login-identity"
            name="identity"
            class="input"
            required
            autocomplete="username"
            placeholder="Enter registered email address"
            value=""
          />
        </div>

        <div class="form-group" style="margin-bottom:0">
          <label class="form-label" for="login-password">Password</label>
          <div class="password-wrap">
            <input
              type="password"
              id="login-password"
              name="password"
              class="input"
              required
              autocomplete="current-password"
              placeholder="&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;"
              value=""
            />
            <button type="button" class="password-toggle" id="toggle-pw-btn" onclick="toggleLoginPassword()">Show</button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary" style="height:38px;width:100%">
          Sign In to Workspace
        </button>
      </form>

      <div style="margin-top:16px;padding-top:12px;border-top:1px solid #f1f5f9;font-size:11.5px;color:#64748b;text-align:center">
        Encrypted Session &bull; Single-Mill License &bull; Full Audit Trail
      </div>
    </div>
  </div>
</div>

<script>
function toggleLoginPassword() {
  var inp = document.getElementById('login-password');
  var btn = document.getElementById('toggle-pw-btn');
  if (!inp || !btn) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    btn.textContent = 'Hide';
  } else {
    inp.type = 'password';
    btn.textContent = 'Show';
  }
}
</script>
