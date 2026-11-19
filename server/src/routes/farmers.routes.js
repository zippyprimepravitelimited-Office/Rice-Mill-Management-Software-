import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// 1. List all farmers and suppliers for tenant with search & filtering
router.get('/', (req, res) => {
  try {
    const { search, party_type } = req.query;
    let sql = `
      SELECT f.*,
        (SELECT COUNT(*) FROM paddy_purchases p WHERE p.supplier_id = f.id AND p.tenant_id = f.tenant_id) as total_purchases_count,
        (SELECT COALESCE(SUM(p.billable_weight_qtl), 0) FROM paddy_purchases p WHERE p.supplier_id = f.id AND p.tenant_id = f.tenant_id) as total_paddy_supplied_qtl
      FROM farmers_suppliers f
      WHERE f.tenant_id = ? AND f.is_active = 1
    `;
    const params = [req.tenantId];

    if (party_type && party_type !== 'ALL') {
      sql += ' AND f.party_type = ?';
      params.push(party_type);
    }

    if (search) {
      sql += ' AND (f.name LIKE ? OR f.phone LIKE ? OR f.village LIKE ? OR f.code LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    sql += ' ORDER BY f.name ASC';

    const farmers = queryAll(sql, params);

    // Summary calculations
    const summary = queryOne(`
      SELECT 
        COUNT(*) as total_count,
        SUM(CASE WHEN party_type = 'FARMER' THEN 1 ELSE 0 END) as total_farmers,
        SUM(CASE WHEN party_type = 'COMMISSION_AGENT' THEN 1 ELSE 0 END) as total_agents,
        SUM(CASE WHEN party_type = 'TRADER' THEN 1 ELSE 0 END) as total_traders,
        COALESCE(SUM(current_balance), 0) as total_payable_balance
      FROM farmers_suppliers
      WHERE tenant_id = ? AND is_active = 1
    `, [req.tenantId]);

    res.json({
      farmers,
      summary: summary || {
        total_count: 0,
        total_farmers: 0,
        total_agents: 0,
        total_traders: 0,
        total_payable_balance: 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch farmers: ' + err.message });
  }
});

// 2. Create a new farmer or supplier
router.post('/', (req, res) => {
  try {
    const {
      name,
      party_type = 'FARMER',
      code,
      village,
      mandal,
      district,
      phone,
      bank_name,
      bank_account_no,
      ifsc_code,
      pan_or_aadhar,
      opening_balance = 0.0
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and Phone number are required' });
    }

    // Auto-generate code if empty
    let finalCode = code;
    if (!finalCode) {
      const countRow = queryOne('SELECT COUNT(*) as c FROM farmers_suppliers WHERE tenant_id = ?', [req.tenantId]);
      const prefix = party_type === 'FARMER' ? 'FRM' : party_type === 'COMMISSION_AGENT' ? 'AGT' : 'TRD';
      finalCode = `${prefix}-${String((countRow?.c || 0) + 1).padStart(3, '0')}`;
    }

    const initialBalance = parseFloat(opening_balance) || 0.0;

    const result = execute(`
      INSERT INTO farmers_suppliers (
        tenant_id, code, name, party_type, village, mandal, district, phone,
        bank_name, bank_account_no, ifsc_code, pan_or_aadhar,
        opening_balance, current_balance
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.tenantId, finalCode, name, party_type, village || null, mandal || null, district || null, phone,
      bank_name || null, bank_account_no || null, ifsc_code || null, pan_or_aadhar || null,
      initialBalance, initialBalance
    ]);

    const created = queryOne('SELECT * FROM farmers_suppliers WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ message: 'Supplier profile created successfully', farmer: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create supplier: ' + err.message });
  }
});

// 3. Get single farmer with procurement history
router.get('/:id', (req, res) => {
  try {
    const farmer = queryOne('SELECT * FROM farmers_suppliers WHERE id = ? AND tenant_id = ?', [req.params.id, req.tenantId]);
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer/Supplier not found' });
    }

    const purchases = queryAll(`
      SELECT p.*, v.name as variety_name, g.name as godown_name
      FROM paddy_purchases p
      LEFT JOIN paddy_varieties v ON p.paddy_variety_id = v.id
      LEFT JOIN godowns g ON p.godown_id = g.id
      WHERE p.supplier_id = ? AND p.tenant_id = ?
      ORDER BY p.purchase_date DESC
      LIMIT 50
    `, [farmer.id, req.tenantId]);

    res.json({ farmer, purchases });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch details: ' + err.message });
  }
});

// 4. Update farmer details
router.put('/:id', (req, res) => {
  try {
    const {
      name,
      party_type,
      village,
      mandal,
      district,
      phone,
      bank_name,
      bank_account_no,
      ifsc_code,
      pan_or_aadhar
    } = req.body;

    execute(`
      UPDATE farmers_suppliers
      SET name = COALESCE(?, name),
          party_type = COALESCE(?, party_type),
          village = COALESCE(?, village),
          mandal = COALESCE(?, mandal),
          district = COALESCE(?, district),
          phone = COALESCE(?, phone),
          bank_name = COALESCE(?, bank_name),
          bank_account_no = COALESCE(?, bank_account_no),
          ifsc_code = COALESCE(?, ifsc_code),
          pan_or_aadhar = COALESCE(?, pan_or_aadhar)
      WHERE id = ? AND tenant_id = ?
    `, [name, party_type, village, mandal, district, phone, bank_name, bank_account_no, ifsc_code, pan_or_aadhar, req.params.id, req.tenantId]);

    const updated = queryOne('SELECT * FROM farmers_suppliers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Updated successfully', farmer: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update farmer: ' + err.message });
  }
});

export default router;
