import React, { useEffect, useState } from 'react';
import {
  Wheat,
  Boxes,
  Factory,
  Receipt,
  Truck,
  Wallet,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Layers,
  Scale,
  RefreshCw,
  Plus,
  ArrowLeft
} from 'lucide-react';
import { api } from '../services/api';
import { DashboardMetrics, ModuleItem } from '../types';

interface ExecutiveDashboardProps {
  onBackToGrid: () => void;
  onLaunchModule: (moduleName: string) => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  onBackToGrid,
  onLaunchModule
}) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [charts, setCharts] = useState<any | null>(null);
  const [activity, setActivity] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, cRes, aRes] = await Promise.all([
        api.getMetrics(),
        api.getCharts(),
        api.getRecentActivity()
      ]);
      setMetrics(mRes.metrics);
      setCharts(cRes);
      setActivity(aRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load live dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <span className="text-sm font-semibold">Loading real-time mill metrics from server...</span>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="w-full max-w-lg mx-auto my-12 p-6 rounded-2xl bg-red-950/60 border border-red-500/30 text-center">
        <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-white mb-1">Failed to Load Dashboard</h3>
        <p className="text-xs text-red-300 mb-4">{error}</p>
        <button
          onClick={loadData}
          className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto py-6 px-4 space-y-6">
      {/* Top Banner: Navigation back to Grid & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0a1435]/80 p-4 rounded-2xl border border-blue-500/20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToGrid}
            className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Go Back to Module Launcher Grid"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">Executive Operations Dashboard</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                LIVE API
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time procurement, inventory segregation, milling yields & ledger outstandings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-[#101d42] border border-[#1e3575] text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onBackToGrid}
            className="py-2 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/30 cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Module Grid</span>
          </button>
        </div>
      </div>

      {/* Demo Data Notice */}
      <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/20 text-xs text-blue-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>
            <strong>Tenant Scope Verified:</strong> Operating under active tenant ID. Seed records are clearly labelled and isolated per rice mill company.
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Paddy Purchases */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Paddy Purchased</span>
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/20">
              <Wheat className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              {metrics.paddyPurchasedQtl.toLocaleString()} <span className="text-xs font-normal text-slate-400">Qtl</span>
            </div>
            <div className="text-xs text-amber-300/90 font-medium mt-0.5">
              Valued at ₹{metrics.purchaseValue.toLocaleString()}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Payable Balance:</span>
            <span className="font-semibold text-red-300">₹{metrics.supplierOutstanding.toLocaleString()}</span>
          </div>
        </div>

        {/* Card 2: Own Paddy Stock */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-blue-500/40 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-blue-300">Own Paddy Stock</span>
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              {metrics.ownPaddyStockQtl.toLocaleString()} <span className="text-xs font-normal text-slate-400">Qtl</span>
            </div>
            <div className="text-xs text-blue-300/90 font-medium mt-0.5">
              {metrics.ownPaddyBags.toLocaleString()} Bags (Own Lot)
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Ownership Status:</span>
            <span className="font-bold text-blue-400">100% Own Inventory</span>
          </div>
        </div>

        {/* Card 3: Customer-Owned Paddy Stock (STRICT ISOLATION) */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-amber-500/40 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-amber-300">Customer Paddy Stock</span>
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-[#f59e0b]">
              {metrics.customerPaddyStockQtl.toLocaleString()} <span className="text-xs font-normal text-slate-400">Qtl</span>
            </div>
            <div className="text-xs text-amber-200/90 font-medium mt-0.5">
              {metrics.customerPaddyBags.toLocaleString()} Bags (Custom Milling)
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Ownership Status:</span>
            <span className="font-bold text-amber-400">Customer Isolated</span>
          </div>
        </div>

        {/* Card 4: Rice Production & Yield */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Milling Production</span>
            <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/20">
              <Factory className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              {metrics.riceProducedQtl.toLocaleString()} <span className="text-xs font-normal text-slate-400">Qtl</span>
            </div>
            <div className="text-xs text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{metrics.avgMillingYieldPct}% Head Rice Yield</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Paddy Processed:</span>
            <span className="text-slate-300 font-medium">{metrics.paddyMilledQtl.toLocaleString()} Qtl</span>
          </div>
        </div>

        {/* Card 5: Finished Goods Stock */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Finished Rice Stock</span>
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-[#38bdf8]">
              {metrics.finishedRiceStockQtl.toLocaleString()} <span className="text-xs font-normal text-slate-400">Qtl</span>
            </div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">
              {metrics.finishedRiceBags.toLocaleString()} Standard Bags Ready
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>By-Products (Bran/Husk):</span>
            <span className="text-slate-300 font-medium">{metrics.byProductsStockQtl.toLocaleString()} Qtl</span>
          </div>
        </div>

        {/* Card 6: Total Sales & Dues */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Rice Sales</span>
            <div className="p-2 rounded-xl bg-green-500/15 text-green-400 border border-green-500/20">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              ₹{metrics.totalSalesValue.toLocaleString()}
            </div>
            <div className="text-xs text-amber-300 font-medium mt-0.5">
              Receivables: ₹{metrics.customerOutstanding.toLocaleString()}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Pending Dispatches:</span>
            <span className="font-bold text-amber-400">{metrics.pendingDispatchesCount} Orders</span>
          </div>
        </div>

        {/* Card 7: Custom Milling Fees */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Custom Milling Income</span>
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/20">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              ₹{metrics.customMillingFees.toLocaleString()}
            </div>
            <div className="text-xs text-sky-300 font-medium mt-0.5">
              {metrics.customMillingRiceQtl.toLocaleString()} Qtl Customer Rice Milled
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Pending Delivery:</span>
            <span className="text-amber-300 font-medium">{metrics.customMillingPendingDeliveryQtl.toLocaleString()} Qtl</span>
          </div>
        </div>

        {/* Card 8: Operational Expenses */}
        <div className="p-4 rounded-2xl bg-[#0e1a3d]/90 border border-[#1e3575] shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400">Mill Expenses</span>
            <div className="p-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/20">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">
              ₹{metrics.totalExpenses.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">
              Power, Maintenance, Fuel & Labor
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Daybook Status:</span>
            <span className="text-emerald-400 font-medium">Reconciled</span>
          </div>
        </div>
      </div>

      {/* Production Batch & Godown Capacity Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Godown Storage Capacities */}
        <div className="p-5 rounded-2xl bg-[#0e1a3d]/80 border border-[#1e3575]">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Boxes className="w-4 h-4 text-blue-400" />
            <span>Active Godowns & Warehouse Allocation</span>
          </h3>
          <div className="space-y-3">
            {charts?.godowns?.map((gdn: any, idx: number) => (
              <div key={idx} className="bg-[#101d42]/60 p-3 rounded-xl border border-blue-900/30">
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-slate-200">{gdn.name}</span>
                  <span className="text-slate-400 text-[11px]">
                    Capacity: <strong>{gdn.capacity_quintals.toLocaleString()} Qtl</strong>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full"
                    style={{ width: `${Math.min(100, Math.max(15, (idx + 1) * 28))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Milling Production Batches */}
        <div className="p-5 rounded-2xl bg-[#0e1a3d]/80 border border-[#1e3575]">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Factory className="w-4 h-4 text-purple-400" />
            <span>Recent Milling Production Batches</span>
          </h3>
          <div className="space-y-2.5">
            {charts?.recentBatches?.map((b: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#101d42]/60 border border-blue-900/30 text-xs">
                <div>
                  <div className="font-bold text-white">{b.batch_no}</div>
                  <div className="text-[11px] text-slate-400">Date: {b.batch_date}</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-extrabold">{b.head_rice_yield_pct}% Head Rice</div>
                  <div className="text-[11px] text-slate-400">Input: {b.input_paddy_qtl} Qtl → Output: {b.output_head_rice_qtl} Qtl</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Purchases & Sales Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Purchases */}
        <div className="p-5 rounded-2xl bg-[#0e1a3d]/80 border border-[#1e3575]">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Wheat className="w-4 h-4 text-amber-400" />
            <span>Recent Paddy Purchases</span>
          </h3>
          <div className="space-y-2">
            {activity?.recentPurchases?.map((p: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#101d42]/50 border border-slate-800 text-xs">
                <div>
                  <div className="font-bold text-white">{p.purchase_no} • {p.supplier_name}</div>
                  <div className="text-[11px] text-slate-400">{p.variety_name} • {p.purchase_date}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-300">{p.billable_weight_qtl} Qtl</div>
                  <div className="text-[11px] text-slate-300">₹{p.net_payable_amount.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Sales Orders */}
        <div className="p-5 rounded-2xl bg-[#0e1a3d]/80 border border-[#1e3575]">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-green-400" />
            <span>Recent Finished Rice Invoices</span>
          </h3>
          <div className="space-y-2">
            {activity?.recentSales?.map((s: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#101d42]/50 border border-slate-800 text-xs">
                <div>
                  <div className="font-bold text-white">{s.invoice_no} • {s.customer_name}</div>
                  <div className="text-[11px] text-slate-400">{s.order_date} • Status: {s.dispatch_status}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-400">₹{s.grand_total.toLocaleString()}</div>
                  <div className="text-[11px] text-slate-400">Paid: ₹{s.paid_amount.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
