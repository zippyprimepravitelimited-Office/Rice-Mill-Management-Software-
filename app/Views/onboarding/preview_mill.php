<?php

use App\Core\Formatter;
use App\Core\IndiaStandards;

$states = IndiaStandards::stateNames();
$c = $company;
?>
<div class="onboarding-page">
  <div class="onboarding-wrap">
    <div class="onboarding-topbar">
      <div class="auth-logo-row">
        <div class="brand-mark" style="width:36px;height:36px;font-size:14px">RF</div>
        <div>
          <div style="font-weight:800;font-size:15px;color:#0f172a">RiceFlow ERP — Your Rice Mill Details Preview</div>
          <div style="font-size:12px;color:#64748b">Verify all statutory licenses &amp; plant details before opening Workspace Home</div>
        </div>
      </div>

      <form method="POST" action="/logout" style="margin:0">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
        <button type="submit" class="btn btn-secondary btn-sm">Logout</button>
      </form>
    </div>

    <div class="onboarding-stepper">
      <span class="step-pill done">&#10003; 1. Create Rice Mill Account</span>
      <span style="color:#94a3b8">&#8594;</span>
      <span class="step-pill active">2. Preview &amp; Verify Details</span>
      <span style="color:#94a3b8">&#8594;</span>
      <span class="step-pill">3. Confirm &amp; Open Home Page</span>
    </div>

    <?php if (!empty($error)): ?>
      <div class="alert alert-error"><?= Formatter::e($error) ?></div>
    <?php endif; ?>
    <?php if (!empty($success)): ?>
      <div class="alert alert-success"><?= Formatter::e($success) ?></div>
    <?php endif; ?>

    <div class="card" style="padding:22px" id="preview-summary-card">
      <div class="page-header" style="margin-bottom:16px">
        <div>
          <span class="badge badge-blue" style="margin-bottom:6px">Final Review Before Activation</span>
          <h1 class="page-title"><?= Formatter::e($c['name']) ?></h1>
          <p class="page-subtitle">Mill Code: <strong class="mono"><?= Formatter::e($c['code']) ?></strong> &bull; Please verify details carefully. Once confirmed, this login permanently locks to this Rice Mill.</p>
        </div>
        <button type="button" class="btn btn-secondary" onclick="toggleEditPreview(true)">Edit Details</button>
      </div>

      <div class="preview-grid">
        <div class="preview-field">
          <div class="preview-label">Enterprise / Mill Name</div>
          <div class="preview-val"><?= Formatter::e($c['name']) ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">Proprietor / MD Name</div>
          <div class="preview-val"><?= Formatter::e($c['owner_name'] ?: '—') ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">FSSAI License Number</div>
          <div class="preview-val mono"><?= Formatter::e($c['fssai_number'] ?: '—') ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">Mill Registration / Factory License</div>
          <div class="preview-val mono"><?= Formatter::e($c['license_number'] ?: '—') ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">State &amp; District</div>
          <div class="preview-val"><?= Formatter::e(trim(($c['district'] ?? '') . ', ' . ($c['state'] ?? ''), ', ')) ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">Plant Milling Capacity</div>
          <div class="preview-val mono"><?= Formatter::e((string) ($c['capacity_tph'] ?? '4')) ?> TPH</div>
        </div>
        <div class="preview-field">
          <div class="preview-label">GSTIN &amp; PAN</div>
          <div class="preview-val mono"><?= Formatter::e(($c['gstin'] ?: 'N/A') . ' / ' . ($c['pan_no'] ?: 'N/A')) ?></div>
        </div>
        <div class="preview-field">
          <div class="preview-label">Contact Mobile</div>
          <div class="preview-val mono"><?= Formatter::e($c['phone'] ?: '—') ?></div>
        </div>
        <div class="preview-field" style="grid-column:1 / -1">
          <div class="preview-label">Plant Premises Address</div>
          <div class="preview-val"><?= Formatter::e($c['address'] ?: '—') ?></div>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0">
        <button type="button" class="btn btn-secondary" onclick="toggleEditPreview(true)">&#9998; Edit Any Detail</button>
        <form method="POST" action="/onboarding/confirm" style="margin:0">
          <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
          <button type="submit" class="btn btn-emerald" style="padding:11px 22px;font-size:14.5px">
            OK &#8212; Confirm &amp; Open Home Page &#8594;
          </button>
        </form>
      </div>
    </div>

    <div class="card" style="padding:22px;display:none" id="preview-edit-card">
      <div class="page-header" style="margin-bottom:14px">
        <div>
          <h2 class="page-title" style="font-size:17px">Edit Rice Mill Registration Details</h2>
          <p class="page-subtitle">Save corrections and return to Preview verification.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onclick="toggleEditPreview(false)">Cancel Edit</button>
      </div>

      <form method="POST" action="/onboarding/update">
        <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Enterprise Name *</label>
            <input type="text" name="name" class="input" required value="<?= Formatter::e($c['name']) ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">Owner / MD Name *</label>
            <input type="text" name="owner_name" class="input" required value="<?= Formatter::e($c['owner_name'] ?? '') ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone *</label>
            <input type="text" name="phone" class="input mono" required value="<?= Formatter::e($c['phone'] ?? '') ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">State *</label>
            <select name="state" class="select" required>
              <?php foreach ($states as $st): ?>
                <option value="<?= Formatter::e($st) ?>" <?= ($c['state'] ?? '') === $st ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">District *</label>
            <input type="text" name="district" class="input" required value="<?= Formatter::e($c['district'] ?? '') ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">Capacity (TPH)</label>
            <input type="number" step="0.5" min="1" name="capacity_tph" class="input mono" value="<?= Formatter::e((string) ($c['capacity_tph'] ?? '6')) ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">FSSAI License No *</label>
            <input type="text" name="fssai_number" class="input mono" required value="<?= Formatter::e($c['fssai_number'] ?? '') ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">Mill Registration License No *</label>
            <input type="text" name="license_number" class="input mono" required value="<?= Formatter::e($c['license_number'] ?? '') ?>" />
          </div>
          <div class="form-group">
            <label class="form-label">GSTIN</label>
            <input type="text" name="gstin" class="input mono" value="<?= Formatter::e($c['gstin'] ?? '') ?>" />
          </div>
          <div class="form-group" style="grid-column:1 / -1">
            <label class="form-label">Plant Address *</label>
            <input type="text" name="address" class="input" required value="<?= Formatter::e($c['address'] ?? '') ?>" />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px">
          <button type="button" class="btn btn-secondary" onclick="toggleEditPreview(false)">Back</button>
          <button type="submit" class="btn btn-primary">Save Changes &amp; Preview</button>
        </div>
      </form>
    </div>
  </div>
</div>

<script>
function toggleEditPreview(showEdit) {
  document.getElementById('preview-summary-card').style.display = showEdit ? 'none' : 'block';
  document.getElementById('preview-edit-card').style.display = showEdit ? 'block' : 'none';
}
</script>
