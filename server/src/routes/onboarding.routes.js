import { Router } from 'express';
import { execute, queryOne } from '../database/adapter.js';
import { hashPassword, signToken } from '../utils/crypto.js';
import { logAuditEvent } from '../middleware/tenant.js';

const router = Router();

/**
 * POST /api/companies/onboard
 * Self-service registration for new Rice Mill enterprises
 */
router.post('/onboard', (req, res) => {
  const {
    companyName,
    companyCode,
    ownerName,
    phone,
    email,
    password,
    address,
    state,
    district,
    gstin,
    fssaiNumber,
    licenseNumber,
    businessType = 'OWN_AND_CUSTOM',
    initialGodowns = ['Main Godown 1 (Paddy)', 'Rice Godown 2 (Finished Goods)', 'By-Products Yard']
  } = req.body;

  // Validation
  if (!companyName || !companyName.trim()) {
    return res.status(400).json({ error: 'Company Name is required.' });
  }
  if (!ownerName || !ownerName.trim()) {
    return res.status(400).json({ error: 'Owner Name is required.' });
  }
  if (!phone || !phone.trim()) {
    return res.status(400).json({ error: 'Contact Phone Number is required.' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Business Email is required.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  // Derive unique tenant code if not provided
  let code = companyCode ? companyCode.trim().toUpperCase() : '';
  if (!code) {
    const cleanPrefix = companyName.replace(/[^A-Za-z0-9]/g, '').substring(0, 6).toUpperCase();
    code = `${cleanPrefix}${Math.floor(100 + Math.random() * 900)}`;
  }

  // Check if code or email already in use
  const existingCode = queryOne('SELECT id FROM companies WHERE code = ?', [code]);
  if (existingCode) {
    return res.status(400).json({ error: `Company code "${code}" is already registered. Please choose another.` });
  }

  const existingEmail = queryOne('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [email.trim()]);
  if (existingEmail) {
    return res.status(400).json({ error: `Email "${email}" is already registered. Please login instead.` });
  }

  try {
    // 1. Insert Company Tenant
    execute(`
      INSERT INTO companies (
        code, name, business_type, owner_name, phone, email, address, state, district, gstin, settings_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      code,
      companyName.trim(),
      businessType,
      ownerName.trim(),
      phone.trim(),
      email.trim(),
      address?.trim() || 'Factory Premises',
      state?.trim() || 'Telangana',
      district?.trim() || 'General',
      gstin?.trim() || null,
      JSON.stringify({
        fssai_number: fssaiNumber?.trim() || null,
        license_number: licenseNumber?.trim() || null,
        base_moisture_pct: 14.0,
        moisture_deduction_factor: 1.0,
        default_bag_weight_kg: 50.0,
        custom_milling_rate_per_qtl: 120.0,
        currency: 'INR'
      })
    ]);

    const company = queryOne('SELECT id, code, name, business_type FROM companies WHERE code = ?', [code]);
    const tenantId = company.id;

    // 2. Insert Owner User
    const passwordHash = hashPassword(password);
    execute(`
      INSERT INTO users (tenant_id, full_name, username, email, password_hash, role, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      tenantId,
      ownerName.trim(),
      email.trim(),
      email.trim(),
      passwordHash,
      'OWNER',
      phone.trim()
    ]);

    const user = queryOne('SELECT id, full_name, username, email, role FROM users WHERE tenant_id = ? AND email = ?', [tenantId, email.trim()]);

    // 3. Create Initial Godowns
    if (Array.isArray(initialGodowns)) {
      initialGodowns.forEach((gName, idx) => {
        if (gName && gName.trim()) {
          execute(`
            INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location)
            VALUES (?, ?, ?, ?, ?, ?)
          `, [
            tenantId,
            gName.trim(),
            `GDN-0${idx + 1}`,
            idx === 0 ? 'PADDY' : idx === 1 ? 'RICE' : 'BY_PRODUCTS',
            15000,
            'Main Mill Premises'
          ]);
        }
      });
    }

    // 4. Seed Standard Paddy Varieties for this Tenant
    const standardVarieties = [
      { name: 'BPT 5204 (Samba Mahsuri)', code: 'BPT-5204', category: 'RAW', moisture: 14.0, yield: 67.0 },
      { name: 'RNR 15048 (Telangana Sona)', code: 'RNR-15048', category: 'RAW', moisture: 14.0, yield: 68.0 },
      { name: '1010 Raw Variety', code: '1010-RAW', category: 'RAW', moisture: 14.0, yield: 66.5 },
      { name: 'IR-64 (Parboiled Grade)', code: 'IR-64', category: 'BOILED', moisture: 14.5, yield: 69.5 }
    ];

    standardVarieties.forEach(v => {
      execute(`
        INSERT INTO paddy_varieties (tenant_id, name, code, category, standard_moisture_pct, expected_head_rice_yield_pct)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [tenantId, v.name, v.code, v.category, v.moisture, v.yield]);
    });

    logAuditEvent(tenantId, user.id, 'TENANT_ONBOARDED', 'companies', tenantId, { companyName: company.name, code }, null, req.ip);

    // Issue Token
    const token = signToken({
      userId: user.id,
      tenantId: tenantId,
      role: user.role
    });

    return res.status(201).json({
      message: 'Company successfully onboarded and configured!',
      token,
      company: {
        id: company.id,
        name: company.name,
        code: company.code,
        businessType: company.business_type
      },
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Onboarding failed:', err);
    return res.status(500).json({ error: 'Failed to onboard company: ' + err.message });
  }
});

export default router;
