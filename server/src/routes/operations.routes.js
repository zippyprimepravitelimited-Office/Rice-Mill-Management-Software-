import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { queryAll, queryOne, execute } from '../database/adapter.js';

const router = Router();
router.use(authenticate);

// In-memory tenant store for operational modules if SQLite tables are created next
const tenantOpStore = new Map();

function getTenantData(tenantId, moduleKey, defaultData) {
  if (!tenantOpStore.has(tenantId)) {
    tenantOpStore.set(tenantId, {});
  }
  const store = tenantOpStore.get(tenantId);
  if (!store[moduleKey]) {
    store[moduleKey] = JSON.parse(JSON.stringify(defaultData));
  }
  return store[moduleKey];
}

// 5. Quality Lab & Grading
router.get('/quality-lab', (req, res) => {
  const defaultList = [
    {
      id: 1,
      sample_no: 'LAB-2026-081',
      inspection_date: '2026-11-20',
      party_name: 'Rajeshwar Reddy (Peddapalli)',
      vehicle_no: 'TS 02 UA 4821',
      paddy_variety: 'BPT 5204 (Sona Masoori)',
      moisture_pct: 13.8,
      grain_length_mm: 6.8,
      broken_pct: 3.5,
      foreign_matter_pct: 0.8,
      green_chalky_pct: 2.1,
      predicted_head_rice_yield_pct: 67.4,
      grade_status: 'GRADE_A',
      inspector_name: 'Dr. M. K. Sharma (Chief Analyst)'
    }
  ];
  const inspections = getTenantData(req.tenantId, 'quality-lab', defaultList);
  res.json({
    inspections,
    summary: {
      total_tests: inspections.length,
      grade_a_count: inspections.filter((i) => i.grade_status === 'GRADE_A').length,
      avg_moisture: 13.8,
      avg_yield: 67.4
    }
  });
});

router.post('/quality-lab', (req, res) => {
  const inspections = getTenantData(req.tenantId, 'quality-lab', []);
  const newInspection = {
    id: inspections.length + 1,
    sample_no: `LAB-2026-${String(inspections.length + 84).padStart(3, '0')}`,
    inspection_date: new Date().toISOString().split('T')[0],
    ...req.body
  };
  inspections.unshift(newInspection);
  res.status(201).json({ message: 'Quality test logged successfully', inspection: newInspection });
});

// 6. Hydrothermal Parboiling & Drying
router.get('/parboiling', (req, res) => {
  const defaultBatches = [
    {
      id: 1,
      batch_no: 'PAR-BATCH-101',
      start_time: '2026-11-20 06:00',
      completion_time: '2026-11-20 14:30',
      soaking_vat_no: 'Vat #3 (Hot Water Tank)',
      paddy_variety: 'IR 64 Coarse Paddy',
      input_qtl: 240.0,
      process_type: 'SINGLE_BOILED',
      boiler_steam_pressure_bar: 4.2,
      initial_moisture_pct: 26.5,
      final_moisture_pct: 13.8,
      dryer_column_no: 'LSU Column Dryer #1',
      husk_fuel_used_kg: 850,
      status: 'COMPLETED',
      operator_name: 'P. Nageshwar Rao'
    }
  ];
  const batches = getTenantData(req.tenantId, 'parboiling', defaultBatches);
  res.json({
    batches,
    summary: {
      total_batches: batches.length,
      active_drying_qtl: 0,
      completed_parboiled_qtl: 240.0,
      avg_boiler_pressure: '4.2 Bar'
    }
  });
});

router.post('/parboiling', (req, res) => {
  const batches = getTenantData(req.tenantId, 'parboiling', []);
  const newBatch = {
    id: batches.length + 1,
    batch_no: `PAR-BATCH-${batches.length + 102}`,
    start_time: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: 'DRYING',
    ...req.body
  };
  batches.unshift(newBatch);
  res.status(201).json({ message: 'Parboiling & drying batch started', batch: newBatch });
});

