<?php

declare(strict_types=1);

namespace App\Core;

use Throwable;

final class Bootstrap
{
    public static function init(bool $httpContext = true): void
    {
        $rootDir = dirname(__DIR__, 2);

        spl_autoload_register(static function (string $class) use ($rootDir): void {
            if (!str_starts_with($class, 'App\\')) {
                return;
            }
            $relative = substr($class, 4);
            $path = $rootDir . '/app/' . str_replace('\\', '/', $relative) . '.php';
            if (is_file($path)) {
                require_once $path;
            }
        });

        Env::load($rootDir . '/.env');
        date_default_timezone_set(Env::get('APP_TIMEZONE', 'Asia/Kolkata') ?? 'Asia/Kolkata');

        if ($httpContext) {
            set_exception_handler(static function (Throwable $e): void {
                $isDebug = Env::bool('APP_DEBUG', false);
                $request = new Request();
                $msg = $isDebug ? $e->getMessage() : 'An unexpected server error occurred.';

                $logDir = dirname(__DIR__, 2) . '/storage/logs';
                if (!is_dir($logDir)) {
                    @mkdir($logDir, 0775, true);
                }
                $logLine = sprintf(
                    "[%s] %s in %s:%d\n",
                    date('Y-m-d H:i:s'),
                    $e->getMessage(),
                    $e->getFile(),
                    $e->getLine()
                );
                @file_put_contents($logDir . '/app.log', $logLine, FILE_APPEND);

                if ($request->isAjax()) {
                    Response::error($isDebug ? $e->getMessage() : $msg, 500);
                }

                http_response_code(500);
                echo '<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:40px;background:#f8fafc;color:#0f172a;">'
                    . '<h2>RiceMill ERP — System Error</h2><p>' . Formatter::e($msg) . '</p></body></html>';
            });

            Session::start();
        }

        MigrationRunner::ensureReady();
    }
}
