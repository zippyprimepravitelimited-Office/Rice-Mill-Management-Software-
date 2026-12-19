<?php

declare(strict_types=1);

namespace App\Core;

final class AuditLogger
{
    public static function log(
        string $action,
        string $entityName,
        ?int $entityId,
        ?array $newValues = null,
        ?array $oldValues = null,
        ?int $tenantId = null,
        ?int $userId = null
    ): void {
        try {
            $tid = $tenantId ?? Auth::tenantId();
            if ($tid === null) {
                return;
            }
            $uid = $userId ?? Auth::id();
            $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
            Database::execute(
                'INSERT INTO audit_logs (tenant_id, user_id, action, entity_name, entity_id, old_values, new_values, ip_address, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    $tid,
                    $uid,
                    $action,
                    $entityName,
                    $entityId,
                    $oldValues !== null ? json_encode($oldValues, JSON_UNESCAPED_UNICODE) : null,
                    $newValues !== null ? json_encode($newValues, JSON_UNESCAPED_UNICODE) : null,
                    $ip,
                    date('Y-m-d H:i:s'),
                ]
            );
        } catch (\Throwable) {
            // Never crash an operational workflow because audit log failed
        }
    }
}
