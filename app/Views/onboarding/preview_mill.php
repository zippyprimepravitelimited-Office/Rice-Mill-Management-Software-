<?php

use App\Core\Formatter;
use App\Core\IndiaStandards;

$states = IndiaStandards::stateNames();
$c = $company;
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
    <div style="width:100%;max-width:760px">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-bottom:20px;font-size:12.5px;font-weight:600">
        <span style="background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:5px 12px;border-radius:99px">&#10003; 1. Mill Account Created</span>
        <span style="color:#94a3b8">&rarr;</span>
        <span style="background:#059669;color:#fff;padding:5px 12px;border-radius:99px">2. Preview &amp; Confirm</span>
        <span style="color:#94a3b8">&rarr;</span>
        <span style="background:#e2e8f0;color:#475569;padding:5px 12px;border-radius:99px">3. Open Home Page</span>
      </div>

      <?php if (!empty($error)): ?>
        <div class="alert alert-error" style="margin-bottom:14px"><?= Formatter::e($error) ?></div>
      <?php endif; ?>
      <?php if (!empty($success)): ?>
        <div class="alert alert-success" style="margin-bottom:14px"><?= Formatter::e($success) ?></div>
      <?php endif; ?>

      <div class="card" style="padding:26px" id="preview-summary-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid #e2e8f0;margin-bottom:18px">
          <div>
            <span class="badge badge-emerald" style="margin-bottom:6px">Your Rice Mill Details Preview</span>
            <h1 style="margin:0 0 4px;font-size:22px;font-weight:700;color:#0f172a"><?= Formatter::e($c['name']) ?></h1>
            <div style="color:#64748b;font-size:13px">Verify your Rice Mill details below before opening Workspace Home.</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleEditPreview(true)">Edit Details</button>
        </div>

        <div class="preview-grid">
          <div class="preview-field">
            <div class="preview-label">Rice Mill Enterprise Name</div>
            <div class="preview-val"><?= Formatter::e($c['name']) ?></div>
          </div>
          <div class="preview-field">
            <div class="preview-label">Proprietor / Owner Name</div>
            <div class="preview-val"><?= Formatter::e($c['owner_name'] ?: '—') ?></div>
          </div>
          <div class="preview-field">
            <div class="preview-label">Mobile Number</div>
            <div class="preview-val mono"><?= Formatter::e($c['phone'] ?: '—') ?></div>
          </div>
          <div class="preview-field">
            <div class="preview-label">District / State</div>
            <div class="preview-val"><?= Formatter::e(trim(($c['district'] ?? '') . ', ' . ($c['state'] ?? ''), ', ')) ?></div>
          </div>
          <div class="preview-field">
            <div class="preview-label">GST Number (GSTIN)</div>
            <div class="preview-val mono"><?= Formatter::e($c['gstin'] ?: 'Not Provided') ?></div>
          </div>
          <div class="preview-field">
            <div class="preview-label">License Number (Optional)</div>
            <div class="preview-val mono"><?= Formatter::e($c['license_number'] ?: 'Not Provided') ?></div>
          </div>
          <div class="preview-field" style="grid-column:1 / -1">
            <div class="preview-label">Registered Mill Address</div>
            <div class="preview-val"><?= Formatter::e($c['address'] ?: '—') ?></div>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0">
          <button type="button" class="btn btn-secondary" onclick="toggleEditPreview(true)">&#9998; Edit Details</button>
          <form method="POST" action="/onboarding/confirm" style="margin:0">
            <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
            <button type="submit" class="btn btn-primary" style="height:42px;padding:0 24px;font-size:14px">
              OK &#8212; Confirm &amp; Open Home Page &#8594;
            </button>
          </form>
        </div>
      </div>

      <div class="card" style="padding:26px;display:none" id="preview-edit-card">
        <div class="page-header" style="margin-bottom:14px">
          <div>
            <h2 class="page-title" style="font-size:17px">Edit Rice Mill Details</h2>
            <p class="page-subtitle">Save corrections and return to Preview verification.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleEditPreview(false)">Cancel Edit</button>
        </div>

        <form method="POST" action="/onboarding/update">
          <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Rice Mill Name *</label>
              <input type="text" name="name" class="input" required value="<?= Formatter::e($c['name']) ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">Owner Name</label>
              <input type="text" name="owner_name" class="input" value="<?= Formatter::e($c['owner_name'] ?? '') ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">Mobile Number *</label>
              <input type="text" name="phone" class="input mono" required value="<?= Formatter::e($c['phone'] ?? '') ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">State / UT *</label>
              <select name="state" class="select" required>
                <?php foreach ($states as $st): ?>
                  <option value="<?= Formatter::e($st) ?>" <?= ($c['state'] ?? '') === $st ? 'selected' : '' ?>><?= Formatter::e($st) ?></option>
                <?php endforeach; ?>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">District / City *</label>
              <input type="text" name="district" class="input" required value="<?= Formatter::e($c['district'] ?? '') ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">GSTIN <span style="font-weight:400;color:#64748b">(Optional)</span></label>
              <input type="text" name="gstin" class="input mono" style="text-transform:uppercase" value="<?= Formatter::e($c['gstin'] ?? '') ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">License Number <span style="font-weight:400;color:#64748b">(Optional)</span></label>
              <input type="text" name="license_number" class="input mono" value="<?= Formatter::e($c['license_number'] ?? '') ?>" />
            </div>
            <div class="form-group">
              <label class="form-label">Mill Address *</label>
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
  </main>
</div>

<script>
function toggleEditPreview(showEdit) {
  document.getElementById('preview-summary-card').style.display = showEdit ? 'none' : 'block';
  document.getElementById('preview-edit-card').style.display = showEdit ? 'block' : 'none';
}
</script>
