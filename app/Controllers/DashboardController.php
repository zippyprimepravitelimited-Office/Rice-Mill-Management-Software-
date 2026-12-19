<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Services\MillDataService;

final class DashboardController extends BaseController
{
    public function index(Request $request): void
    {
        $tid = $this->tenantId();
        $summary = MillDataService::dashboardSummary($tid);
        $viewMode = $request->query('view', 'hub');

        if ($viewMode === 'charts') {
            $this->render('dashboard/charts', [
                'pageTitle' => 'Executive Summary & Charts',
                'activeModule' => 'charts',
                'summary' => $summary,
            ]);
            return;
        }

        $this->render('dashboard/index', [
            'pageTitle' => 'Home Workspace',
            'activeModule' => 'home',
            'summary' => $summary,
        ]);
    }

    public function apiData(Request $request): void
    {
        Response::success(MillDataService::dashboardSummary($this->tenantId()));
    }

    public function health(Request $request): void
    {
        $driver = strtoupper(Database::driver());
        Response::json([
            'status' => 'ONLINE',
            'service' => 'Rice Mill Management Software (PHP 8.2 MVC)',
            'version' => '2.0.0-PHP',
            'dbStatus' => "CONNECTED ({$driver} PDO Engine)",
            'timestamp' => date(DATE_ATOM),
        ]);
    }
}
