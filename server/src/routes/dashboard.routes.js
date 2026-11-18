import { Router } from 'express';
import { queryOne, queryAll } from '../database/adapter.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

/**
 * GET /api/dashboard/metrics
 * Scoped strictly to req.tenantId
 */
router.get('/metrics', (req, res) => {
  const tenantId = req.tenantId;

  // 1. Paddy Purchases
  const purchaseAgg = queryOne(`
    SELECT 
      COALESCE(SUM(billable_weight_qtl), 0) as total_paddy_purchased_qtl,
      COALESCE(SUM(net_payable_amount), 0) as total_purchase_value,
      COALESCE(SUM(balance_amount), 0) as supplier_outstanding,
      COUNT(id) as purchase_count
    FROM paddy_purchases 
    WHERE tenant_id = ?
  `, [tenantId]);

  // 2. Stock Levels (STRICT OWN vs CUSTOMER ISOLATION)
  const ownPaddyStock = queryOne(`
    SELECT COALESCE(SUM(available_quantity_qtl), 0) as qty, COALESCE(SUM(bag_count), 0) as bags
    FROM inventory_lots
    WHERE tenant_id = ? AND ownership_type = 'OWN' AND item_category = 'PADDY' AND lot_status = 'ACTIVE'
  `, [tenantId]);

  const custPaddyStock = queryOne(`
    SELECT COALESCE(SUM(available_quantity_qtl), 0) as qty, COALESCE(SUM(bag_count), 0) as bags
    FROM inventory_lots
    WHERE tenant_id = ? AND ownership_type = 'CUSTOMER_OWNED' AND item_category = 'PADDY' AND lot_status = 'ACTIVE'
  `, [tenantId]);

  const finishedGoodsStock = queryOne(`
    SELECT COALESCE(SUM(available_quantity_qtl), 0) as qty, COALESCE(SUM(bag_count), 0) as bags
    FROM inventory_lots
    WHERE tenant_id = ? AND ownership_type = 'OWN' AND item_category IN ('RAW_RICE', 'BOILED_RICE') AND lot_status = 'ACTIVE'
  `, [tenantId]);

  const byProductsStock = queryOne(`
    SELECT COALESCE(SUM(available_quantity_qtl), 0) as qty
    FROM inventory_lots
    WHERE tenant_id = ? AND ownership_type = 'OWN' AND item_category IN ('BROKEN_RICE', 'BRAN', 'HUSK') AND lot_status = 'ACTIVE'
  `, [tenantId]);

  // 3. Production & Milling
  const productionAgg = queryOne(`
    SELECT 
      COALESCE(SUM(input_paddy_qtl), 0) as input_paddy_milled_qtl,
      COALESCE(SUM(output_head_rice_qtl), 0) as total_head_rice_qtl,
      COALESCE(AVG(head_rice_yield_pct), 0) as avg_yield_pct,
      COUNT(id) as total_batches
    FROM production_batches
    WHERE tenant_id = ?
  `, [tenantId]);

  // 4. Custom Milling Operations
  const customMillingAgg = queryOne(`
    SELECT 
      COALESCE(SUM(received_paddy_qtl), 0) as total_cust_paddy_received,
      COALESCE(SUM(produced_head_rice_qtl), 0) as total_cust_rice_milled,
      COALESCE(SUM(total_milling_charges), 0) as total_milling_fees,
      COALESCE(SUM(pending_delivery_rice_qtl), 0) as pending_delivery_qtl
    FROM custom_milling_jobs
    WHERE tenant_id = ?
  `, [tenantId]);

  // 5. Sales & Dispatches
  const salesAgg = queryOne(`
    SELECT 
      COALESCE(SUM(grand_total), 0) as total_sales_value,
      COALESCE(SUM(balance_amount), 0) as customer_outstanding,
      COUNT(id) as total_orders
    FROM sales_orders
    WHERE tenant_id = ?
  `, [tenantId]);

  const pendingDispatches = queryOne(`
    SELECT COUNT(id) as count
    FROM sales_orders
    WHERE tenant_id = ? AND dispatch_status != 'DISPATCHED'
  `, [tenantId]);

  // 6. Expenses
  const expensesAgg = queryOne(`
    SELECT COALESCE(SUM(debit_amount), 0) as total_expenses
    FROM accounts_ledger
    WHERE tenant_id = ? AND voucher_type = 'DAILY_EXPENSE'
  `, [tenantId]);

  return res.json({
    metrics: {
      paddyPurchasedQtl: Number(purchaseAgg.total_paddy_purchased_qtl.toFixed(2)),
      purchaseValue: Number(purchaseAgg.total_purchase_value.toFixed(2)),
      supplierOutstanding: Number(purchaseAgg.supplier_outstanding.toFixed(2)),
      
      ownPaddyStockQtl: Number(ownPaddyStock.qty.toFixed(2)),
      ownPaddyBags: ownPaddyStock.bags,
      
      customerPaddyStockQtl: Number(custPaddyStock.qty.toFixed(2)),
      customerPaddyBags: custPaddyStock.bags,
      
      finishedRiceStockQtl: Number(finishedGoodsStock.qty.toFixed(2)),
      finishedRiceBags: finishedGoodsStock.bags,
      
      byProductsStockQtl: Number(byProductsStock.qty.toFixed(2)),
      
      paddyMilledQtl: Number(productionAgg.input_paddy_milled_qtl.toFixed(2)),
      riceProducedQtl: Number(productionAgg.total_head_rice_qtl.toFixed(2)),
      avgMillingYieldPct: Number(productionAgg.avg_yield_pct.toFixed(1)),
      
      customMillingRiceQtl: Number(customMillingAgg.total_cust_rice_milled.toFixed(2)),
      customMillingFees: Number(customMillingAgg.total_milling_fees.toFixed(2)),
      customMillingPendingDeliveryQtl: Number(customMillingAgg.pending_delivery_qtl.toFixed(2)),
      
      totalSalesValue: Number(salesAgg.total_sales_value.toFixed(2)),
      customerOutstanding: Number(salesAgg.customer_outstanding.toFixed(2)),
      pendingDispatchesCount: pendingDispatches.count,
      
      totalExpenses: Number(expensesAgg.total_expenses.toFixed(2))
    },
    meta: {
      tenantId: req.tenantId,
      companyName: req.user.companyName,
      currency: 'INR',
      weightUnit: 'QTL'
    }
  });
});