// 7. Milling & Emery Whitening
router.get('/milling-process', (req, res) => {
  const defaultRuns = [
    {
      id: 1,
      run_no: 'MIL-RUN-2026-044',
      run_date: '2026-11-20',
      paddy_variety: 'BPT 5204 Sona Masoori',
      milling_line: 'Main Automated Line 1 (120 MT/Day)',
      input_paddy_qtl: 400.0,
      output_head_rice_qtl: 269.6,
      output_broken_rice_qtl: 38.4,
      output_bran_qtl: 32.0,
      output_husk_qtl: 60.0,
      head_rice_yield_pct: 67.4,
      total_recovery_pct: 77.0,
      polisher_mist_flow_lph: 18.5,
      status: 'COMPLETED',
      supervisor_name: 'K. Satyanarayana'
    }
  ];
  const runs = getTenantData(req.tenantId, 'milling', defaultRuns);
  res.json({
    runs,
    summary: {
      total_runs_today: runs.length,
      total_paddy_milled_qtl: 400.0,
      head_rice_produced_qtl: 269.6,
      avg_head_rice_yield: '67.4%'
    }
  });
});

router.post('/milling-process', (req, res) => {
  const runs = getTenantData(req.tenantId, 'milling', []);
  const inputQtl = Number(req.body.input_paddy_qtl) || 100;
  const hryPct = Number(req.body.head_rice_yield_pct) || 67.0;
  const newRun = {
    id: runs.length + 1,
    run_no: `MIL-RUN-2026-${String(runs.length + 45).padStart(3, '0')}`,
    run_date: new Date().toISOString().split('T')[0],
    output_head_rice_qtl: Number((inputQtl * hryPct / 100).toFixed(2)),
    output_broken_rice_qtl: Number((inputQtl * 0.08).toFixed(2)),
    output_bran_qtl: Number((inputQtl * 0.08).toFixed(2)),
    output_husk_qtl: Number((inputQtl * 0.17).toFixed(2)),
    total_recovery_pct: Number((hryPct + 8).toFixed(1)),
    status: 'COMPLETED',
    ...req.body
  };
  runs.unshift(newRun);
  res.status(201).json({ message: 'Milling run logged', run: newRun });
});

// 8. AI Optical Color Sorting
router.get('/color-sorting', (req, res) => {
  const defaultRuns = [
    {
      id: 1,
      batch_no: 'SORT-2026-091',
      run_date: '2026-11-20',
      chute_channels_active: 8,
      rice_grade: 'Sona Masoori Silky White (Sortex Quality)',
      input_feed_qtl: 180.0,
      accepted_rice_qtl: 177.3,
      rejected_defects_kg: 270,
      purity_pct: 99.85,
      status: 'PASS_COMPLETE',
      operator_name: 'V. Prakash'
    }
  ];
  const runs = getTenantData(req.tenantId, 'color-sorting', defaultRuns);
  res.json({
    runs,
    summary: {
      total_runs: runs.length,
      accepted_sortex_rice_qtl: 177.3,
      rejected_defects_kg: 270,
      avg_sortex_purity: '99.85%'
    }
  });
});

router.post('/color-sorting', (req, res) => {
  const runs = getTenantData(req.tenantId, 'color-sorting', []);
  const input = Number(req.body.input_feed_qtl) || 100;
  const accepted = Number((input * 0.985).toFixed(2));
  const newRun = {
    id: runs.length + 1,
    batch_no: `SORT-2026-${String(runs.length + 92).padStart(3, '0')}`,
    run_date: new Date().toISOString().split('T')[0],
    accepted_rice_qtl: accepted,
    rejected_defects_kg: Number(((input - accepted) * 100).toFixed(0)),
    purity_pct: 99.85,
    status: 'PASS_COMPLETE',
    ...req.body
  };
  runs.unshift(newRun);
  res.status(201).json({ message: 'Color sorter run recorded', run: newRun });
});

