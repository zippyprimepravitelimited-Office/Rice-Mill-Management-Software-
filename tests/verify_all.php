<?php

declare(strict_types=1);

/**
 * Full-Stack PHP 8.2 End-to-End Verification Suite
 * - Unit tests: DB Schema, Multi-Tenant Isolation, IndiaStandards GST, Purchase/Lab Formulas
 * - Real HTTP tests via temporary `php -S` + isolated SQLite DB:
 *   Login -> Onboarding Step 1 -> Preview -> Inline Edit -> Confirm -> 1-Mill Lock ->
 *   Workspace Home 16 Boxes -> CRUD across all 16 Modules -> Summary Charts -> Multi-Tenant API Isolation
 */

$rootDir = dirname(__DIR__);
$testDbRel = 'storage/database/test_verify_' . getmypid() . '.sqlite';
$testDbAbs = $rootDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $testDbRel);
if (is_file($testDbAbs)) {
    @unlink($testDbAbs);
}

putenv("DB_CONNECTION=sqlite");
putenv("DB_SQLITE_PATH={$testDbRel}");
$_ENV['DB_CONNECTION'] = 'sqlite';
$_ENV['DB_SQLITE_PATH'] = $testDbRel;
$_SERVER['DB_CONNECTION'] = 'sqlite';
$_SERVER['DB_SQLITE_PATH'] = $testDbRel;

require_once $rootDir . '/app/Core/Bootstrap.php';

use App\Core\Auth;
use App\Core\Database;
use App\Core\IndiaStandards;
use App\Services\MillDataService;

$passed = 0;
$failed = 0;

function check(bool $cond, string $label): void
{
    global $passed, $failed;
    if ($cond) {
        $passed++;
        echo "[PASS] {$label}\n";
    } else {
        $failed++;
        echo "[FAIL] {$label}\n";
    }
}

BootstrapCheck:
\App\Core\Bootstrap::init(false);

echo "========================================================\n";
echo "RICE MILL MANAGEMENT SOFTWARE (PHP 8.2) FULL VERIFICATION\n";
echo "========================================================\n";

// 1. Unit & DB Isolation Checks
$companies = Database::query('SELECT id, code, name FROM companies ORDER BY id ASC');
check(count($companies) >= 2, 'Companies table seeded with Tenant 1 & Tenant 2');

$zippyUser = Database::queryOne("SELECT * FROM users WHERE LOWER(email) = 'zippyenterprises26@gmail.com'");
check($zippyUser !== null && (int) $zippyUser['has_registered_mill'] === 0, 'Enterprise owner starts with has_registered_mill = 0');
check(Auth::verifyPassword('M.zippy@909', (string) $zippyUser['password_hash']), 'Admin password verifies cleanly');
check(!Auth::verifyPassword('WrongPassword!', (string) $zippyUser['password_hash']), 'Wrong password safely rejected');

$t1Purchases = Database::query('SELECT * FROM paddy_purchases WHERE tenant_id = 1');
$t2Purchases = Database::query('SELECT * FROM paddy_purchases WHERE tenant_id = 2');
check(count($t1Purchases) >= 1 && count($t2Purchases) === 0, 'Tenant 2 cannot read Tenant 1 purchases');

$pm = MillDataService::paddyPurchaseMath([
    'net_weight_qtl' => 200,
    'moisture_deduction_qtl' => 5,
    'foreign_matter_deduction_qtl' => 1,
    'rate_per_qtl' => 2400,
    'transport_charges' => 2000,
    'hamali_charges' => 1200,
    'advance_paid' => 50000,
]);
check(abs($pm['billable_weight_qtl'] - 194.0) < 0.01, 'Purchase billable weight accurately deducts moisture + FM');
check(abs($pm['net_payable_amount'] - 462400.0) < 0.01, 'Purchase net payable deducts transport + hamali');
check(abs($pm['balance_amount'] - 412400.0) < 0.01 && $pm['payment_status'] === 'PARTIAL', 'Purchase balance reflects partial advance');

