<?php

use App\Core\Formatter;
use App\Core\IndiaStandards;

$states = IndiaStandards::stateNames();
$selState = $old['state'] ?? 'Telangana';
?>
<div style="min-height:100vh;background:#f8fafc;display:flex;flex-direction:column">
  <header style="background:#0b1629;color:#fff;padding:14px 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(148,163,184,.18)">
    <div style="display:flex;align-items:center;gap:12px">
      <div class="brand-mark" style="width:36px;height:36px;font-size:15px">RF</div>
      <div>
        <div style="font-weight:700;font-size:15.5px;line-height:1.2">RiceFlow ERP</div>
        <div style="font-size:11.5px;color:#94a3b8">SBL Prime Enterprises Private Limited</div>
      </div>
    </div>
    <form method="POST" action="/logout" style="margin:0">
      <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
      <button type="submit" class="btn btn-secondary btn-sm">Sign Out</button>
    </form>
  </header>

  <main style="flex:1;display:flex;align-items:center;justify-content:center;padding:28px 16px">
    <div style="width:100%;max-width:740px">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-bottom:20px;font-size:12.5px;font-weight:600">
        <span style="background:#059669;color:#fff;padding:5px 12px;border-radius:99px">1. Create Rice Mill Account</span>
        <span style="color:#94a3b8">&rarr;</span>
        <span style="background:#e2e8f0;color:#475569;padding:5px 12px;border-radius:99px">2. Preview &amp; Confirm</span>
        <span style="color:#94a3b8">&rarr;</span>
        <span style="background:#e2e8f0;color:#475569;padding:5px 12px;border-radius:99px">3. Open Home Page</span>
      </div>

      <div class="card" style="padding:26px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:18px">
          <div>
            <h1 style="margin:0 0 4px;font-size:21px;font-weight:700;color:#0f172a">Register Your Rice Mill Account</h1>
            <p style="margin:0;color:#64748b;font-size:13px">Single-mill license lock: enter your Rice Mill identity, GST number, and optional license details.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="fillSampleMill()">Fill Sample</button>
        </div>

        <?php if (!empty($error)): ?>
          <div class="alert alert-error" style="margin-bottom:14px"><?= Formatter::e($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="/onboarding/mill" id="create-mill-form">
          <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" for="mill-name">Rice Mill Enterprise Name *</label>
              <input type="text" id="mill-name" name="name" class="input" required placeholder="e.g. Sri Venkateswara Agro Rice Mill" value="<?= Formatter::e($old['name'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-owner">Proprietor / Owner Name</label>
              <input type="text" id="mill-owner" name="owner_name" class="input" placeholder="Defaults to Mill Name if blank" value="<?= Formatter::e($old['owner_name'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-phone">Mobile Number *</label>
              <input type="text" id="mill-phone" name="phone" class="input mono" required placeholder="e.g. 9848011223" value="<?= Formatter::e($old['phone'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-state">State / Union Territory *</label>
              <select id="mill-state" name="state" class="select" required>
                <?php foreach ($states as $st): ?>
                  <option value="<?= Formatter::e($st) ?>" <?= $selState === $st ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
                <?php endforeach; ?>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-district">District / City *</label>
              <input type="text" id="mill-district" name="district" class="input" required placeholder="e.g. Nalgonda / Secunderabad / Karnal" value="<?= Formatter::e($old['district'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-gstin">GST Number / GSTIN <span style="font-weight:400;color:#64748b">(Optional, 15 chars)</span></label>
              <input type="text" id="mill-gstin" name="gstin" class="input mono" style="text-transform:uppercase" placeholder="e.g. 36AABCS4821M1Z4" value="<?= Formatter::e($old['gstin'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-license">Mill License Number <span style="font-weight:400;color:#64748b">(Optional)</span></label>
              <input type="text" id="mill-license" name="license_number" class="input mono" placeholder="Optional factory / trade license no." value="<?= Formatter::e($old['license_number'] ?? '') ?>" />
            </div>

            <div class="form-group">
              <label class="form-label" for="mill-address">Mill Address *</label>
              <input type="text" id="mill-address" name="address" class="input" required placeholder="Plot / Survey No, Area, Town" value="<?= Formatter::e($old['address'] ?? '') ?>" />
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid #e2e8f0">
            <button type="submit" class="btn btn-primary" style="height:40px;padding:0 22px">
              Create &amp; Preview Mill Account &#8594;
            </button>
          </div>
        </form>
      </div>
    </div>
  </main>
</div>

<script>
function fillSampleMill() {
  document.getElementById('mill-name').value = 'Sri Thirumala Agro Rice Industries';
  document.getElementById('mill-owner').value = 'Srinivas Rao';
  document.getElementById('mill-phone').value = '9848055443';
  document.getElementById('mill-state').value = 'Telangana';
  document.getElementById('mill-district').value = 'Nalgonda';
  document.getElementById('mill-gstin').value = '36AABCT8421D1Z2';
  document.getElementById('mill-license').value = 'TS-NLG-RM-2026-109';
  document.getElementById('mill-address').value = 'Sy No. 112, Industrial Growth Centre, Miryalaguda';
}
</script>