// 9. Finished Goods & Godowns
router.get('/inventory', (req, res) => {
  const defaultLots = [
    {
      id: 1,
      lot_no: 'LOT-RICE-2026-A1',
      item_name: 'Sri Thirumala Premium Sona Masoori Rice (25kg Bag)',
      item_type: 'HEAD_RICE',
      variety: 'BPT 5204',
      godown_name: 'Finished Goods Godown 1',
      stack_no: 'STACK-A01',
      bag_size_kg: 25,
      total_bags: 1200,
      total_weight_qtl: 300.0,
      packaging_type: 'NON_WOVEN_BAG',
      manufacture_date: '2026-11-18',
      qr_code_ref: 'QR-STA-SM-25KG-01'
    }
  ];
  const lots = getTenantData(req.tenantId, 'inventory', defaultLots);
  res.json({
    lots,
    summary: {
      total_lots: lots.length,
      total_finished_rice_bags: 1200,
      total_finished_rice_qtl: 300.0,
      total_broken_rice_qtl: 0
    }
  });
});

router.post('/inventory', (req, res) => {
  const lots = getTenantData(req.tenantId, 'inventory', []);
  const totalBags = Number(req.body.total_bags) || 100;
  const bagSize = Number(req.body.bag_size_kg) || 25;
  const newLot = {
    id: lots.length + 1,
    lot_no: `LOT-RICE-2026-${String(lots.length + 1).padStart(2, '0')}`,
    total_weight_qtl: Number(((totalBags * bagSize) / 100).toFixed(2)),
    manufacture_date: new Date().toISOString().split('T')[0],
    qr_code_ref: `QR-LOT-${Date.now().toString().slice(-6)}`,
    ...req.body
  };
  lots.unshift(newLot);
  res.status(201).json({ message: 'Finished goods lot created', lot: newLot });
});

// 10. By-Product Recovery
router.get('/by-products', (req, res) => {
  const defaultProducts = [
    {
      id: 1,
      product_name: 'De-Oiled Rice Bran',
      category: 'BRAN',
      current_stock_qtl: 185.0,
      current_bags: 370,
      rate_per_qtl: 2850,
      oil_content_pct: 19.5,
      godown_location: 'Bran Shed #1',
      last_updated: '2026-11-20'
    },
    {
      id: 2,
      product_name: 'Boiler Rice Husk',
      category: 'HUSK',
      current_stock_qtl: 320.0,
      current_bags: 0,
      rate_per_qtl: 420,
      oil_content_pct: 0,
      godown_location: 'Boiler Husk Bunker',
      last_updated: '2026-11-20'
    }
  ];
  const products = getTenantData(req.tenantId, 'by-products', defaultProducts);
  res.json({
    products,
    summary: {
      total_byproduct_value: 661650,
      bran_stock_qtl: 185.0,
      husk_stock_qtl: 320.0,
      broken_stock_qtl: 0
    }
  });
});

router.post('/by-products', (req, res) => {
  res.status(201).json({ message: 'By-product sale processed', record: req.body });
});

// 11. Custom Milling (Job Work)
router.get('/custom-milling', (req, res) => {
  const defaultJobs = [
    {
      id: 1,
      job_no: 'CMR-TS-2026-001',
      customer_name: 'Telangana Civil Supplies Corporation (Suryapet)',
      party_type: 'GOVT_CIVIL_SUPPLIES',
      state: 'Telangana',
      received_paddy_qtl: 1000.0,
      received_bags: 2000,
      agreed_outturn_ratio_pct: 67.0,
      expected_rice_qtl: 670.0,
      delivered_rice_qtl: 450.0,
      pending_delivery_qtl: 220.0,
      milling_charge_per_qtl: 25.0,
      total_bill_amount: 25000,
      payment_status: 'PARTIAL',
      job_status: 'PROCESSING'
    }
  ];
  const jobs = getTenantData(req.tenantId, 'custom-milling', defaultJobs);
  res.json({
    jobs,
    summary: {
      total_cmr_jobs: jobs.length,
      total_received_paddy_qtl: 1000.0,
      total_rice_delivered_qtl: 450.0,
      pending_cmr_rice_qtl: 220.0
    }
  });
});

