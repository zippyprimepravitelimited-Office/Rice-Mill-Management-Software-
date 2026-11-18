import { verifyToken } from '../utils/crypto.js';
import { queryOne } from '../database/adapter.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. No Bearer token provided.' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  if (!payload || !payload.userId || !payload.tenantId) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }

  // Verify that the user and tenant still exist and are active
  const user = queryOne(
    `SELECT u.id, u.tenant_id, u.full_name, u.username, u.email, u.role, u.is_active,
            c.name as company_name, c.code as company_code, c.is_active as company_active
     FROM users u
     JOIN companies c ON c.id = u.tenant_id
     WHERE u.id = ? AND u.tenant_id = ?`,
    [payload.userId, payload.tenantId]
  );

  if (!user) {
    return res.status(401).json({ error: 'User or tenant does not exist.' });
  }

  if (!user.is_active || !user.company_active) {
    return res.status(403).json({ error: 'Account or company tenant has been deactivated.' });
  }

  req.user = {
    id: user.id,
    tenantId: user.tenant_id,
    fullName: user.full_name,
    username: user.username,
    email: user.email,
    role: user.role,
    companyName: user.company_name,
    companyCode: user.company_code
  };
  req.tenantId = user.tenant_id;

  next();
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Current role: ${req.user?.role}`
      });
    }
    next();
  };
}
