<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Csrf;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

final class CsrfMiddleware
{
    public function handle(Request $request): void
    {
        $method = $request->method();
        if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
            return;
        }

        $token = $request->csrfToken();
        if (!Csrf::verify($token)) {
            if ($request->isAjax()) {
                Response::error('Security CSRF token invalid or expired. Please refresh and retry.', 419);
            }
            Session::flash('error', 'Your security token expired. Please try again.');
            $back = $_SERVER['HTTP_REFERER'] ?? '/login';
            Response::redirect($back);
        }
    }
}