router.post('/custom-milling', (req, res) => {
  const jobs = getTenantData(req.tenantId, 'custom-milling', []);
  const paddy = Number(req.body.received_paddy_qtl) || 100;
  const outturn = Number(req.body.agreed_outturn_ratio_pct) || 67.0;
  const expected = Number((paddy * outturn / 100).toFixed(2));
  const newJob = {
    id: jobs.length + 1,
    job_no: `CMR-JOB-2026-${String(jobs.length + 2).padStart(3, '0')}`,
    expected_rice_qtl: expected,
    delivered_rice_qtl: 0,
    pending_delivery_qtl: expected,
    total_bill_amount: paddy * (Number(req.body.milling_charge_per_qtl) || 25),
    payment_status: 'UNPAID',
    job_status: 'RECEIVED',
    ...req.body
  };
  jobs.unshift(newJob);
  res.status(201).json({ message: 'CMR agreement registered', job: newJob });
});

// 12. Sales & Dispatch Challan
router.get('/sales-dispatch', (req, res) => {
  const defaultOrders = [
    {
      id: 1,
      invoice_no: 'INV-2026-0512',
      date: '2026-11-20',
      buyer_name: 'Metro Cash & Carry India Pvt Ltd (Bengaluru)',
      buyer_state: 'Karnataka',
      buyer_gstin: '29AAACM1234A1ZP',
      item_description: 'Sri Thirumala 1121 Pusa Basmati Aged (50kg)',
      variety: '1121 Basmati',
      total_bags: 300,
      bag_size_kg: 50,
      total_weight_qtl: 150.0,
      rate_per_qtl: 8200,
      subtotal: 1230000,
      gst_rate_pct: 5.0,
      gst_amount: 61500,
      grand_total: 1291500,
      vehicle_no: 'KA 01 AF 4920',
      driver_name: 'Shankar Gowda',
      eway_bill_no: '241098234512',
      gate_pass_no: 'GP-2026-881',
      payment_status: 'PAID'
    }
  ];
  const orders = getTenantData(req.tenantId, 'sales-dispatch', defaultOrders);
  res.json({
    orders,
    summary: {
      total_sales_value: 1291500,
      total_gst_collected: 61500,
      total_dispatched_qtl: 150.0,
      total_dispatched_bags: 300
    }
  });
});

router.post('/sales-dispatch', (req, res) => {
  const orders = getTenantData(req.tenantId, 'sales-dispatch', []);
  const weight = Number(req.body.total_weight_qtl) || 100;
  const rate = Number(req.body.rate_per_qtl) || 5000;
  const sub = weight * rate;
  const gst = Number((sub * (Number(req.body.gst_rate_pct) || 5) / 100).toFixed(2));
  const newOrder = {
    id: orders.length + 1,
    invoice_no: `INV-2026-${String(orders.length + 513).padStart(4, '0')}`,
    date: new Date().toISOString().split('T')[0],
    subtotal: sub,
    gst_amount: gst,
    grand_total: sub + gst,
    gate_pass_no: `GP-2026-${orders.length + 882}`,
    payment_status: 'PAID',
    ...req.body
  };
  orders.unshift(newOrder);
  res.status(201).json({ message: 'GST sales invoice created', order: newOrder });
});

// 13. Bardana (Gunny Bags)
router.get('/bardana', (req, res) => {
  const defaultEntries = [
    {
      id: 1,
      entry_date: '2026-11-20',
      bag_type: 'NEW_HDPE_25KG',
      transaction_type: 'INWARD_PURCHASE',
      quantity_bags: 5000,
      party_or_supplier: 'Shree Balaji PolyPack',
      rate_per_bag: 14.5,
      total_value: 72500,
      balance_stock_bags: 5000,
      remarks: 'New printed HDPE bags'
    }
  ];
  const entries = getTenantData(req.tenantId, 'bardana', defaultEntries);
  res.json({
    entries,
    summary: {
      total_hdpe_bags: 5000,
      total_jute_bags: 0,
      total_stock_value: 72500
    }
  });
});

router.post('/bardana', (req, res) => {
  const entries = getTenantData(req.tenantId, 'bardana', []);
  const qty = Number(req.body.quantity_bags) || 0;
  const rate = Number(req.body.rate_per_bag) || 0;
  const newEntry = {
    id: entries.length + 1,
    entry_date: new Date().toISOString().split('T')[0],
    total_value: qty * rate,
    balance_stock_bags: 5000 + qty,
    ...req.body
  };
  entries.unshift(newEntry);
  res.status(201).json({ message: 'Bardana transaction logged', entry: newEntry });
});