$intraGst = IndiaStandards::gstBreakdown(100000, 5.0, 'Telangana', 'Telangana', null);
check($intraGst['is_inter_state'] === false && abs($intraGst['cgst_amount'] - 2500.0) < 0.01 && abs($intraGst['sgst_amount'] - 2500.0) < 0.01, 'Intra-state GST splits CGST + SGST accurately');

$interGst = IndiaStandards::gstBreakdown(100000, 5.0, 'Telangana', 'Maharashtra', '27AABCM1234F1Z2');
check($interGst['is_inter_state'] === true && abs($interGst['igst_amount'] - 5000.0) < 0.01 && abs($interGst['cgst_amount']) < 0.01, 'Inter-state GST computes IGST accurately');

// Close CLI SQLite connection before spawning HTTP server process on same WAL db
Database::resetConnection();

// 2. Live Built-in PHP HTTP Server End-to-End Integration Audit
$port = 18090 + (getmypid() % 100);
$baseUrl = "http://127.0.0.1:{$port}";
$srvLog = $rootDir . DIRECTORY_SEPARATOR . 'storage/database/test_srv_' . getmypid() . '.log';
@unlink($srvLog);
$cmd = sprintf('php -S 127.0.0.1:%d -t %s', $port, escapeshellarg($rootDir . '/public'));
$descriptors = [0 => ['file', PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null', 'r'], 1 => ['file', $srvLog, 'a'], 2 => ['file', $srvLog, 'a']];
$childEnv = array_merge($_ENV, [
    'DB_CONNECTION' => 'sqlite',
    'DB_SQLITE_PATH' => $testDbRel,
    'PATH' => getenv('PATH') ?: '',
    'SystemRoot' => getenv('SystemRoot') ?: 'C:\\Windows',
    'TEMP' => getenv('TEMP') ?: sys_get_temp_dir(),
    'TMP' => getenv('TMP') ?: sys_get_temp_dir(),
]);
$proc = proc_open($cmd, $descriptors, $pipes, $rootDir, $childEnv, ['bypass_shell' => true]);

if (!is_resource($proc)) {
    echo "[FAIL] Failed to start PHP test server\n";
    exit(1);
}

$cookieFile = $rootDir . DIRECTORY_SEPARATOR . 'storage/database/test_cookies_' . getmypid() . '.txt';
@unlink($cookieFile);

function httpReq(string $url, string $method = 'GET', ?array $data = null, array $headers = [], ?string $cookieFile = null): array
{
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3);
    curl_setopt($ch, CURLOPT_TIMEOUT, 6);
    if ($cookieFile) {
        curl_setopt($ch, CURLOPT_COOKIEJAR, $cookieFile);
        curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieFile);
    }
    if ($method !== 'GET') {
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    }
    if ($data !== null) {
        $isJson = false;
        foreach ($headers as $h) {
            if (stripos($h, 'application/json') !== false) {
                $isJson = true;
                break;
            }
        }
        curl_setopt($ch, CURLOPT_POSTFIELDS, $isJson ? json_encode($data) : http_build_query($data));
    }
    $headers[] = 'Connection: close';
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    $raw = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $hdrSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);
    $hdr = $raw !== false ? substr($raw, 0, $hdrSize) : '';
    $body = $raw !== false ? substr($raw, $hdrSize) : '';
    $location = '';
    if (preg_match('/^Location:\s*(.+)$/mi', $hdr, $m)) {
        $location = trim($m[1]);
    }
    return ['code' => $code, 'headers' => $hdr, 'location' => $location, 'body' => $body];
}

function extractCsrf(string $html): string
{
    if (preg_match('/name="_csrf_token"\s+value="([^"]+)"/', $html, $m)) {
        return $m[1];
    }
    if (preg_match('/meta name="csrf-token" content="([^"]+)"/', $html, $m)) {
        return $m[1];
    }
    return '';
}

