<?php

use App\Core\Formatter;

$navConfig = require dirname(__DIR__, 3) . '/config/navigation.php';
$homeSections = $navConfig['home_sections'] ?? [];
$currentModule = $activeModule ?? 'home';
$companyName = (string) ($activeCompany['name'] ?? 'Rice Mill Workspace');
$companyLocation = trim(implode(', ', array_filter([$activeCompany['district'] ?? '', $activeCompany['state'] ?? ''])));
$companyGstin = trim((string) ($activeCompany['gstin'] ?? ''));

$activeMeta = null;
foreach ($homeSections as $sKey => $sec) {
    foreach ($sec['items'] as $it) {
        if ($it['module'] === $currentModule) {
            $activeMeta = $it;
            $activeMeta['section_title'] = $sec['title'];
            break 2;
        }
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="<?= Formatter::e($csrfToken ?? '') ?>" />
  <title><?= Formatter::e(($pageTitle ?? 'Workspace') . ' — ' . $companyName) ?></title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="/assets/css/app.css?v=<?= @filemtime(dirname(__DIR__, 3) . '/public/assets/css/app.css') ?: '2' ?>" />
</head>
<body>
<div class="erp-shell">
  <div class="mobile-backdrop" id="mobile-backdrop"></div>

  <aside class="erp-sidebar" id="erp-sidebar">
    <a href="/" class="sidebar-brand">
      <div class="brand-mark">RF</div>
      <div>
        <div class="brand-title">RiceFlow ERP</div>
        <div class="brand-sub">SBL Prime Enterprises Pvt. Ltd.</div>
      </div>
    </a>

    <nav class="sidebar-nav">
      <?php if ($currentModule === 'home' || $currentModule === 'charts'): ?>
        <div class="sidebar-group-title">Workspace</div>
        <a href="/" class="nav-link <?= $currentModule === 'home' ? 'active' : '' ?>">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
          <span>Home Modules (16)</span>
        </a>
        <a href="/?view=charts" class="nav-link <?= $currentModule === 'charts' ? 'active' : '' ?>">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
          <span>Summary &amp; Charts</span>
        </a>

        <div class="sidebar-group-title">Sections</div>
        <?php foreach ($homeSections as $sKey => $sec): ?>
          <a href="/#hub-<?= Formatter::e($sKey) ?>" class="sidebar-sub-link" onclick="RiceMill.toggleSidebar(false)">
            <span class="sidebar-sub-dot"></span>
            <span><?= Formatter::e($sec['title']) ?></span>
          </a>
        <?php endforeach; ?>
      <?php else: ?>
        <a href="/" class="sidebar-back-home">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m15 18-6-6 6-6"/></svg>
          <span>Back to Home</span>
        </a>

        <?php foreach ($homeSections as $sec): ?>
          <div class="sidebar-group-title"><?= Formatter::e($sec['title']) ?></div>
          <?php foreach ($sec['items'] as $item): ?>
            <a href="<?= Formatter::e($item['href']) ?>" class="nav-link <?= $item['module'] === $currentModule ? 'active' : '' ?>">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><?= $item['icon'] ?></svg>
              <span><?= Formatter::e($item['label']) ?></span>
            </a>
          <?php endforeach; ?>
        <?php endforeach; ?>
      <?php endif; ?>
    </nav>

    <div class="sidebar-footer">
      <div style="font-weight:700;color:#e2e8f0;margin-bottom:2px"><?= Formatter::e($authUser['full_name'] ?? 'Mill Admin') ?></div>
      <div style="font-size:11px;color:#94a3b8;margin-bottom:8px"><?= Formatter::e($authUser['role'] ?? 'OWNER') ?> &bull; RiceFlow ERP</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <a href="/modules/settings" class="btn btn-secondary btn-sm" style="width:100%;text-decoration:none;<?= $currentModule === 'settings' ? 'background:#059669;border-color:#059669;color:#ffffff' : 'background:#1e293b;border-color:#334155;color:#e2e8f0' ?>">Mill Profile &amp; Settings</a>
        <form method="POST" action="/logout" style="margin:0">
          <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
          <button type="submit" class="btn btn-secondary btn-sm" style="width:100%;background:#1e293b;border-color:#334155;color:#f8fafc">Sign Out</button>
        </form>
      </div>
    </div>
  </aside>

  <div class="erp-main">
    <header class="erp-topbar">
      <div class="topbar-left">
        <button type="button" class="mobile-menu-btn" onclick="RiceMill.toggleSidebar()" aria-label="Toggle Menu">&#9776;</button>
        <?php if ($currentModule !== 'home'): ?>
          <a href="/" class="btn btn-secondary btn-sm no-print">&#8592; Back</a>
        <?php endif; ?>
        <div class="mill-badge" title="<?= Formatter::e($companyName) ?>">
          <span class="mill-badge-name"><?= Formatter::e($companyName) ?></span>
        </div>
        <?php if ($companyLocation !== ''): ?>
          <span class="mill-loc-chip"><?= Formatter::e($companyLocation) ?></span>
        <?php endif; ?>
        <?php if ($companyGstin !== ''): ?>
          <span class="mill-loc-chip mono">GSTIN: <?= Formatter::e($companyGstin) ?></span>
        <?php endif; ?>
      </div>

      <?php
        $ownerName = trim((string) ($authUser['full_name'] ?? 'Owner'));
        $parts = preg_split('/\s+/', $ownerName) ?: ['Owner'];
        $initials = strtoupper(substr($parts[0], 0, 1) . (isset($parts[1]) ? substr($parts[1], 0, 1) : substr($parts[0], 1, 1)));
      ?>
      <div class="topbar-right">
        <a href="/?view=charts" class="btn btn-secondary btn-sm no-print topbar-quick-link">Summary</a>
        <a href="/modules/finance" class="btn btn-secondary btn-sm no-print topbar-quick-link">Books</a>

        <div class="profile-menu-wrap no-print" id="profile-menu-wrap">
          <button type="button" class="profile-trigger <?= $currentModule === 'settings' ? 'active' : '' ?>" id="profile-menu-btn" aria-haspopup="true" aria-expanded="false" onclick="RiceMill.toggleProfileMenu()">
            <span class="profile-avatar"><?= Formatter::e($initials ?: 'RF') ?></span>
            <span class="profile-label"><?= Formatter::e($parts[0]) ?></span>
            <span class="profile-caret">&#9662;</span>
          </button>

          <div class="profile-dropdown" id="profile-menu-dropdown" role="menu">
            <div class="profile-dd-head">
              <div class="profile-dd-name"><?= Formatter::e($ownerName) ?></div>
              <div class="profile-dd-sub"><?= Formatter::e($authUser['email'] ?? '') ?></div>
              <div class="profile-dd-mill"><?= Formatter::e($companyName) ?></div>
            </div>
            <div class="profile-dd-sep"></div>
            <a href="/modules/settings" class="profile-dd-item" role="menuitem">
              <div>
                <div style="font-weight:700;color:#0f172a">System &amp; Mill Profile Settings</div>
                <div style="font-size:11px;color:#64748b">Mill identity, GSTIN, optional license &amp; MSP</div>
              </div>
            </a>
            <a href="/?view=charts" class="profile-dd-item" role="menuitem">
              <span>Summary &amp; Charts</span>
            </a>
            <a href="/modules/finance" class="profile-dd-item" role="menuitem">
              <span>Accounts &amp; Books</span>
            </a>
            <div class="profile-dd-sep"></div>
            <form method="POST" action="/logout" style="margin:0">
              <input type="hidden" name="_csrf_token" value="<?= Formatter::e($csrfToken ?? '') ?>" />
              <button type="submit" class="profile-dd-item profile-dd-logout" role="menuitem">Sign Out</button>
            </form>
          </div>
        </div>
      </div>
    </header>

    <main class="erp-content">
      <?php if (!empty($flashSuccess)): ?>
        <div class="alert alert-success"><?= Formatter::e($flashSuccess) ?></div>
      <?php endif; ?>
      <?php if (!empty($flashError)): ?>
        <div class="alert alert-error"><?= Formatter::e($flashError) ?></div>
      <?php endif; ?>

      <?= $content ?>
    </main>
  </div>
</div>

<div class="toast-container" id="toast-container"></div>
<script src="/assets/js/app.js?v=<?= @filemtime(dirname(__DIR__, 3) . '/public/assets/js/app.js') ?: '2' ?>"></script>
</body>
</html>
