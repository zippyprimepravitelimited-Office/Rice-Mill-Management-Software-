<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\AuditLogger;
use App\Core\Auth;
use App\Core\Csrf;
use App\Core\Response;
use App\Core\Session;

abstract class BaseController
{
    protected function tenantId(): int
    {
        $tid = Auth::tenantId();
        if ($tid === null) {
            throw new \RuntimeException('No active Rice Mill tenant context.');
        }
        return $tid;
    }

    protected function render(string $view, array $data = []): void
    {
        $shared = [
            'authUser' => Auth::user(),
            'activeCompany' => Auth::activeCompany(),
            'csrfToken' => Csrf::token(),
            'flashSuccess' => Session::flash('success'),
            'flashError' => Session::flash('error'),
        ];

        Response::view($view, array_merge($shared, $data), 'layouts/main');
    }

    protected function audit(string $action, string $entityName, ?int $entityId, ?array $newValues = null, ?array $oldValues = null): void
    {
        AuditLogger::log($action, $entityName, $entityId, $newValues, $oldValues);
    }
}