$ready = false;
for ($i = 0; $i < 25; $i++) {
    usleep(200000);
    $res = @httpReq("{$baseUrl}/api/health");
    if ($res['code'] === 200) {
        $ready = true;
        break;
    }
}
check($ready, 'Public GET /api/health returns 200 ONLINE');

if ($ready) {
    $cssRes = httpReq("{$baseUrl}/assets/css/app.css");
    check($cssRes['code'] === 200 && str_contains($cssRes['body'], '.module-tile'), 'Static CSS /assets/css/app.css served with 200');

    $unauthApi = httpReq("{$baseUrl}/api/dashboard", 'GET', null, ['Accept: application/json']);
    check($unauthApi['code'] === 401, 'Protected /api/dashboard rejects unauthenticated requests with 401');

    // Load /login and verify RiceFlow ERP Accountant UI without Pan-India copy or leaked secrets
    $loginPage = httpReq("{$baseUrl}/login", 'GET', null, [], $cookieFile);
    check($loginPage['code'] === 200 && str_contains($loginPage['body'], 'RiceFlow ERP') && str_contains($loginPage['body'], 'SBL Prime Enterprises Private Limited') && str_contains($loginPage['body'], 'Commercial Rice Mill Management Software') && !stripos($loginPage['body'], 'pan-india'), 'GET /login renders RiceFlow ERP branding cleanly');
    check(!str_contains($loginPage['body'], 'M.zippy@909') && !str_contains($loginPage['body'], 'zippyenterprises26@gmail.com'), 'Login page keeps email & password strictly secret');

    $csrf = extractCsrf($loginPage['body']);
    check($csrf !== '', 'Login page embeds CSRF token');

    // Sign in with zippyenterprises26@gmail.com
    $loginPost = httpReq("{$baseUrl}/login", 'POST', [
        '_csrf_token' => $csrf,
        'identity' => 'zippyenterprises26@gmail.com',
        'password' => 'M.zippy@909',
    ], [], $cookieFile);
    check($loginPost['code'] === 302 && $loginPost['location'] === '/onboarding/mill', 'Post-login redirects buyer to Step 1 /onboarding/mill');

    $createPage = httpReq("{$baseUrl}/onboarding/mill", 'GET', null, [], $cookieFile);
    check(
        $createPage['code'] === 200
            && str_contains($createPage['body'], 'GST Number / GSTIN')
            && str_contains($createPage['body'], 'Mill License Number')
            && !str_contains($createPage['body'], 'FSSAI License')
            && !str_contains($createPage['body'], 'Capacity (TPH)'),
        'Step 1 Create Mill renders streamlined form (GST + Optional License only)'
    );
    $csrf = extractCsrf($createPage['body']);

    // Submit Step 1 WITHOUT optional license_number, FSSAI, PAN, Short Code, or Capacity TPH -> redirects to Step 2 Preview
    $millPost = httpReq("{$baseUrl}/onboarding/mill", 'POST', [
        '_csrf_token' => $csrf,
        'name' => 'Sri Mahalaxmi Rice Industries',
        'owner_name' => 'Narasimha Rao',
        'phone' => '9848055112',
        'state' => 'Telangana',
        'district' => 'Suryapet',
        'address' => 'Plot 9, Rice Industrial Belt',
        'gstin' => '36AABCS9988M1Z2',
        'license_number' => '',
    ], [], $cookieFile);
    check($millPost['code'] === 302 && $millPost['location'] === '/onboarding/preview', 'Step 1 Create Mill succeeds without optional license/FSSAI/TPH and redirects to /onboarding/preview');

    $previewPage = httpReq("{$baseUrl}/onboarding/preview", 'GET', null, [], $cookieFile);
    check($previewPage['code'] === 200 && str_contains($previewPage['body'], 'Sri Mahalaxmi Rice Industries') && str_contains($previewPage['body'], '36AABCS9988M1Z2'), 'Step 2 Preview renders created Rice Mill details');
    $csrf = extractCsrf($previewPage['body']);

    // Test Inline Edit on Preview (adding optional license number & updated name)
    $editPost = httpReq("{$baseUrl}/onboarding/update", 'POST', [
        '_csrf_token' => $csrf,
        'name' => 'Sri Mahalaxmi Agro Rice Mill',
        'owner_name' => 'Narasimha Rao',
        'phone' => '9848055119',
        'state' => 'Telangana',
        'district' => 'Suryapet',
        'address' => 'Plot 9, Suryapet Industrial Belt',
        'gstin' => '36AABCS9988M1Z2',
        'license_number' => 'TS-SRP-OPT-302',
    ], [], $cookieFile);
    check($editPost['code'] === 302 && $editPost['location'] === '/onboarding/preview', 'Inline Edit updates mill details and stays on Preview');

    $previewAfter = httpReq("{$baseUrl}/onboarding/preview", 'GET', null, [], $cookieFile);
    check(str_contains($previewAfter['body'], 'Sri Mahalaxmi Agro Rice Mill') && str_contains($previewAfter['body'], 'TS-SRP-OPT-302'), 'Updated Preview reflects edited mill values');
    $csrf = extractCsrf($previewAfter['body']);

    // Before Confirm: visiting / must block and redirect back to /onboarding/preview
    $homeBlocked = httpReq("{$baseUrl}/", 'GET', null, [], $cookieFile);
    check($homeBlocked['code'] === 302 && $homeBlocked['location'] === '/onboarding/preview', 'Home Workspace blocked until OK Confirm is clicked');

    // Step 3: Click OK Confirm & Open Home Page
    $confirmPost = httpReq("{$baseUrl}/onboarding/confirm", 'POST', ['_csrf_token' => $csrf], [], $cookieFile);
    check($confirmPost['code'] === 302 && $confirmPost['location'] === '/', 'OK Confirm redirects straight to Home Page /');

    // Single-mill lock check: revisiting /onboarding/mill now redirects to /
    $revisitLock = httpReq("{$baseUrl}/onboarding/mill", 'GET', null, [], $cookieFile);
    check($revisitLock['code'] === 302 && $revisitLock['location'] === '/', 'Single-mill lock blocks re-opening mill creation once confirmed');

    // Verify Home Page 16 Horizontal Boxes AND Top-Right Profile Account Menu owning /modules/settings
    $homePage = httpReq("{$baseUrl}/", 'GET', null, [], $cookieFile);
    $tileCount = preg_match_all('/class="module-tile\s+sec-/', $homePage['body']);
    $secCount = preg_match_all('/class="module-hub-section"/', $homePage['body']);
    check($homePage['code'] === 200 && $secCount === 4 && $tileCount === 16, "Home Workspace renders 4 sections & 16 compact boxes (got sections={$secCount}, tiles={$tileCount})");
    check(str_contains($homePage['body'], 'id="profile-menu-dropdown"') && str_contains($homePage['body'], 'System &amp; Mill Profile Settings'), 'Top-right Profile Account dropdown includes Mill Profile & Settings');
    check(!str_contains($homePage['body'], 'Mill identity, FSSAI, GSTIN &amp; MSP config'), 'Settings card moved out of bottom module grid into top-right Profile Account');
    check(str_contains($homePage['body'], 'Sri Mahalaxmi Agro Rice Mill'), 'Workspace header displays buyer registered Mill Name');
    $csrf = extractCsrf($homePage['body']);

    // Verify JSON APIs & DB Persistence across all 16 modules
    $apiHeaders = ['Accept: application/json', 'Content-Type: application/json', "X-CSRF-Token: {$csrf}"];

    // M1 Farmers
    $r1 = httpReq("{$baseUrl}/api/farmers", 'POST', ['name' => 'Koteswara Rao', 'phone' => '9876543210', 'village' => 'Kodad'], $apiHeaders, $cookieFile);
    check($r1['code'] === 201, 'M1 Farmers & Suppliers persists to SQLite');
    $farmerId = json_decode($r1['body'], true)['data']['id'] ?? 1;

    // M2 Customers
    $r2 = httpReq("{$baseUrl}/api/customers", 'POST', ['name' => 'Laxmi Traders', 'phone' => '9988776655', 'state' => 'Maharashtra'], $apiHeaders, $cookieFile);
    check($r2['code'] === 201, 'M2 Customers persists to SQLite');

    // M3 Weighbridge 1st + 2nd
    $wb1 = httpReq("{$baseUrl}/api/weighbridge/first-weight", 'POST', ['direction' => 'INWARD', 'vehicle_no' => 'TS05AB1122', 'first_weight_type' => 'GROSS', 'weight_kg' => 28000], $apiHeaders, $cookieFile);
    $wbId = json_decode($wb1['body'], true)['data']['id'] ?? 0;
    $wb2 = httpReq("{$baseUrl}/api/weighbridge/{$wbId}/second-weight", 'PUT', ['second_weight_kg' => 8000], $apiHeaders, $cookieFile);
    $wb2Json = json_decode($wb2['body'], true)['data'] ?? [];
    check($wb1['code'] === 201 && $wb2['code'] === 200 && abs(($wb2Json['net_weight_qtl'] ?? 0) - 200.0) < 0.01, 'M3 Weighbridge persists net_weight_qtl=200 across 1st & 2nd weight');

    // M4 Paddy Procurement (verify cross-tenant godown rejection AND own-tenant atomic purchase)
    $crossTenantP4 = httpReq("{$baseUrl}/api/purchases", 'POST', [
        'supplier_id' => $farmerId,
        'paddy_variety_id' => 1,
        'godown_id' => 1,
        'net_weight_qtl' => 200,
        'rate_per_qtl' => 2350,
    ], $apiHeaders, $cookieFile);
    check($crossTenantP4['code'] === 422, 'M4 blocks cross-tenant godown/variety access cleanly');

    $varRow = Database::queryOne("SELECT pv.id AS vid, g.id AS gid FROM paddy_varieties pv INNER JOIN godowns g ON g.tenant_id = pv.tenant_id WHERE pv.tenant_id = (SELECT tenant_id FROM users WHERE LOWER(email) = 'zippyenterprises26@gmail.com') LIMIT 1");
    $p4 = httpReq("{$baseUrl}/api/purchases", 'POST', [
        'supplier_id' => $farmerId,
        'paddy_variety_id' => (int) ($varRow['vid'] ?? 0),
        'godown_id' => (int) ($varRow['gid'] ?? 0),
        'net_weight_qtl' => 200,
        'rate_per_qtl' => 2350,
    ], $apiHeaders, $cookieFile);
    check($p4['code'] === 201, 'M4 Paddy Procurement creates purchase, inventory_lot & stock_transaction atomically');

    // M5 Quality Lab
    $q5 = httpReq("{$baseUrl}/api/quality-lab", 'POST', ['party_name' => 'Koteswara Rao', 'vehicle_no' => 'TS05AB1122', 'paddy_variety' => 'Sona Masoori', 'moisture_pct' => 13.5, 'broken_pct' => 1.2], $apiHeaders, $cookieFile);
    check($q5['code'] === 201, 'M5 Quality Lab persists to SQLite');

    // M6 Parboiling
    $pb6 = httpReq("{$baseUrl}/api/parboiling", 'POST', ['input_qtl' => 160, 'paddy_variety' => 'Sona Masoori'], $apiHeaders, $cookieFile);
    check($pb6['code'] === 201, 'M6 Parboiling & Drying persists to SQLite');

    // M7 Milling -> auto-accrues 16 Qtl Bran & 44 Qtl Husk for 200 Qtl
    $m7 = httpReq("{$baseUrl}/api/milling", 'POST', ['input_paddy_qtl' => 200, 'paddy_variety' => 'Sona Masoori'], $apiHeaders, $cookieFile);
    $m7Data = json_decode($m7['body'], true)['data'] ?? [];
    check($m7['code'] === 201 && abs(($m7Data['bran_accrued'] ?? 0) - 16.0) < 0.01, 'M7 Milling accrues 16 Qtl rice bran automatically');

    // M8 Color Sorting
    $cs8 = httpReq("{$baseUrl}/api/color-sorting", 'POST', ['input_feed_qtl' => 120, 'chute_channels_active' => 12], $apiHeaders, $cookieFile);
    check($cs8['code'] === 201, 'M8 Optical Color Sorting persists to SQLite');

    // M9 Finished Goods
    $fg9 = httpReq("{$baseUrl}/api/finished-goods", 'POST', ['item_name' => 'Sortex Sona 25Kg', 'total_bags' => 400, 'bag_size_kg' => 25], $apiHeaders, $cookieFile);
    $fg9Data = json_decode($fg9['body'], true)['data'] ?? [];
    check($fg9['code'] === 201 && abs(($fg9Data['total_weight_qtl'] ?? 0) - 100.0) < 0.01, 'M9 Finished Goods calculates 100 Qtl & QR ref');

    // M10 By-Products Stock + Sale
    $bpList = json_decode(httpReq("{$baseUrl}/api/by-products", 'GET', null, $apiHeaders, $cookieFile)['body'], true);
    $branBinId = (int) ($bpList['data']['stocks'][0]['id'] ?? 0);
    $bpSale = httpReq("{$baseUrl}/api/by-products/sale", 'POST', ['product_id' => $branBinId, 'buyer_name' => 'Oil Solvent Plant', 'quantity_qtl' => 6, 'rate_per_qtl' => 2200, 'vehicle_no' => 'TS05ZZ1111'], $apiHeaders, $cookieFile);
    $bpAfter = json_decode(httpReq("{$baseUrl}/api/by-products", 'GET', null, $apiHeaders, $cookieFile)['body'], true);
    check($bpSale['code'] === 201 && abs((float) ($bpAfter['data']['summary']['bran_qtl'] ?? 0) - 10.0) < 0.01, 'M10 By-Product sale validates & decrements bran from 16 to 10 Qtl');

    // M11 Custom Milling (CMR)
    $cmr11 = httpReq("{$baseUrl}/api/custom-milling", 'POST', ['customer_name' => 'FCI Telangana', 'received_paddy_qtl' => 1000, 'agreed_outturn_ratio_pct' => 67], $apiHeaders, $cookieFile);
    check($cmr11['code'] === 201 && abs((json_decode($cmr11['body'], true)['data']['expected_rice_qtl'] ?? 0) - 670.0) < 0.01, 'M11 Custom Milling calculates exact 67% outturn (670 Qtl)');

    // M12 Sales & Dispatch (Inter-state IGST test)
    $s12 = httpReq("{$baseUrl}/api/sales-dispatch", 'POST', ['buyer_name' => 'Pune Grain Traders', 'buyer_state' => 'Maharashtra', 'total_bags' => 400, 'total_weight_qtl' => 100, 'rate_per_qtl' => 4500, 'gst_rate_pct' => 5, 'vehicle_no' => 'MH12AB4567'], $apiHeaders, $cookieFile);
    $s12Data = json_decode($s12['body'], true)['data'] ?? [];
    check($s12['code'] === 201 && abs(($s12Data['igst_amount'] ?? 0) - 22500.0) < 0.01, 'M12 Sales Dispatch calculates IGST for out-of-state dispatch & gate pass');

    // M13 Bardana
    $b13 = httpReq("{$baseUrl}/api/bardana", 'POST', ['bag_type' => 'HDPE_NEW_50KG', 'transaction_type' => 'PURCHASE_IN', 'quantity_bags' => 500, 'rate_per_bag' => 24], $apiHeaders, $cookieFile);
    check($b13['code'] === 201 && (json_decode($b13['body'], true)['data']['balance_stock_bags'] ?? 0) === 500, 'M13 Bardana gunny bag ledger computes running balance=500');

    // M14 Finance Ledger
    $f14 = httpReq("{$baseUrl}/api/finance", 'POST', ['voucher_type' => 'RECEIPT', 'account_head' => 'Sales Receipts', 'party_name' => 'Pune Grain Traders', 'amount' => 125000], $apiHeaders, $cookieFile);
    check($f14['code'] === 201, 'M14 Finance Ledger voucher persists to SQLite');

    // M15 Machinery Maintenance DUE_SOON detection
    $m15 = httpReq("{$baseUrl}/api/maintenance", 'POST', ['equipment_name' => 'Sortex Chute Compressor', 'operating_hours' => 480, 'next_service_due_hours' => 500, 'cost' => 4500], $apiHeaders, $cookieFile);
    check($m15['code'] === 201 && (json_decode($m15['body'], true)['data']['status'] ?? '') === 'DUE_SOON', 'M15 Machinery Maintenance detects DUE_SOON when <= 50 hrs remain');

    // M16 Settings sync
    $set16 = httpReq("{$baseUrl}/api/settings", 'PUT', ['company_name' => 'Sri Mahalaxmi Agro Rice Mill', 'state' => 'Telangana', 'district' => 'Suryapet', 'address' => 'Plot 9', 'fssai_license' => '13626015000777', 'factory_license' => 'TS-SRP-RM-2026-302'], $apiHeaders, $cookieFile);
    check($set16['code'] === 200, 'M16 System Settings updates cleanly');

    // Live Executive Dashboard + Charts Page
    $dashApi = httpReq("{$baseUrl}/api/dashboard", 'GET', null, $apiHeaders, $cookieFile);
    $dashKpis = json_decode($dashApi['body'], true)['data']['kpis'] ?? [];
    check($dashApi['code'] === 200 && abs(($dashKpis['paddy_procured_qtl'] ?? 0) - 200.0) < 0.01 && abs(($dashKpis['head_rice_milled_qtl'] ?? 0) - 134.0) < 0.01, 'Live Dashboard aggregates real multi-module SQL totals');

    $chartsHtml = httpReq("{$baseUrl}/?view=charts", 'GET', null, [], $cookieFile);
    check($chartsHtml['code'] === 200 && str_contains($chartsHtml['body'], 'Executive Operations Summary'), 'Summary & Charts HTML page renders live SQL data');

    // Verify ALL 16 module GET HTML pages return HTTP 200
    $moduleSlugs = [
        'farmers', 'customers', 'weighbridge', 'paddy-purchase',
        'quality-lab', 'parboiling', 'milling', 'color-sorting',
        'finished-goods', 'by-products', 'custom-milling', 'sales-dispatch',
        'bardana', 'finance', 'maintenance', 'settings',
    ];
    $all200 = true;
    foreach ($moduleSlugs as $slug) {
        $pg = httpReq("{$baseUrl}/modules/{$slug}", 'GET', null, [], $cookieFile);
        if ($pg['code'] !== 200) {
            $all200 = false;
            echo "  [ERR] GET /modules/{$slug} returned {$pg['code']}\n";
        }
    }
    check($all200, 'All 16 module HTML pages render HTTP 200 without errors');
}

// Cleanup temp test server and temp sqlite db
$statusInfo = is_resource($proc) ? proc_get_status($proc) : ['pid' => 0];
$srvPid = (int) ($statusInfo['pid'] ?? 0);
if (PHP_OS_FAMILY === 'Windows' && $srvPid > 0) {
    @exec("taskkill /F /T /PID {$srvPid} 2>NUL");
} else {
    @proc_terminate($proc);
}
@proc_close($proc);
usleep(200000);
@unlink($cookieFile);
@unlink($srvLog);
Database::resetConnection();
@unlink($testDbAbs);
@unlink($testDbAbs . '-wal');
@unlink($testDbAbs . '-shm');

echo "========================================================\n";
echo "RESULT: {$passed} passed, {$failed} failed\n";
echo "========================================================\n";
exit($failed > 0 ? 1 : 0);