/**
 * GET /api/dashboard/charts
 */
router.get('/charts', (req, res) => {
  const tenantId = req.tenantId;

  // Inventory breakdown by category
  const inventoryBreakdown = queryAll(`
    SELECT item_category, ownership_type, SUM(available_quantity_qtl) as total_qty
    FROM inventory_lots
    WHERE tenant_id = ? AND lot_status = 'ACTIVE'
    GROUP BY item_category, ownership_type
  `, [tenantId]);

  // Godown capacities
  const godowns = queryAll(`
    SELECT name, storage_type, capacity_quintals
    FROM godowns
    WHERE tenant_id = ? AND is_active = 1
  `, [tenantId]);

  // Production batch outputs
  const batches = queryAll(`
    SELECT batch_no, batch_date, input_paddy_qtl, output_head_rice_qtl, head_rice_yield_pct
    FROM production_batches
    WHERE tenant_id = ?
    ORDER BY batch_date DESC LIMIT 5
  `, [tenantId]);

  return res.json({
    inventoryBreakdown,
    godowns,
    recentBatches: batches
  });
});

/**
 * GET /api/dashboard/recent-activity
 */
router.get('/recent-activity', (req, res) => {
  const tenantId = req.tenantId;

  const recentPurchases = queryAll(`
    SELECT p.purchase_no, p.purchase_date, p.billable_weight_qtl, p.net_payable_amount, p.payment_status,
           s.name as supplier_name, v.name as variety_name
    FROM paddy_purchases p
    JOIN farmers_suppliers s ON s.id = p.supplier_id
    JOIN paddy_varieties v ON v.id = p.paddy_variety_id
    WHERE p.tenant_id = ?
    ORDER BY p.created_at DESC LIMIT 5
  `, [tenantId]);

  const recentSales = queryAll(`
    SELECT s.invoice_no, s.order_date, s.grand_total, s.paid_amount, s.payment_status, s.dispatch_status,
           c.name as customer_name
    FROM sales_orders s
    JOIN customers c ON c.id = s.customer_id
    WHERE s.tenant_id = ?
    ORDER BY s.created_at DESC LIMIT 5
  `, [tenantId]);

  const recentMilling = queryAll(`
    SELECT m.job_no, m.job_date, m.received_paddy_qtl, m.produced_head_rice_qtl, m.job_status,
           c.name as customer_name
    FROM custom_milling_jobs m
    JOIN customers c ON c.id = m.customer_id
    WHERE m.tenant_id = ?
    ORDER BY m.created_at DESC LIMIT 5
  `, [tenantId]);

  return res.json({
    recentPurchases,
    recentSales,
    recentMilling
  });
});

export default router;
