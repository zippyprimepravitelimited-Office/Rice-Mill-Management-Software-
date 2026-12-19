<?php

declare(strict_types=1);

namespace App\Core;

final class Request
{
    private array $jsonBody;

    public function __construct()
    {
        $raw = file_get_contents('php://input');
        if (is_string($raw) && $raw !== '' && str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
            $decoded = json_decode($raw, true);
            $this->jsonBody = is_array($decoded) ? $decoded : [];
        } else {
            $this->jsonBody = [];
        }
    }

    public function method(): string
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        if ($method === 'POST' && isset($_POST['_method'])) {
            return strtoupper((string) $_POST['_method']);
        }
        return $method;
    }

    public function path(): string
    {
        $uri = $_SERVER['REQUEST_URI'] ?? '/';
        $path = parse_url($uri, PHP_URL_PATH) ?: '/';

        $scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
        if ($scriptDir !== '/' && $scriptDir !== '.' && str_starts_with($path, $scriptDir)) {
            $path = substr($path, strlen($scriptDir));
        }
        $path = '/' . trim($path, '/');
        return $path === '' ? '/' : $path;
    }

    public function isAjax(): bool
    {
        if (str_starts_with($this->path(), '/api/')) {
            return true;
        }
        $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
        $xhr = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
        return str_contains($accept, 'application/json') || strtolower($xhr) === 'xmlhttprequest';
    }

    public function query(string $key, mixed $default = null): mixed
    {
        return $_GET[$key] ?? $default;
    }

    public function all(): array
    {
        if ($this->jsonBody !== []) {
            return $this->jsonBody;
        }
        return $_POST;
    }

    public function input(string $key, mixed $default = null): mixed
    {
        $data = $this->all();
        return $data[$key] ?? $_GET[$key] ?? $default;
    }

    public function string(string $key, string $default = ''): string
    {
        $val = $this->input($key, $default);
        return is_scalar($val) ? trim((string) $val) : $default;
    }

    public function int(string $key, int $default = 0): int
    {
        $val = $this->input($key);
        return is_numeric($val) ? (int) $val : $default;
    }

    public function float(string $key, float $default = 0.0): float
    {
        $val = $this->input($key);
        return is_numeric($val) ? (float) $val : $default;
    }

    public function bool(string $key, bool $default = false): bool
    {
        $val = $this->input($key);
        if ($val === null) {
            return $default;
        }
        return in_array($val, [true, 1, '1', 'true', 'on', 'yes'], true);
    }

    public function csrfToken(): ?string
    {
        $header = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? null;
        if (is_string($header) && $header !== '') {
            return $header;
        }
        $post = $this->input('_csrf_token');
        return is_string($post) && $post !== '' ? $post : null;
    }

    public function ip(): string
    {
        return (string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
    }
}
