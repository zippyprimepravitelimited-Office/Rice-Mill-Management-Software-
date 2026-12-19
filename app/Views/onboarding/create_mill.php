<?php

use App\Core\Formatter;
use App\Core\IndiaStandards;

$states = IndiaStandards::stateNames();
?>
<div class="onboarding-page">
  <div class="onboarding-wrap">
    <div class="onboarding-topbar">
      <div class="auth-logo-row">
        <div class="auth-logo-badge" style="width:36px;height:36px;font-size:13px">RM</div>
        <div>
          <div style="font-weight:800;font-size:15px;color:#0f172a">RiceMill ERP — New License Setup</div>
          <div style="font-size:12px;color:#64748b">Signed in as <?= Formatter::e($authUser['full_name'] ?? 'Operator') ?> (Single-Mill License Lock Active)</div>
        </div>
      </div>

      <form method="POST" action="/logout" style="margin:0">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
        <button type="submit" class="btn btn-secondary btn-sm">Logout</button>
      </form>
    </div>

    <div class="onboarding-stepper">
      <span class="step-pill active">1. Create Rice Mill Account</span>
      <span style="color:#94a3b8">&#8594;</span>
      <span class="step-pill">2. Preview &amp; Verify Details</span>
      <span style="color:#94a3b8">&#8594;</span>
      <span class="step-pill">3. Confirm &amp; Open Home Page</span>
    </div>

    <?php if (!empty($error)): ?>
      <div class="alert alert-error"><?= Formatter::e($error) ?></div>
    <?php endif; ?>

    <div class="card" style="padding:22px">
      <div class="page-header" style="margin-bottom:14px">
        <div>
          <h1 class="page-title">Register Your Rice Mill Account</h1>
          <p class="page-subtitle">Enter your statutory FSSAI, Mill Registration License, and Plant location details. Each software license permanently locks to one Rice Mill.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onclick="fillSampleMill()">Fill Sample Mill</button>
      </div>

      <form method="POST" action="/onboarding/mill" id="create-mill-form">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />

        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="mill-name">Rice Mill Enterprise Name *</label>
            <input type="text" id="mill-name" name="name" class="input" required placeholder="e.g. Sri Venkateswara Agro Rice Mill" value="<?= Formatter::e($old['name'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-code">Mill Short Code</label>
            <input type="text" id="mill-code" name="code" class="input mono" placeholder="e.g. SVRM01 (auto if blank)" value="<?= Formatter::e($old['code'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-owner">Proprietor / MD Full Name *</label>
            <input type="text" id="mill-owner" name="owner_name" class="input" required placeholder="e.g. Madhusudhan Reddy" value="<?= Formatter::e($old['owner_name'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-phone">Primary Contact Mobile *</label>
            <input type="text" id="mill-phone" name="phone" class="input mono" required placeholder="e.g. 9848011223" value="<?= Formatter::e($old['phone'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-state">State / Union Territory *</label>
            <select id="mill-state" name="state" class="select" required>
              <?php $selState = $old['state'] ?? 'Telangana'; ?>
              <?php foreach ($states as $st): ?>
                <option value="<?= Formatter::e($st) ?>" <?= $selState === $st ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
              <?php endforeach; ?>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-district">District *</label>
            <input type="text" id="mill-district" name="district" class="input" required placeholder="e.g. Nalgonda / Karnal / Bardhaman" value="<?= Formatter::e($old['district'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-fssai">FSSAI License Number (14 Digits) *</label>
            <input type="text" id="mill-fssai" name="fssai_number" class="input mono" required placeholder="e.g. 13626015000812" value="<?= Formatter::e($old['fssai_number'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-license">Rice Mill Reg. / Factory License No. *</label>
            <input type="text" id="mill-license" name="license_number" class="input mono" required placeholder="e.g. TS-IND-RM-2026-441" value="<?= Formatter::e($old['license_number'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-gstin">GSTIN Number (15 Digits, Optional)</label>
            <input type="text" id="mill-gstin" name="gstin" class="input mono" placeholder="e.g. 36AABCS4821M1Z5" value="<?= Formatter::e($old['gstin'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-pan">Income Tax PAN No (Optional)</label>
            <input type="text" id="mill-pan" name="pan_no" class="input mono" placeholder="e.g. AABCS4821M" value="<?= Formatter::e($old['pan_no'] ?? '') ?>" />
          </div>

          <div class="form-group">
            <label class="form-label" for="mill-cap">Milling Plant Capacity (TPH)</label>
            <input type="number" step="0.5" min="1" id="mill-cap" name="capacity_tph" class="input mono" value="<?= Formatter::e($old['capacity_tph'] ?? '6') ?>" />
          </div>

          <div class="form-group" style="grid-column: 1 / -1">
            <label class="form-label" for="mill-address">Full Plant &amp; Godown Address *</label>
            <input type="text" id="mill-address" name="address" class="input" required placeholder="Plot / Survey No, Industrial Estate, Mandal, Pincode" value="<?= Formatter::e($old['address'] ?? '') ?>" />
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid #e2e8f0">
          <button type="submit" class="btn btn-primary" style="padding:10px 18px;font-size:14px">
            Create &amp; Preview Mill Account &#8594;
          </button>
        </div>
      </form>
    </div>
  </div>
</div>

<script>
function fillSampleMill() {
  document.getElementById('mill-name').value = 'Sri Thirumala Agro Rice Industries';
  document.getElementById('mill-code').value = 'STAR' + Math.floor(100 + Math.random() * 899);
  document.getElementById('mill-owner').value = 'Srinivas Rao';
  document.getElementById('mill-phone').value = '9848055443';
  document.getElementById('mill-state').value = 'Telangana';
  document.getElementById('mill-district').value = 'Nalgonda';
  document.getElementById('mill-fssai').value = '13626015000945';
  document.getElementById('mill-license').value = 'TS-NLG-RM-2026-109';
  document.getElementById('mill-gstin').value = '36AABCT8421D1Z2';
  document.getElementById('mill-pan').value = 'AABCT8421D';
  document.getElementById('mill-cap').value = '8';
  document.getElementById('mill-address').value = 'Sy No. 112, Industrial Growth Centre, Miryalaguda, 508207';
}
</script>
