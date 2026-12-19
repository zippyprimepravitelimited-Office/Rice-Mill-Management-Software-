<?php

declare(strict_types=1);

use App\Core\Env;

$rootDir = dirname(__DIR__);
$sqliteRel = Env::get('DB_SQLITE_PATH', 'storage/database/ricemill.sqlite') ?? 'storage/database/ricemill.sqlite';
$sqlitePath = str_starts_with($sqliteRel, '/') || preg_match('/^[A-Za-z]:[\\\\\\/]/', $sqliteRel)
    ? $sqliteRel
    : $rootDir . DIRECTORY_SEPARATOR . str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $sqliteRel);

return [
    'driver' => strtolower((string) Env::get('DB_CONNECTION', 'sqlite')),
    'sqlite_path' => $sqlitePath,
    'host' => (string) Env::get('DB_HOST', '127.0.0.1'),
    'port' => (int) Env::get('DB_PORT', '3306'),
    'database' => (string) Env::get('DB_DATABASE', 'ricemill_erp'),
    'username' => (string) Env::get('DB_USERNAME', 'root'),
    'password' => (string) Env::get('DB_PASSWORD', ''),
    'charset' => (string) Env::get('DB_CHARSET', 'utf8mb4'),
];
