import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// 1. List weighbridge entries with filtering
router.get('/', (req, res) => {
  try {
    const { status, direction, search } = req.query;
    let sql = `
      SELECT w.*, u.full_name as operator_name
      FROM weighbridge_entries w
      LEFT JOIN users u ON w.operator_id = u.id
      WHERE w.tenant_id = ?
    `;
    const params = [req.tenantId];

    if (status && status !== 'ALL') {
      sql += ' AND w.status = ?';
      params.push(status);
    }

    if (direction && direction !== 'ALL') {
      sql += ' AND w.direction = ?';
      params.push(direction);
    }

    if (search) {
      sql += ' AND (w.ticket_no LIKE ? OR w.vehicle_no LIKE ? OR w.driver_name LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY w.id DESC';

    const tickets = queryAll(sql, params);

    const summary = queryOne(`
      SELECT 
        COUNT(*) as total_tickets,
        SUM(CASE WHEN status = 'PENDING_SECOND_WEIGHT' THEN 1 ELSE 0 END) as pending_second_weight,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_tickets,
        COALESCE(SUM(CASE WHEN direction = 'INWARD' AND status = 'COMPLETED' THEN (gross_weight_kg - tare_weight_kg) / 100.0 ELSE 0 END), 0) as total_inward_qtl,
        COALESCE(SUM(CASE WHEN direction = 'OUTWARD' AND status = 'COMPLETED' THEN (gross_weight_kg - tare_weight_kg) / 100.0 ELSE 0 END), 0) as total_outward_qtl
      FROM weighbridge_entries
      WHERE tenant_id = ?
    `, [req.tenantId]);

    res.json({
      tickets,
      summary: summary || {
        total_tickets: 0,
        pending_second_weight: 0,
        completed_tickets: 0,
        total_inward_qtl: 0,
        total_outward_qtl: 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch weighbridge entries: ' + err.message });
  }
});

// 2. Capture First Weight (Creates Weighbridge Ticket)
router.post('/first-weight', (req, res) => {
  try {
    const {
      direction = 'INWARD',
      operation_type = 'OWN_PURCHASE',
      vehicle_no,
      driver_name,
      driver_phone,
      first_weight_type = 'GROSS',
      weight_kg,
      remarks
    } = req.body;

    if (!vehicle_no) {
      return res.status(400).json({ error: 'Vehicle number is required' });
    }
    const weight = parseFloat(weight_kg);
    if (!weight || weight <= 0) {
      return res.status(400).json({ error: 'Valid weight in KG is required' });
    }

    // Generate unique ticket number: WB-YYYY-XXXX
    const year = new Date().getFullYear();
    const countRow = queryOne('SELECT COUNT(*) as c FROM weighbridge_entries WHERE tenant_id = ?', [req.tenantId]);
    const ticketNo = `WB-${year}-${String((countRow?.c || 0) + 1).padStart(4, '0')}`;

    let grossKg = 0.0;
    let tareKg = 0.0;
    if (first_weight_type === 'GROSS') {
      grossKg = weight;
    } else {
      tareKg = weight;
    }

    const now = new Date().toISOString();

    const result = execute(`
      INSERT INTO weighbridge_entries (
        tenant_id, ticket_no, direction, operation_type, vehicle_no,
        driver_name, driver_phone, gross_weight_kg, tare_weight_kg,
        first_weight_type, first_weight_time, operator_id, remarks, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_SECOND_WEIGHT')
    `, [
      req.tenantId, ticketNo, direction, operation_type, vehicle_no.toUpperCase(),
      driver_name || null, driver_phone || null, grossKg, tareKg,
      first_weight_type, now, req.user.id, remarks || null
    ]);

    const created = queryOne('SELECT * FROM weighbridge_entries WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ message: 'First weight recorded successfully', ticket: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record first weight: ' + err.message });
  }
});

// 3. Capture Second Weight (Completes Ticket & Computes Net)
router.put('/:id/second-weight', (req, res) => {
  try {
    const ticket = queryOne('SELECT * FROM weighbridge_entries WHERE id = ? AND tenant_id = ?', [req.params.id, req.tenantId]);
    if (!ticket) {
      return res.status(404).json({ error: 'Weighbridge ticket not found' });
    }

    if (ticket.status === 'COMPLETED') {
      return res.status(400).json({ error: 'Ticket is already marked COMPLETED' });
    }

    const secondWeight = parseFloat(req.body.weight_kg);
    if (!secondWeight || secondWeight <= 0) {
      return res.status(400).json({ error: 'Valid second weight in KG is required' });
    }

    let finalGross = ticket.gross_weight_kg;
    let finalTare = ticket.tare_weight_kg;

    if (ticket.first_weight_type === 'GROSS') {
      finalTare = secondWeight;
      if (finalTare >= finalGross) {
        return res.status(400).json({ error: 'Tare weight (empty vehicle) must be less than gross weight' });
      }
    } else {
      finalGross = secondWeight;
      if (finalGross <= finalTare) {
        return res.status(400).json({ error: 'Gross weight (loaded vehicle) must be greater than tare weight' });
      }
    }

    const now = new Date().toISOString();

    execute(`
      UPDATE weighbridge_entries
      SET gross_weight_kg = ?,
          tare_weight_kg = ?,
          second_weight_time = ?,
          status = 'COMPLETED',
          remarks = COALESCE(?, remarks)
      WHERE id = ? AND tenant_id = ?
    `, [finalGross, finalTare, now, req.body.remarks || null, ticket.id, req.tenantId]);

    const completed = queryOne('SELECT * FROM weighbridge_entries WHERE id = ?', [ticket.id]);
    const netKg = completed.gross_weight_kg - completed.tare_weight_kg;
    const netQtl = netKg / 100.0;

    res.json({
      message: 'Second weight captured and weighment completed',
      ticket: {
        ...completed,
        net_weight_kg: netKg,
        net_weight_qtl: netQtl
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record second weight: ' + err.message });
  }
});

// 4. Get single ticket for print/view
router.get('/:id', (req, res) => {
  try {
    const ticket = queryOne(`
      SELECT w.*, u.full_name as operator_name, c.name as company_name, c.address as company_address, c.phone as company_phone, c.gstin as company_gstin
      FROM weighbridge_entries w
      LEFT JOIN users u ON w.operator_id = u.id
      LEFT JOIN companies c ON w.tenant_id = c.id
      WHERE w.id = ? AND w.tenant_id = ?
    `, [req.params.id, req.tenantId]);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const netKg = ticket.gross_weight_kg - ticket.tare_weight_kg;
    const netQtl = netKg / 100.0;

    res.json({
      ticket: {
        ...ticket,
        net_weight_kg: netKg,
        net_weight_qtl: netQtl
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch ticket: ' + err.message });
  }
});

export default router;
