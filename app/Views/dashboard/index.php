<?php

use App\Core\Formatter;

$navConfig = require dirname(__DIR__, 3) . '/config/navigation.php';
$homeSections = $navConfig['home_sections'] ?? [];
$sectionClassMap = [
    'procurement' => 'sec-procurement',
    'processing' => 'sec-processing',
    'inventory' => 'sec-inventory',
    'accounts' => 'sec-accounts',
];
$kpis = $summary['kpis'] ?? [];
?>
<div class="hub-header">
  <div>
    <h1 class="hub-title"><?= Formatter::e($activeCompany['name'] ?? 'Rice Mill Workspace') ?></h1>
    <p class="hub-sub">Select a business module below to launch live operational &amp; accounting workflows</p>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:8px">
    <a href="/?view=charts" class="btn btn-primary btn-sm">Summary &amp; Charts</a>
    <a href="/modules/finance" class="btn btn-secondary btn-sm">Accounts &amp; Books</a>
    <a href="/modules/settings" class="btn btn-secondary btn-sm">Mill Settings</a>
  </div>
</div>

<!-- Compact Live Workspace Metrics Strip -->
<div class="kpi-grid">
  <div class="kpi-card">
    <div class="kpi-label">Paddy Procured</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($kpis['paddy_procured_qtl'] ?? 0)) ?></div>
    <div class="kpi-sub">Total Net Inward Stock</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Head Rice Milled</div>
    <div class="kpi-value mono"><?= Formatter::qtl((float) ($kpis['head_rice_milled_qtl'] ?? 0)) ?></div>
    <div class="kpi-sub">Avg Recovery <?= Formatter::e((string) ($kpis['avg_head_rice_yield'] ?? '67.0')) ?>%</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">GST Sales Dispatched</div>
    <div class="kpi-value mono"><?= Formatter::inr((float) ($kpis['total_sales_value'] ?? 0), 0) ?></div>
    <div class="kpi-sub"><?= Formatter::qtl((float) ($kpis['sales_dispatched_qtl'] ?? 0)) ?> Shipped</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-label">Pending Weighbridge / CMR</div>
    <div class="kpi-value mono"><?= (int) ($kpis['pending_weighbridge'] ?? 0) ?> WB &bull; <?= Formatter::qtl((float) ($kpis['pending_cmr_qtl'] ?? 0), 0) ?></div>
    <div class="kpi-sub">Active Mill Operations</div>
  </div>
</div>

<!-- 4 x 4 = 16 Compact Horizontal Boxes -->
<?php foreach ($homeSections as $sKey => $section): ?>
  <?php $secCls = $sectionClassMap[$sKey] ?? 'sec-procurement'; ?>
  <section class="module-hub-section" id="hub-<?= Formatter::e($sKey) ?>">
    <div class="module-hub-header">
      <h2><?= Formatter::e($section['title']) ?></h2>
      <span class="badge badge-slate"><?= count($section['items']) ?> Modules</span>
    </div>
    <div class="module-hub-grid">
      <?php foreach ($section['items'] as $item): ?>
        <a href="<?= Formatter::e($item['href']) ?>" class="module-tile <?= Formatter::e($secCls) ?>">
          <div class="module-tile-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><?= $item['icon'] ?></svg>
          </div>
          <div class="module-tile-body">
            <div class="module-tile-title"><?= Formatter::e($item['label']) ?></div>
            <div class="module-tile-sub"><?= Formatter::e($item['sub']) ?></div>
          </div>
        </a>
      <?php endforeach; ?>
    </div>
  </section>
<?php endforeach; ?>
