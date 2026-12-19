<?php

use App\Core\Formatter;
?>
<div class="auth-split">
  <section class="auth-brand-panel">
    <div>
      <div class="auth-logo-row">
        <div class="auth-logo-badge">RM</div>
        <div>
          <div style="font-size:15px;font-weight:800;letter-spacing:0.01em;color:#ffffff">RiceMill ERP</div>
          <div style="font-size:11.5px;color:#93c5fd;font-weight:600">Commercial Mill Management Software</div>
        </div>
      </div>

      <h1 class="auth-brand-h1">Complete Pan-India Rice Mill Operations &amp; GST ERP</h1>
      <p class="auth-brand-desc">
        Built in native PHP 8.2 with automated paddy weighbridge integration, moisture deduction grading, hydrothermal parboiling, emery milling recovery, CMR 67% outturn tracking, and multi-tenant isolation.
      </p>

      <div class="auth-feature-list">
        <div class="auth-feature-item"><span class="auth-feature-dot"></span><span>1 Login = 1 Dedicated Rice Mill License Protection</span></div>
        <div class="auth-feature-item"><span class="auth-feature-dot"></span><span>36 Indian States &amp; UTs GST (CGST+SGST / IGST) Engine</span></div>
        <div class="auth-feature-item"><span class="auth-feature-dot"></span><span>Digital Weighbridge, Quality Lab, Sortex &amp; Godown Stock</span></div>
        <div class="auth-feature-item"><span class="auth-feature-dot"></span><span>FCI / Civil Supplies Custom Milling (CMR) &amp; Ledger Books</span></div>
      </div>
    </div>

    <div style="font-size:12px;color:#94a3b8;padding-top:24px;border-top:1px solid rgba(148,163,184,0.2)">
      Licensed Commercial Edition &bull; Secure Session &amp; CSRF Protected
    </div>
  </section>

  <section class="auth-form-panel">
    <div class="auth-card">
      <h2>Mill Operator Sign In</h2>
      <p class="auth-card-sub">Enter your authorized license credentials to continue to Mill Setup or Workspace.</p>

      <?php if (!empty($error)): ?>
        <div class="alert alert-error"><?= Formatter::e($error) ?></div>
      <?php endif; ?>
      <?php if (!empty($success)): ?>
        <div class="alert alert-success"><?= Formatter::e($success) ?></div>
      <?php endif; ?>

      <form method="POST" action="/login" autocomplete="off">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />

        <div class="form-group">
          <label class="form-label" for="login-identity">Username or Email</label>
          <input
            type="text"
            id="login-identity"
            name="identity"
            class="input"
            required
            autocomplete="username"
            placeholder="Enter authorized username or email"
            value=""
          />
        </div>

        <div class="form-group" style="margin-bottom:18px">
          <label class="form-label" for="login-password">Password</label>
          <div class="password-wrap">
            <input
              type="password"
              id="login-password"
              name="password"
              class="input"
              required
              autocomplete="current-password"
              placeholder="Enter secret password"
              value=""
            />
            <button type="button" class="password-toggle" id="toggle-pw-btn" onclick="toggleLoginPassword()">Show</button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%;padding:10px 14px;font-size:14px">
          Sign In to Rice Mill ERP
        </button>
      </form>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;text-align:center">
        First-time buyer accounts create &amp; preview their Rice Mill immediately after Sign In.
      </div>
    </div>
  </section>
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
