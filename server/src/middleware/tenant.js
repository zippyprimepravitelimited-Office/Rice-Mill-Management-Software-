import { execute } from '../database/adapter.js';

export function enforceTenantIsolation(req, res, next) {
  if (!req.tenantId) {
    return res.status(403).json({ error: 'Tenant context is missing or unverified.' });
  }
  next();
}

export function logAuditEvent(tenantId, userId, action, entityName, entityId, newValues = null, oldValues = null, ip = null) {
  try {
    execute(
      `INSERT INTO audit_logs (tenant_id, user_id, action, entity_name, entity_id, new_values, old_values, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        tenantId,
        userId || null,
        action,
        entityName,
        entityId || null,
        newValues ? JSON.stringify(newValues) : null,
        oldValues ? JSON.stringify(oldValues) : null,
        ip || null
      ]
    );
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}
