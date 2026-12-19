<?php
use App\Core\Formatter;
use App\Core\IndiaStandards;
$states = IndiaStandards::stateNames();
$cfg = $settings ?: [];
?>
<div class="page-header">
  <div>
    <h1 class="page-title">System &amp; Multi-Tenant Settings</h1>
    <p class="page-subtitle">Mill enterprise profile, statutory FSSAI / GSTIN licenses &amp; local mandi market parameters</p>
  </div>
  <a href="/" class="btn btn-secondary btn-sm">&#8592; Home Boxes</a>
</div>

<div class="card">
  <form method="POST" action="/modules/settings">
    <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
    <h2 class="card-title">Mill Enterprise Identity &amp; Statutory Compliance</h2>
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Rice Mill Enterprise Name *</label>
        <input type="text" name="company_name" class="input" required value="<?= Formatter::e($cfg['company_name'] ?? ($activeCompany['name'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Mill Short Code</label>
        <input type="text" name="short_code" class="input mono" value="<?= Formatter::e($cfg['short_code'] ?? ($activeCompany['code'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">State (All Over India) *</label>
        <select name="state" class="select">
          <?php $selSt = $cfg['state'] ?? ($activeCompany['state'] ?? 'Telangana'); ?>
          <?php foreach ($states as $st): ?>
            <option value="<?= Formatter::e($st) ?>" <?= $selSt === $st ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">District *</label>
        <input type="text" name="district" class="input" required value="<?= Formatter::e($cfg['district'] ?? ($activeCompany['district'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">FSSAI License Number</label>
        <input type="text" name="fssai_license" class="input mono" value="<?= Formatter::e($cfg['fssai_license'] ?? ($activeCompany['fssai_number'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Factory / Mill Reg. License No</label>
        <input type="text" name="factory_license" class="input mono" value="<?= Formatter::e($cfg['factory_license'] ?? ($activeCompany['license_number'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">GSTIN Number (15 Digits)</label>
        <input type="text" name="gstin" class="input mono" value="<?= Formatter::e($cfg['gstin'] ?? ($activeCompany['gstin'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Income Tax PAN No</label>
        <input type="text" name="pan_no" class="input mono" value="<?= Formatter::e($cfg['pan_no'] ?? ($activeCompany['pan_no'] ?? '')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Weighbridge Port</label>
        <input type="text" name="weighbridge_com_port" class="input mono" value="<?= Formatter::e($cfg['weighbridge_com_port'] ?? 'COM3') ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Standard Moisture Limit (%)</label>
        <input type="number" step="0.1" name="standard_moisture_limit_pct" class="input mono" value="<?= Formatter::e((string) ($cfg['standard_moisture_limit_pct'] ?? '14.0')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Default Mandi MSP Rate (&#8377;/Qtl)</label>
        <input type="number" step="1" name="default_msp_rate_per_qtl" class="input mono" value="<?= Formatter::e((string) ($cfg['default_msp_rate_per_qtl'] ?? '2320')) ?>" />
      </div>
      <div class="form-group">
        <label class="form-label">Mandi Market Cess (%)</label>
        <input type="number" step="0.1" name="mandi_cess_pct" class="input mono" value="<?= Formatter::e((string) ($cfg['mandi_cess_pct'] ?? '1.0')) ?>" />
      </div>
      <div class="form-group" style="grid-column:1 / -1">
        <label class="form-label">Plant Premises Address</label>
        <input type="text" name="address" class="input" value="<?= Formatter::e($cfg['address'] ?? ($activeCompany['address'] ?? '')) ?>" />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px">
      <button type="submit" class="btn btn-primary">Save Mill Settings</button>
    </div>
  </form>
</div>
