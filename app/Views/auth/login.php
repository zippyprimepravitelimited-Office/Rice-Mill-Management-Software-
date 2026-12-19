<?php

use App\Core\Formatter;
?>
<div class="auth-split">
  <section class="auth-brand-panel">
    <div>
      <div class="auth-logo-row">
        <div class="auth-logo-badge">RM</div>
        <div>
          <div style="font-size:15.5px;font-weight:800;letter-spacing:0.01em;color:#ffffff">RiceMill Books</div>
          <div style="font-size:11.5px;color:#93c5fd;font-weight:600">Own Mill Book Keeping &amp; Management Software</div>
        </div>
      </div>

      <h1 class="auth-brand-h1">Dedicated Book Keeping &amp; Mill Operations Software</h1>
      <p class="auth-brand-desc">
        Your own private desktop-grade rice mill accounting software — built to manage daily cash books, supplier bills, weighbridge slips, godown stocks, and milling yields effortlessly.
      </p>

      <!-- Compact Desktop Operator Data-Entry UI Illustration -->
      <div class="auth-desktop-scene" aria-hidden="true">
        <svg viewBox="0 0 380 185" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">
          <!-- Desk surface -->
          <rect x="16" y="160" width="348" height="8" rx="4" fill="#1e3a5f" />
          <!-- Desktop Monitor Outer -->
          <rect x="108" y="18" width="236" height="128" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5" />
          <!-- Monitor Stand -->
          <rect x="216" y="146" width="20" height="14" fill="#334155" />
          <rect x="192" y="156" width="68" height="4" rx="2" fill="#475569" />

          <!-- Screen Window Header -->
          <rect x="116" y="26" width="220" height="110" rx="4" fill="#091224" />
          <rect x="116" y="26" width="220" height="18" rx="4" fill="#162a4a" />
          <circle cx="125" cy="35" r="2.5" fill="#f87171" />
          <circle cx="133" cy="35" r="2.5" fill="#fbbf24" />
          <circle cx="141" cy="35" r="2.5" fill="#34d399" />
          <rect x="155" y="32" width="76" height="6" rx="2" fill="#60a5fa" fill-opacity="0.65" />

          <!-- Mini Book-Keeping KPI Cards on Desktop Screen -->
          <rect x="124" y="50" width="62" height="24" rx="3" fill="#132645" stroke="#2563eb" stroke-opacity="0.4" stroke-width="0.8" />
          <rect x="129" y="55" width="28" height="4" rx="1.5" fill="#94a3b8" />
          <rect x="129" y="63" width="44" height="6" rx="1.5" fill="#38bdf8" />

          <rect x="194" y="50" width="62" height="24" rx="3" fill="#132645" stroke="#10b981" stroke-opacity="0.4" stroke-width="0.8" />
          <rect x="199" y="55" width="32" height="4" rx="1.5" fill="#94a3b8" />
          <rect x="199" y="63" width="40" height="6" rx="1.5" fill="#34d399" />

          <rect x="264" y="50" width="62" height="24" rx="3" fill="#132645" stroke="#f59e0b" stroke-opacity="0.4" stroke-width="0.8" />
          <rect x="269" y="55" width="30" height="4" rx="1.5" fill="#94a3b8" />
          <rect x="269" y="63" width="42" height="6" rx="1.5" fill="#fbbf24" />

          <!-- Mini Ledger Rows on Screen -->
          <rect x="124" y="82" width="132" height="46" rx="3" fill="#0f1d36" />
          <rect x="130" y="88" width="120" height="5" rx="1.5" fill="#1e3a5f" />
          <rect x="130" y="98" width="54" height="4" rx="1.5" fill="#cbd5e1" fill-opacity="0.7" />
          <rect x="210" y="98" width="34" height="4" rx="1.5" fill="#34d399" />
          <rect x="130" y="108" width="64" height="4" rx="1.5" fill="#cbd5e1" fill-opacity="0.7" />
          <rect x="210" y="108" width="34" height="4" rx="1.5" fill="#38bdf8" />
          <rect x="130" y="118" width="48" height="4" rx="1.5" fill="#cbd5e1" fill-opacity="0.7" />
          <rect x="210" y="118" width="34" height="4" rx="1.5" fill="#fbbf24" />

          <!-- Mini Yield Bars on Right of Screen -->
          <rect x="264" y="82" width="62" height="46" rx="3" fill="#0f1d36" />
          <rect x="272" y="108" width="8" height="14" rx="1.5" fill="#2563eb" />
          <rect x="285" y="98" width="8" height="24" rx="1.5" fill="#38bdf8" />
          <rect x="298" y="92" width="8" height="30" rx="1.5" fill="#10b981" />
          <rect x="311" y="102" width="8" height="20" rx="1.5" fill="#f59e0b" />

          <!-- Keyboard & Mouse on Desk -->
          <rect x="148" y="153" width="64" height="5" rx="2" fill="#64748b" />
          <ellipse cx="228" cy="156" rx="7" ry="3.5" fill="#64748b" />

          <!-- Operator (Accountant / Manager) Entering Data at Desktop -->
          <!-- Chair back -->
          <rect x="28" y="94" width="12" height="54" rx="5" fill="#1e293b" stroke="#334155" stroke-width="1.2" />
          <!-- Head -->
          <circle cx="62" cy="70" r="15" fill="#e2e8f0" />
          <path d="M47 68c0-9 7-15 16-15 7 0 13 4 14 11-5-2-10-1-15 1-5 2-9 5-15 3z" fill="#1e293b" />
          <!-- Torso -->
          <path d="M40 120c0-15 10-25 22-25s22 10 22 25v40H40v-40z" fill="#2563eb" />
          <!-- Forearm & Hand typing toward desktop keyboard -->
          <path d="M72 114l42 35h32" stroke="#93c5fd" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="147" cy="150" r="4.5" fill="#e2e8f0" />
        </svg>
      </div>

      <!-- Professional Book-Keeping Advantages & Quotation -->
      <div class="auth-quote-box">
        <div class="auth-quote-text">
          &ldquo;Complete ownership of your rice mill books — clear daily accounts, exact stock valuation, and zero dependency on outside spreadsheets.&rdquo;
        </div>
      </div>

      <div class="auth-adv-grid">
        <div class="auth-adv-card">
          <div class="auth-adv-title">Own Mill Book Keeping</div>
          <div class="auth-adv-sub">Cash, bank, supplier &amp; party ledgers in your control</div>
        </div>
        <div class="auth-adv-card">
          <div class="auth-adv-title">Stock &amp; Recovery Tracking</div>
          <div class="auth-adv-sub">Weighbridge to head rice &amp; by-product accuracy</div>
        </div>
        <div class="auth-adv-card">
          <div class="auth-adv-title">Fast Daily Data Entry</div>
          <div class="auth-adv-sub">Clean desktop workflow for bills, bags &amp; CMR</div>
        </div>
        <div class="auth-adv-card">
          <div class="auth-adv-title">Single-Mill Private License</div>
          <div class="auth-adv-sub">1 Login locked to your mill with private audit logs</div>
        </div>
      </div>
    </div>

    <div style="font-size:11.5px;color:#94a3b8;padding-top:14px;margin-top:14px;border-top:1px solid rgba(148,163,184,0.2)">
      Licensed Commercial Edition &bull; Secure Session &amp; SQLite / MySQL Database
    </div>
  </section>

  <section class="auth-form-panel">
    <div class="auth-card">
      <h2>Mill Book Keeping Sign In</h2>
      <p class="auth-card-sub">Sign in with your authorized email to access your mill setup or workspace books.</p>

      <?php if (!empty($error)): ?>
        <div class="alert alert-error"><?= Formatter::e($error) ?></div>
      <?php endif; ?>
      <?php if (!empty($success)): ?>
        <div class="alert alert-success"><?= Formatter::e($success) ?></div>
      <?php endif; ?>

      <form method="POST" action="/login" autocomplete="off">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />

        <div class="form-group">
          <label class="form-label" for="login-identity">Email / Login ID</label>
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
          Sign In to Rice Mill Software
        </button>
      </form>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;text-align:center">
        First-time login guides you through Create Rice Mill &#8594; Preview &#8594; Home Workspace.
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
