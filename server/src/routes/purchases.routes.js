import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// 1. List paddy purchases with supplier, variety, and godown details
router.get('/', (req, res) => {
  try {
    const { supplier_id, payment_status, search } = req.query;
    let sql = `
      SELECT p.*,
        s.name as supplier_name, s.phone as supplier_phone, s.village as supplier_village, s.party_type,
        v.name as variety_name, v.category as variety_category,
        g.name as godown_name,
        u.full_name as creator_name
      FROM paddy_purchases p
      LEFT JOIN farmers_suppliers s ON p.supplier_id = s.id
      LEFT JOIN paddy_varieties v ON p.paddy_variety_id = v.id
      LEFT JOIN godowns g ON p.godown_id = g.id
      LEFT JOIN users u ON p.created_by = u.id
      WHERE p.tenant_id = ?
    `;
    const params = [req.tenantId];

    if (supplier_id) {
      sql += ' AND p.supplier_id = ?';
      params.push(supplier_id);
    }

    if (payment_status && payment_status !== 'ALL') {
      sql += ' AND p.payment_status = ?';
      params.push(payment_status);
    }

    if (search) {
      sql += ' AND (p.purchase_no LIKE ? OR p.vehicle_no LIKE ? OR s.name LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY p.id DESC';

    const purchases = queryAll(sql, params);

    const summary = queryOne(`
      SELECT 
        COUNT(*) as total_purchases,
        COALESCE(SUM(billable_weight_qtl), 0) as total_procured_qtl,
        COALESCE(SUM(total_bags), 0) as total_procured_bags,
        COALESCE(SUM(net_payable_amount), 0) as total_purchase_value,
        COALESCE(SUM(advance_paid), 0) as total_advance_paid,
        COALESCE(SUM(balance_amount), 0) as total_balance_payable
      FROM paddy_purchases
      WHERE tenant_id = ?
    `, [req.tenantId]);

    res.json({
      purchases,
      summary: summary || {
        total_purchases: 0,
        total_procured_qtl: 0,
        total_procured_bags: 0,
        total_purchase_value: 0,
        total_advance_paid: 0,
        total_balance_payable: 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch purchases: ' + err.message });
  }
});

// 2. Create Paddy Purchase with Inventory Lot and Supplier Ledger Integration
router.post('/', (req, res) => {
  try {
    const {
      supplier_id,
      paddy_variety_id,
      godown_id,
      weighbridge_ticket_id,
      vehicle_no,
      bag_type = 'GUNNY_BAG',
      total_bags = 0,
      gross_weight_qtl,
      tare_weight_qtl,
      net_weight_qtl,
      moisture_pct = 14.0,
      moisture_deduction_qtl = 0.0,
      foreign_matter_deduction_qtl = 0.0,
      rate_per_qtl,
      transport_charges = 0.0,
      hamali_charges = 0.0,
      other_deductions = 0.0,
      advance_paid = 0.0,
      remarks,
      purchase_date
    } = req.body;

    if (!supplier_id || !paddy_variety_id || !godown_id || !rate_per_qtl || !net_weight_qtl) {
      return res.status(400).json({ error: 'Supplier, Variety, Godown, Net Weight, and Rate per QTL are required' });
    }

    const netWeight = parseFloat(net_weight_qtl);
    const rate = parseFloat(rate_per_qtl);
    const moistCut = parseFloat(moisture_deduction_qtl) || 0.0;
    const foreignCut = parseFloat(foreign_matter_deduction_qtl) || 0.0;

    const billableWeight = Math.max(0, netWeight - moistCut - foreignCut);
    const grossAmount = billableWeight * rate;

    const transport = parseFloat(transport_charges) || 0.0;
    const hamali = parseFloat(hamali_charges) || 0.0;
    const other = parseFloat(other_deductions) || 0.0;

    // Deduct standard expense cuts from gross amount payable to farmer
    const netPayable = Math.max(0, grossAmount - transport - hamali - other);
    const advance = parseFloat(advance_paid) || 0.0;
    const balance = Math.max(0, netPayable - advance);

    let paymentStatus = 'UNPAID';
    if (balance <= 0) {
      paymentStatus = 'PAID';
    } else if (advance > 0) {
      paymentStatus = 'PARTIALLY_PAID';
    }

    const year = new Date().getFullYear();
    const countRow = queryOne('SELECT COUNT(*) as c FROM paddy_purchases WHERE tenant_id = ?', [req.tenantId]);
    const purchaseNo = `PUR-${year}-${String((countRow?.c || 0) + 1).padStart(4, '0')}`;
    const pDate = purchase_date || new Date().toISOString().split('T')[0];

    // 1. Insert Purchase Record
    const result = execute(`
      INSERT INTO paddy_purchases (
        tenant_id, purchase_no, purchase_date, supplier_id, paddy_variety_id, godown_id,
        weighbridge_ticket_id, vehicle_no, bag_type, total_bags, gross_weight_qtl, tare_weight_qtl,
        net_weight_qtl, moisture_pct, moisture_deduction_qtl, foreign_matter_deduction_qtl,
        billable_weight_qtl, rate_per_qtl, gross_amount, transport_charges, hamali_charges,
        other_deductions, net_payable_amount, advance_paid, balance_amount, payment_status,
        approval_status, inventory_lot_created, created_by, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 1, ?, ?)
    `, [
      req.tenantId, purchaseNo, pDate, supplier_id, paddy_variety_id, godown_id,
      weighbridge_ticket_id || null, (vehicle_no || 'NA').toUpperCase(), bag_type, parseInt(total_bags) || 0,
      parseFloat(gross_weight_qtl) || netWeight, parseFloat(tare_weight_qtl) || 0.0,
      netWeight, parseFloat(moisture_pct) || 14.0, moistCut, foreignCut,
      billableWeight, rate, grossAmount, transport, hamali,
      other, netPayable, advance, balance, paymentStatus,
      req.user.id, remarks || null
    ]);

    const purchaseId = result.lastInsertRowid;

    // 2. Automatically generate an Inward Inventory Lot under OWN category
    const lotCount = queryOne('SELECT COUNT(*) as c FROM inventory_lots WHERE tenant_id = ?', [req.tenantId]);
    const lotNumber = `LOT-OWN-PDY-${year}-${String((lotCount?.c || 0) + 1).padStart(4, '0')}`;

    const lotResult = execute(`
      INSERT INTO inventory_lots (
        tenant_id, lot_number, ownership_type, customer_id, item_category,
        item_variety_id, godown_id, initial_quantity_qtl, available_quantity_qtl,
        bag_count, source_type, source_ref_id, lot_status
      ) VALUES (?, ?, 'OWN', NULL, 'PADDY', ?, ?, ?, ?, ?, 'PURCHASE', ?, 'ACTIVE')
    `, [
      req.tenantId, lotNumber, paddy_variety_id, godown_id,
      billableWeight, billableWeight, parseInt(total_bags) || 0, purchaseId
    ]);

    const lotId = lotResult.lastInsertRowid;

    // 3. Record Stock Inward Transaction
    execute(`
      INSERT INTO stock_transactions (
        tenant_id, lot_id, godown_id, transaction_type, quantity_qtl, bags,
        reference_module, reference_id, operator_id, notes
      ) VALUES (?, ?, ?, 'INWARD', ?, ?, 'PURCHASE', ?, ?, ?)
    `, [
      req.tenantId, lotId, godown_id, billableWeight, parseInt(total_bags) || 0,
      purchaseId, req.user.id, `Inward purchase ${purchaseNo}`
    ]);

    // 4. Update Farmer's Current Balance in Ledger
    execute(`
      UPDATE farmers_suppliers
      SET current_balance = current_balance + ?
      WHERE id = ? AND tenant_id = ?
    `, [balance, supplier_id, req.tenantId]);

    // 5. Audit Log
    execute(`
      INSERT INTO audit_logs (tenant_id, user_id, action, entity_name, entity_id, new_values)
      VALUES (?, ?, 'CREATE_PURCHASE', 'paddy_purchases', ?, ?)
    `, [req.tenantId, req.user.id, purchaseId, JSON.stringify({ purchaseNo, billableWeight, netPayable, lotNumber })]);

    const created = queryOne(`
      SELECT p.*, s.name as supplier_name, v.name as variety_name, g.name as godown_name
      FROM paddy_purchases p
      LEFT JOIN farmers_suppliers s ON p.supplier_id = s.id
      LEFT JOIN paddy_varieties v ON p.paddy_variety_id = v.id
      LEFT JOIN godowns g ON p.godown_id = g.id
      WHERE p.id = ?
    `, [purchaseId]);

    res.status(201).json({
      message: 'Paddy purchase registered, lot created, and supplier ledger updated successfully',
      purchase: created,
      lotNumber
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create paddy purchase: ' + err.message });
  }
});

// 3. Get single purchase voucher with company header for print
router.get('/:id', (req, res) => {
  try {
    const purchase = queryOne(`
      SELECT p.*,
        s.name as supplier_name, s.phone as supplier_phone, s.village as supplier_village,
        s.mandal as supplier_mandal, s.district as supplier_district, s.party_type,
        v.name as variety_name,
        g.name as godown_name,
        u.full_name as created_by_name,
        c.name as company_name, c.address as company_address, c.phone as company_phone, c.gstin as company_gstin
      FROM paddy_purchases p
      LEFT JOIN farmers_suppliers s ON p.supplier_id = s.id
      LEFT JOIN paddy_varieties v ON p.paddy_variety_id = v.id
      LEFT JOIN godowns g ON p.godown_id = g.id
      LEFT JOIN users u ON p.created_by = u.id
      LEFT JOIN companies c ON p.tenant_id = c.id
      WHERE p.id = ? AND p.tenant_id = ?
    `, [req.params.id, req.tenantId]);

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase record not found' });
    }

    res.json({ purchase });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch purchase: ' + err.message });
  }
});

export default router;
