<?php

declare(strict_types=1);

namespace App\Core;

final class Auth
{
    private static ?array $cachedUser = null;
    private static ?array $cachedCompany = null;

    public static function check(): bool
    {
        return self::id() !== null && self::user() !== null;
    }

    public static function id(): ?int
    {
        $id = Session::get('user_id');
        return is_numeric($id) ? (int) $id : null;
    }

    public static function user(): ?array
    {
        $id = self::id();
        if ($id === null) {
            return null;
        }
        if (self::$cachedUser !== null && (int) self::$cachedUser['id'] === $id) {
            return self::$cachedUser;
        }

        $user = Database::queryOne('SELECT * FROM users WHERE id = ? AND is_active = 1 LIMIT 1', [$id]);
        if ($user === null) {
            self::logout();
            return null;
        }

        self::$cachedUser = $user;
        return $user;
    }

    public static function tenantId(): ?int
    {
        $user = self::user();
        if ($user === null) {
            return null;
        }
        return isset($user['tenant_id']) ? (int) $user['tenant_id'] : null;
    }

    public static function hasRegisteredMill(): bool
    {
        $user = self::user();
        if ($user === null) {
            return false;
        }
        return (int) ($user['has_registered_mill'] ?? 0) === 1;
    }

    public static function activeCompany(): ?array
    {
        $user = self::user();
        if ($user === null || !self::hasRegisteredMill()) {
            return null;
        }
        $tid = (int) $user['tenant_id'];
        if (self::$cachedCompany !== null && (int) self::$cachedCompany['id'] === $tid) {
            return self::$cachedCompany;
        }

        $company = Database::queryOne('SELECT * FROM companies WHERE id = ? LIMIT 1', [$tid]);
        self::$cachedCompany = $company;
        return $company;
    }

    public static function isMillConfirmed(): bool
    {
        $company = self::activeCompany();
        if ($company === null) {
            return false;
        }
        return (int) ($company['is_confirmed'] ?? 0) === 1;
    }

    public static function verifyPassword(string $plainPassword, string $storedHash): bool
    {
        if (str_starts_with($storedHash, '$2y$') || str_starts_with($storedHash, '$2a$') || str_starts_with($storedHash, '$argon2')) {
            return password_verify($plainPassword, $storedHash);
        }
        if (str_contains($storedHash, ':')) {
            [$salt, $hex] = explode(':', $storedHash, 2);
            $derived = hash_pbkdf2('sha512', $plainPassword, $salt, 100000, 64, false);
            return hash_equals($hex, $derived);
        }
        return false;
    }

    public static function login(array $user): void
    {
        Session::regenerate();
        Session::set('user_id', (int) $user['id']);
        Session::set('tenant_id', (int) $user['tenant_id']);
        self::$cachedUser = null;
        self::$cachedCompany = null;
    }

    public static function logout(): void
    {
        self::$cachedUser = null;
        self::$cachedCompany = null;
        Session::destroy();
    }

    public static function clearCache(): void
    {
        self::$cachedUser = null;
        self::$cachedCompany = null;
    }
}