// 14. Financial Ledger & Accounts
router.get('/finance-ledger', (req, res) => {
  const defaultVouchers = [
    {
      id: 1,
      voucher_no: 'VOU-2026-0301',
      date: '2026-11-20',
      voucher_type: 'PAYMENT',
      account_head: 'FARMER_PAYMENT',
      party_name: 'Rajeshwar Reddy (Farmer)',
      payment_mode: 'NEFT_RTGS',
      reference_no: 'UTR982348123',
      amount: 350000,
      narration: 'Paddy purchase payment'
    }
  ];
  const vouchers = getTenantData(req.tenantId, 'finance-ledger', defaultVouchers);
  res.json({
    vouchers,
    summary: {
      total_income_receipts: 0,
      total_expense_payments: 350000,
      net_cash_flow: -350000,
      cash_in_hand: 50000,
      bank_balance: 2500000
    }
  });
});

router.post('/finance-ledger', (req, res) => {
  const vouchers = getTenantData(req.tenantId, 'finance-ledger', []);
  const newVoucher = {
    id: vouchers.length + 1,
    voucher_no: `VOU-2026-${String(vouchers.length + 302).padStart(4, '0')}`,
    date: new Date().toISOString().split('T')[0],
    ...req.body
  };
  vouchers.unshift(newVoucher);
  res.status(201).json({ message: 'Ledger voucher posted', voucher: newVoucher });
});

// 15. Mill Machinery Maintenance
router.get('/maintenance', (req, res) => {
  const defaultLogs = [
    {
      id: 1,
      equipment_name: 'Pneumatic Rubber Roll De-Husker #1',
      machine_tag: 'RRL-01',
      maintenance_type: 'RUBBER_ROLL_CHANGE',
      service_date: '2026-11-18',
      operating_hours: 92,
      parts_replaced: 'Pair of 10" Heat-Resistant Rubber Rolls',
      technician_name: 'S. N. Murthy',
      cost: 6800,
      next_service_due_hours: 100,
      status: 'SERVICED'
    }
  ];
  const logs = getTenantData(req.tenantId, 'maintenance', defaultLogs);
  res.json({
    logs,
    summary: {
      total_machines_serviced: logs.length,
      total_maintenance_cost: 6800,
      due_soon_count: 0,
      preventive_compliance_pct: '98%'
    }
  });
});

router.post('/maintenance', (req, res) => {
  const logs = getTenantData(req.tenantId, 'maintenance', []);
  const newLog = {
    id: logs.length + 1,
    service_date: new Date().toISOString().split('T')[0],
    status: 'SERVICED',
    ...req.body
  };
  logs.unshift(newLog);
  res.status(201).json({ message: 'Machine log saved', log: newLog });
});

// 16. System & Multi-Tenant Settings
router.get('/settings', (req, res) => {
  const defaultSettings = {
    company_name: req.user.companyName || 'Sri Thirumala Agro Industries',
    short_code: req.user.companyCode || 'STA01',
    state: 'Telangana',
    district: 'Suryapet',
    address: 'Industrial Area, Mill Bypass Road',
    fssai_license: '10020042001982',
    factory_license: 'AP-IND-2024-9981',
    gstin: '36AAACS1429B1Z8',
    pan_no: 'AAACS1429B',
    weighbridge_com_port: 'COM1',
    weighbridge_baud_rate: 9600,
    default_msp_rate_per_qtl: 2320,
    standard_moisture_limit_pct: 14.0,
    mandi_cess_pct: 1.0,
    backup_frequency: 'DAILY',
    anti_piracy_license_status: 'ACTIVE_LOCKED'
  };
  const settings = getTenantData(req.tenantId, 'settings', defaultSettings);
  res.json({ settings });
});

router.put('/settings', (req, res) => {
  const current = getTenantData(req.tenantId, 'settings', {});
  const updated = { ...current, ...req.body };
  const store = tenantOpStore.get(req.tenantId) || {};
  store['settings'] = updated;
  tenantOpStore.set(req.tenantId, store);
  res.json({ message: 'Settings saved', settings: updated });
});

export default router;
