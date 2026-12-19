<?php

declare(strict_types=1);

// Root fallback entry (handles hosts pointing document root to project folder instead of /public)
if (PHP_SAPI === 'cli-server') {
    $urlPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $publicFile = __DIR__ . '/public' . $urlPath;
    if ($urlPath !== '/' && is_file($publicFile)) {
        $ext = strtolower(pathinfo($publicFile, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'css' => 'text/css; charset=utf-8',
            'js' => 'application/javascript; charset=utf-8',
            'svg' => 'image/svg+xml',
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'json' => 'application/json',
            default => 'application/octet-stream',
        };
        header('Content-Type: ' . $mime);
        readfile($publicFile);
        return true;
    }
}

require __DIR__ . '/public/index.php';
