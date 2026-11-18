import { Router } from 'express';
import { queryOne, execute } from '../database/adapter.js';
import { verifyPassword, signToken } from '../utils/crypto.js';
import { authenticate } from '../middleware/auth.js';
import { logAuditEvent } from '../middleware/tenant.js';

const router = Router();

/**
 * POST /api/auth/login
 * Body: { username, password }
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username/Email and Password are required.' });
  }

  // Look up user by username or email
  const user = queryOne(
    `SELECT u.id, u.tenant_id, u.full_name, u.username, u.email, u.password_hash, u.role, u.is_active,
            c.name as company_name, c.code as company_code, c.business_type, c.logo_url, c.is_active as company_active
     FROM users u
     JOIN companies c ON c.id = u.tenant_id
     WHERE (LOWER(u.username) = LOWER(?) OR LOWER(u.email) = LOWER(?))`,
    [username.trim(), username.trim()]
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  if (!user.is_active || !user.company_active) {
    return res.status(403).json({ error: 'Account or company tenant has been deactivated.' });
  }

  const isValid = verifyPassword(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  // Update last login
  execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

  // Create JWT token
  const token = signToken({
    userId: user.id,
    tenantId: user.tenant_id,
    role: user.role
  });

  logAuditEvent(user.tenant_id, user.id, 'USER_LOGIN', 'users', user.id, { username: user.username }, null, req.ip);

  return res.json({
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      tenantId: user.tenant_id,
      fullName: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role
    },
    company: {
      id: user.tenant_id,
      name: user.company_name,
      code: user.company_code,
      businessType: user.business_type,
      logoUrl: user.logo_url
    }
  });
});

/**
 * GET /api/auth/me
 * Protected
 */
router.get('/me', authenticate, (req, res) => {
  const company = queryOne(
    `SELECT id, name, code, business_type, owner_name, phone, email, address, state, district, gstin, logo_url, settings_json
     FROM companies WHERE id = ?`,
    [req.tenantId]
  );

  return res.json({
    user: req.user,
    company: company ? {
      ...company,
      settings: company.settings_json ? JSON.parse(company.settings_json) : {}
    } : null
  });
});

/**
 * POST /api/auth/logout
 * Protected
 */
router.post('/logout', authenticate, (req, res) => {
  logAuditEvent(req.tenantId, req.user.id, 'USER_LOGOUT', 'users', req.user.id, null, null, req.ip);
  return res.json({ message: 'Logged out successfully' });
});

export default router;
