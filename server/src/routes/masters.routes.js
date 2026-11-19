import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// Get all paddy varieties for tenant
router.get('/varieties', (req, res) => {
  try {
    const varieties = queryAll(
      'SELECT * FROM paddy_varieties WHERE tenant_id = ? AND is_active = 1 ORDER BY name ASC',
      [req.tenantId]
    );
    res.json({ varieties });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch varieties: ' + err.message });
  }
});

// Create new variety
router.post('/varieties', (req, res) => {
  try {
    const { name, code, category = 'BOTH', standard_moisture_pct = 14.0, expected_head_rice_yield_pct = 66.0 } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Variety name is required' });
    }

    const result = execute(`
      INSERT INTO paddy_varieties (tenant_id, name, code, category, standard_moisture_pct, expected_head_rice_yield_pct)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [req.tenantId, name, code || null, category, standard_moisture_pct, expected_head_rice_yield_pct]);

    const created = queryOne('SELECT * FROM paddy_varieties WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ message: 'Variety created successfully', variety: created });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'A variety with this name already exists' });
    }
    res.status(500).json({ error: 'Failed to create variety: ' + err.message });
  }
});

// Get all godowns for tenant
router.get('/godowns', (req, res) => {
  try {
    const godowns = queryAll(`
      SELECT g.*,
        COALESCE(SUM(l.available_quantity_qtl), 0) as current_stock_qtl,
        COUNT(DISTINCT l.id) as active_lots_count
      FROM godowns g
      LEFT JOIN inventory_lots l ON g.id = l.godown_id AND l.lot_status = 'ACTIVE' AND l.tenant_id = g.tenant_id
      WHERE g.tenant_id = ? AND g.is_active = 1
      GROUP BY g.id
      ORDER BY g.name ASC
    `, [req.tenantId]);
    res.json({ godowns });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch godowns: ' + err.message });
  }
});

// Create new godown
router.post('/godowns', (req, res) => {
  try {
    const { name, code, storage_type = 'GENERAL', capacity_quintals = 0, location, in_charge_person } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Godown name is required' });
    }

    const result = execute(`
      INSERT INTO godowns (tenant_id, name, code, storage_type, capacity_quintals, location, in_charge_person)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [req.tenantId, name, code || null, storage_type, capacity_quintals, location || null, in_charge_person || null]);

    const created = queryOne('SELECT * FROM godowns WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ message: 'Godown created successfully', godown: created });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'A godown with this name already exists' });
    }
    res.status(500).json({ error: 'Failed to create godown: ' + err.message });
  }
});

export default router;
