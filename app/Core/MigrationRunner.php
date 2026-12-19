<?php

declare(strict_types=1);

namespace App\Core;

use PDO;

final class MigrationRunner
{
    private static bool $migratedThisRequest = false;

    public static function ensureReady(): void
    {
        if (self::$migratedThisRequest) {
            return;
        }
        $pdo = Database::connection();

        if (Database::isSqlite()) {
            $check = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name='companies'")->fetch();
        } else {
            $check = $pdo->query("SHOW TABLES LIKE 'companies'")->fetch();
        }

        if (!$check) {
            self::migrate();
            Seeder::run();
        } else {
            self::ensureCriticalColumns($pdo);
            Seeder::ensureCoreAccounts();
        }

        self::$migratedThisRequest = true;
    }

    public static function migrate(): void
    {
        $pdo = Database::connection();
        $schemaFile = Database::isSqlite()
            ? dirname(__DIR__, 2) . '/database/migrations/sqlite_schema.sql'
            : dirname(__DIR__, 2) . '/database/migrations/mysql_schema.sql';

        $sql = file_get_contents($schemaFile);
        if ($sql === false) {
            throw new \RuntimeException('Migration schema file missing: ' . $schemaFile);
        }

        // Strip full-line SQL comments first so comment headers don't cause CREATE TABLE statements to be skipped
        $sqlClean = preg_replace('/^\s*--.*$/m', '', $sql) ?? $sql;
        $statements = array_filter(
            array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $sqlClean) ?: []),
            static fn(string $s): bool => $s !== ''
        );

        foreach ($statements as $stmt) {
            $pdo->exec($stmt);
        }

        self::ensureCriticalColumns($pdo);
    }

    private static function ensureCriticalColumns(PDO $pdo): void
    {
        if (Database::isSqlite()) {
            $addCol = static function (string $table, string $col, string $def) use ($pdo): void {
                $cols = $pdo->query("PRAGMA table_info({$table})")->fetchAll(PDO::FETCH_ASSOC);
                foreach ($cols as $c) {
                    if ($c['name'] === $col) {
                        return;
                    }
                }
                $pdo->exec("ALTER TABLE {$table} ADD COLUMN {$col} {$def}");
            };
            $addCol('companies', 'fssai_number', 'TEXT');
            $addCol('companies', 'license_number', 'TEXT');
            $addCol('companies', 'capacity_tph', 'REAL DEFAULT 4.0');
            $addCol('companies', 'is_confirmed', 'INTEGER DEFAULT 1');
            $addCol('users', 'has_registered_mill', 'INTEGER DEFAULT 1');
            $addCol('sales_dispatch_invoices', 'cgst_amount', 'REAL DEFAULT 0');
            $addCol('sales_dispatch_invoices', 'sgst_amount', 'REAL DEFAULT 0');
            $addCol('sales_dispatch_invoices', 'igst_amount', 'REAL DEFAULT 0');
        }
    }
}
