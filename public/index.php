<?php

declare(strict_types=1);

if (PHP_SAPI === 'cli-server') {
    $urlPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $candidate = __DIR__ . $urlPath;
    if ($urlPath !== '/' && is_file($candidate)) {
        return false;
    }
}

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use App\Core\Bootstrap;
use App\Core\Request;
use App\Core\Router;

Bootstrap::init(true);

$router = new Router();
$registerRoutes = require dirname(__DIR__) . '/routes/web.php';
$registerRoutes($router);

$router->dispatch(new Request());
