import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// 1. List all customers for tenant
router.get('/', (req, res) => {
  try {
    const { search, customer_type } = req.query;
    let sql = `
      SELECT c.*,
        (SELECT COUNT(*) FROM sales_orders s WHERE s.customer_id = c.id AND s.tenant_id = c.tenant_id) as total_orders_count,
        (SELECT COUNT(*) FROM custom_milling_jobs j WHERE j.customer_id = c.id AND j.tenant_id = c.tenant_id) as custom_jobs_count
      FROM customers c
      WHERE c.tenant_id = ? AND c.is_active = 1
    `;
    const params = [req.tenantId];

    if (customer_type && customer_type !== 'ALL') {
      sql += ' AND c.customer_type = ?';
      params.push(customer_type);
    }

    if (search) {
      sql += ' AND (c.name LIKE ? OR c.business_name LIKE ? OR c.phone LIKE ? OR c.gstin LIKE ? OR c.code LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s, s);
    }

    sql += ' ORDER BY c.name ASC';

    const customers = queryAll(sql, params);

    const summary = queryOne(`
      SELECT 
        COUNT(*) as total_count,
        SUM(CASE WHEN customer_type = 'WHOLESALE_BUYER' THEN 1 ELSE 0 END) as total_wholesale,
        SUM(CASE WHEN customer_type = 'RETAILER' THEN 1 ELSE 0 END) as total_retailers,
        SUM(CASE WHEN customer_type = 'CUSTOM_MILLING_PARTY' THEN 1 ELSE 0 END) as total_custom_parties,
        SUM(CASE WHEN customer_type = 'EXPORTER' THEN 1 ELSE 0 END) as total_exporters,
        COALESCE(SUM(current_balance), 0) as total_receivable_balance
      FROM customers
      WHERE tenant_id = ? AND is_active = 1
    `, [req.tenantId]);

    res.json({
      customers,
      summary: summary || {
        total_count: 0,
        total_wholesale: 0,
        total_retailers: 0,
        total_custom_parties: 0,
        total_exporters: 0,
        total_receivable_balance: 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch customers: ' + err.message });
  }
});

// 2. Create new customer
router.post('/', (req, res) => {
  try {
    const {
      name,
      business_name,
      customer_type = 'WHOLESALE_BUYER',
      code,
      phone,
      email,
      address,
      state,
      gstin,
      supports_custom_milling = false,
      opening_balance = 0.0
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Customer Name and Phone number are required' });
    }

    let finalCode = code;
    if (!finalCode) {
      const countRow = queryOne('SELECT COUNT(*) as c FROM customers WHERE tenant_id = ?', [req.tenantId]);
      finalCode = `CUST-${String((countRow?.c || 0) + 1).padStart(3, '0')}`;
    }

    const initialBalance = parseFloat(opening_balance) || 0.0;
    const isCustomMillingSupported = (supports_custom_milling || customer_type === 'CUSTOM_MILLING_PARTY') ? 1 : 0;

    const result = execute(`
      INSERT INTO customers (
        tenant_id, code, name, business_name, customer_type, phone, email,
        address, state, gstin, supports_custom_milling, opening_balance, current_balance
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.tenantId, finalCode, name, business_name || null, customer_type, phone, email || null,
      address || null, state || null, gstin || null, isCustomMillingSupported, initialBalance, initialBalance
    ]);

    const created = queryOne('SELECT * FROM customers WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ message: 'Customer registered successfully', customer: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create customer: ' + err.message });
  }
});

// 3. Get single customer by ID
router.get('/:id', (req, res) => {
  try {
    const customer = queryOne('SELECT * FROM customers WHERE id = ? AND tenant_id = ?', [req.params.id, req.tenantId]);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const sales = queryAll(`
      SELECT * FROM sales_orders WHERE customer_id = ? AND tenant_id = ? ORDER BY order_date DESC LIMIT 25
    `, [customer.id, req.tenantId]);

    const customJobs = queryAll(`
      SELECT * FROM custom_milling_jobs WHERE customer_id = ? AND tenant_id = ? ORDER BY job_date DESC LIMIT 25
    `, [customer.id, req.tenantId]);

    res.json({ customer, sales, customJobs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch customer: ' + err.message });
  }
});

// 4. Update customer
router.put('/:id', (req, res) => {
  try {
    const {
      name,
      business_name,
      customer_type,
      phone,
      email,
      address,
      state,
      gstin,
      supports_custom_milling
    } = req.body;

    const isCustomMilling = supports_custom_milling !== undefined
      ? (supports_custom_milling ? 1 : 0)
      : null;

    execute(`
      UPDATE customers
      SET name = COALESCE(?, name),
          business_name = COALESCE(?, business_name),
          customer_type = COALESCE(?, customer_type),
          phone = COALESCE(?, phone),
          email = COALESCE(?, email),
          address = COALESCE(?, address),
          state = COALESCE(?, state),
          gstin = COALESCE(?, gstin),
          supports_custom_milling = COALESCE(?, supports_custom_milling)
      WHERE id = ? AND tenant_id = ?
    `, [name, business_name, customer_type, phone, email, address, state, gstin, isCustomMilling, req.params.id, req.tenantId]);

    const updated = queryOne('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Customer updated successfully', customer: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update customer: ' + err.message });
  }
});

export default router;
