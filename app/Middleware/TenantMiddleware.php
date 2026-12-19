<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;

/**
 * Enforces strict single-mill onboarding & preview gate before accessing Home Workspace:
 * 1) User has not yet registered a mill -> /onboarding/mill
 * 2) User registered mill, awaiting explicit "OK — Confirm" on Preview -> /onboarding/preview
 */
final class TenantMiddleware
{
    public function handle(Request $request): void
    {
        $path = $request->path();
        if (str_starts_with($path, '/onboarding')) {
            return;
        }

        if (!Auth::hasRegisteredMill()) {
            if ($request->isAjax()) {
                Response::error('Please create your Rice Mill account first.', 403);
            }
            Response::redirect('/onboarding/mill');
        }

        if (!Auth::isMillConfirmed()) {
            if ($request->isAjax()) {
                Response::error('Please preview and confirm your Rice Mill details before entering workspace.', 403);
            }
            Response::redirect('/onboarding/preview');
        }
    }
}
