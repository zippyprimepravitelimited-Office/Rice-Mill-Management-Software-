import React, { useState, useEffect } from 'react';
import {
  Wheat,
  Search,
  Plus,
  ArrowLeft,
  CheckCircle,
  Scale,
  Printer,
  Loader2,
  X,
  AlertCircle,
  Warehouse,
  Boxes
} from 'lucide-react';
import { api } from '../../services/api';
import { PaddyPurchase, FarmerSupplier, PaddyVariety, Godown, WeighbridgeTicket } from '../../types';

interface PaddyPurchaseModuleProps {
  onBack: () => void;
}

export const PaddyPurchaseModule: React.FC<PaddyPurchaseModuleProps> = ({ onBack }) => {
  const [purchases, setPurchases] = useState<PaddyPurchase[]>([]);
  const [summary, setSummary] = useState<any>({
    total_purchases: 0,
    total_procured_qtl: 0,
    total_procured_bags: 0,
    total_purchase_value: 0,
    total_advance_paid: 0,
    total_balance_payable: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('ALL');

  // Master Data
  const [farmers, setFarmers] = useState<FarmerSupplier[]>([]);
  const [varieties, setVarieties] = useState<PaddyVariety[]>([]);
  const [godowns, setGodowns] = useState<Godown[]>([]);
  const [weighbridgeTickets, setWeighbridgeTickets] = useState<WeighbridgeTicket[]>([]);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [printPurchase, setPrintPurchase] = useState<PaddyPurchase | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    supplier_id: '',
    paddy_variety_id: '',
    godown_id: '',
    weighbridge_ticket_id: '',
    vehicle_no: '',
    bag_type: 'GUNNY_BAG',
    total_bags: 0,
    gross_weight_qtl: 0,
    tare_weight_qtl: 0,
    net_weight_qtl: 0,
    moisture_pct: 14.0,
    moisture_deduction_qtl: 0,
    foreign_matter_deduction_qtl: 0,
    rate_per_qtl: 0,
    transport_charges: 0,
    hamali_charges: 0,
    other_deductions: 0,
    advance_paid: 0,
    remarks: '',
    purchase_date: new Date().toISOString().split('T')[0]
  });

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successLotMessage, setSuccessLotMessage] = useState('');

  const loadPurchases = async () => {
    try {
      setLoading(true);
      const res = await api.getPurchases({
        search: search || undefined,
        payment_status: paymentFilter !== 'ALL' ? paymentFilter : undefined
      });
      setPurchases(res.purchases);
      setSummary(res.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMasters = async () => {
    try {
      const [fRes, vRes, gRes, wbRes] = await Promise.all([
        api.getFarmers(),
        api.getVarieties(),
        api.getGodowns(),
        api.getWeighbridgeTickets({ status: 'COMPLETED', direction: 'INWARD' })
      ]);
      setFarmers(fRes.farmers);
      setVarieties(vRes.varieties);
      setGodowns(gRes.godowns);
      setWeighbridgeTickets(wbRes.tickets);
    } catch (err) {
      console.error('Error loading masters for paddy purchase:', err);
    }
  };

  useEffect(() => {
    loadPurchases();
  }, [paymentFilter]);

  useEffect(() => {
    loadMasters();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPurchases();
  };

  // When weighbridge ticket is picked, auto-fill vehicle & weight
  const handleSelectWeighbridgeTicket = (ticketIdStr: string) => {
    if (!ticketIdStr) {
      setFormData({
        ...formData,
        weighbridge_ticket_id: '',
      });
      return;
    }
    const tId = parseInt(ticketIdStr);
    const ticket = weighbridgeTickets.find((t) => t.id === tId);
    if (ticket) {
      const netKg = ticket.gross_weight_kg - ticket.tare_weight_kg;
      const netQtl = parseFloat((netKg / 100).toFixed(2));
      const grossQtl = parseFloat((ticket.gross_weight_kg / 100).toFixed(2));
      const tareQtl = parseFloat((ticket.tare_weight_kg / 100).toFixed(2));

      setFormData((prev) => ({
        ...prev,
        weighbridge_ticket_id: ticketIdStr,
        vehicle_no: ticket.vehicle_no,
        gross_weight_qtl: grossQtl,
        tare_weight_qtl: tareQtl,
        net_weight_qtl: netQtl
      }));
    }
  };

  // Auto calculate moisture cut
  const handleMoistureChange = (pct: number, netQtl: number) => {
    let moistCut = 0;
    if (pct > 14.0) {
      // Standard commercial rule: 1% moisture excess = 1% weight cut
      moistCut = parseFloat(((pct - 14.0) * (netQtl / 100)).toFixed(2));
    }
    setFormData((prev) => ({
      ...prev,
      moisture_pct: pct,
      moisture_deduction_qtl: moistCut
    }));
  };

  // Live Calculations
  const billableWeight = Math.max(
    0,
    (formData.net_weight_qtl || 0) -
    (formData.moisture_deduction_qtl || 0) -
    (formData.foreign_matter_deduction_qtl || 0)
  );

  const grossAmount = billableWeight * (formData.rate_per_qtl || 0);
  const totalDeductions =
    (formData.transport_charges || 0) +
    (formData.hamali_charges || 0) +
    (formData.other_deductions || 0);

  const netPayable = Math.max(0, grossAmount - totalDeductions);
  const balancePayable = Math.max(0, netPayable - (formData.advance_paid || 0));

  const handleCreatePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');
    setSuccessLotMessage('');

    try {
      const res = await api.createPurchase({
        ...formData,
        supplier_id: parseInt(formData.supplier_id),
        paddy_variety_id: parseInt(formData.paddy_variety_id),
        godown_id: parseInt(formData.godown_id),
        weighbridge_ticket_id: formData.weighbridge_ticket_id ? parseInt(formData.weighbridge_ticket_id) : null
      });

      setSuccessLotMessage(`Purchase recorded! Inward Inventory Lot created: ${res.lotNumber}`);
      await loadPurchases();
      setTimeout(() => {
        setIsAddOpen(false);
        setSuccessLotMessage('');
      }, 2000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to register paddy purchase');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Go Back to Module Launcher Grid"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <Wheat className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Paddy Procurement (Own Purchase)
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                Procurement
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Paddy intake from farmers, moisture deduction cuts, bag-level billing & inward inventory lots
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setIsAddOpen(true);
            setFormError('');
            setSuccessLotMessage('');
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-semibold text-sm shadow-lg shadow-amber-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Paddy Purchase</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Procured Paddy</span>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">
            {Number(summary.total_procured_qtl || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 })}
            <span className="text-xs text-slate-400 font-normal ml-1">QTL</span>
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {Number(summary.total_procured_bags || 0).toLocaleString()} Bags received
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Purchase Value</span>
          <p className="text-2xl font-extrabold text-white mt-1">
            ₹{Number(summary.total_purchase_value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <CheckCircle className="w-3 h-3" /> Season Procurement
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Advance Paid</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">
            ₹{Number(summary.total_advance_paid || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Immediate gate cash/bank transfer</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Balance Payable</span>
          <p className="text-2xl font-extrabold text-rose-400 mt-1">
            ₹{Number(summary.total_balance_payable || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-rose-400/80 mt-1 block">Due to farmers & traders</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 p-3 rounded-2xl bg-[#0a142e]/80 border border-blue-900/40">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Purchases' },
            { id: 'UNPAID', label: 'Unpaid' },
            { id: 'PARTIALLY_PAID', label: 'Partially Paid' },
            { id: 'PAID', label: 'Fully Settled' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPaymentFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                paymentFilter === tab.id
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search purchase no, vehicle, farmer..."
            className="w-full bg-[#081026] text-white text-xs rounded-xl pl-9 pr-3 py-2 border border-blue-900/50 focus:border-blue-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Purchases Table */}
      <div className="rounded-2xl bg-[#0a142e] border border-blue-900/40 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2" />
            <p className="text-xs">Loading procurement records...</p>
          </div>
        ) : purchases.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Wheat className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-300">No purchases found</p>
            <p className="text-xs text-slate-500 mt-1">Record your first paddy intake to start inventory & lot tracking</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-blue-950/80 bg-[#0d1b3e] text-slate-300 uppercase tracking-wider font-semibold text-[11px]">
                  <th className="py-3.5 px-4">Purchase No / Date</th>
                  <th className="py-3.5 px-4">Farmer / Supplier</th>
                  <th className="py-3.5 px-4">Variety & Godown</th>
                  <th className="py-3.5 px-4 text-right">Bags / Billable Qtl</th>
                  <th className="py-3.5 px-4 text-right">Rate / Total (₹)</th>
                  <th className="py-3.5 px-4 text-right">Balance Due (₹)</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-950/40 text-slate-300">
                {purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-950/20 transition-colors">
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-white">{p.purchase_no}</div>
                      <div className="text-[11px] text-slate-400">{p.purchase_date} • {p.vehicle_no}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-200">{p.supplier_name}</div>
                      <div className="text-[11px] text-slate-400">{p.supplier_village || 'Village'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-cyan-300 font-semibold">{p.variety_name}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Warehouse className="w-3 h-3 text-slate-500" /> {p.godown_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      <div className="font-bold text-white">{p.billable_weight_qtl} Qtl</div>
                      <div className="text-[11px] text-slate-400">{p.total_bags} bags</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      <div className="font-bold text-amber-400">
                        ₹{Number(p.net_payable_amount).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-slate-400">@ ₹{p.rate_per_qtl}/Qtl</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-400">
                      ₹{Number(p.balance_amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.payment_status === 'PAID'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : p.payment_status === 'PARTIALLY_PAID'
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setPrintPurchase(p)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs flex items-center gap-1 mx-auto transition-colors"
                      >
                        <Printer className="w-3 h-3 text-amber-400" />
                        <span>Slip</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Paddy Purchase Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl bg-[#0c1836] border border-amber-900/60 shadow-2xl p-6 text-slate-100 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Wheat className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">New Paddy Purchase & Inward Stock Entry</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
                  title="Back to Purchases"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {successLotMessage && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{successLotMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreatePurchase} className="space-y-4 text-xs">
              {/* Optional Weighbridge Link */}
              <div className="p-3 rounded-xl bg-[#081026] border border-blue-900/40">
                <div className="flex items-center gap-2 mb-2 text-cyan-400 font-semibold">
                  <Scale className="w-4 h-4" />
                  <span>Link Weighbridge Ticket (Optional)</span>
                </div>
                <select
                  value={formData.weighbridge_ticket_id}
                  onChange={(e) => handleSelectWeighbridgeTicket(e.target.value)}
                  className="w-full bg-[#0c1836] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                >
                  <option value="">-- Manual Weights (No Weighbridge Ticket) --</option>
                  {weighbridgeTickets.map((wb) => (
                    <option key={wb.id} value={wb.id}>
                      {wb.ticket_no} • {wb.vehicle_no} • {((wb.gross_weight_kg - wb.tare_weight_kg) / 100).toFixed(2)} Qtl Net ({wb.driver_name || 'Driver'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Parties & Varieties */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Farmer / Supplier *</label>
                  <select
                    required
                    value={formData.supplier_id}
                    onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">-- Select Farmer --</option>
                    {farmers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.code} - {f.village || 'Village'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Paddy Variety *</label>
                  <select
                    required
                    value={formData.paddy_variety_id}
                    onChange={(e) => setFormData({ ...formData, paddy_variety_id: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">-- Select Variety --</option>
                    {varieties.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Target Storage Godown *</label>
                  <select
                    required
                    value={formData.godown_id}
                    onChange={(e) => setFormData({ ...formData, godown_id: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">-- Select Godown --</option>
                    {godowns.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.storage_type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Logistics & Bags */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    placeholder="e.g. TS 02 UA 4421"
                    value={formData.vehicle_no}
                    onChange={(e) => setFormData({ ...formData, vehicle_no: e.target.value.toUpperCase() })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Bag Type</label>
                  <select
                    value={formData.bag_type}
                    onChange={(e) => setFormData({ ...formData, bag_type: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="GUNNY_BAG">Standard Gunny Bags (50/75kg)</option>
                    <option value="PLASTIC_BAG">Plastic / HDPE Bags</option>
                    <option value="BULK_LOOSE">Bulk / Loose Trailer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Total Bags Count</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.total_bags}
                    onChange={(e) => setFormData({ ...formData, total_bags: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              {/* Weights & Quality Analysis */}
              <div className="p-3.5 rounded-xl bg-[#081026] border border-amber-900/40 space-y-3">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  Weights & Moisture Deductions
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Net Weight (QTL) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.net_weight_qtl}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setFormData({ ...formData, net_weight_qtl: val });
                        handleMoistureChange(formData.moisture_pct, val);
                      }}
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Moisture Content (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.moisture_pct}
                      onChange={(e) => handleMoistureChange(parseFloat(e.target.value) || 14.0, formData.net_weight_qtl)}
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Moisture Cut (QTL)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.moisture_deduction_qtl}
                      onChange={(e) => setFormData({ ...formData, moisture_deduction_qtl: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-rose-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Foreign Matter Cut (QTL)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.foreign_matter_deduction_qtl}
                      onChange={(e) => setFormData({ ...formData, foreign_matter_deduction_qtl: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-rose-400 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center p-2 rounded-lg bg-blue-950/40 border border-blue-900/40">
                  <span className="text-slate-300 font-semibold">Net Billable Weight (QTL):</span>
                  <span className="text-base font-mono font-extrabold text-cyan-400">
                    {billableWeight.toFixed(2)} QTL
                  </span>
                </div>
              </div>

              {/* Rate & Settlement */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Rate per QTL (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 2450.00"
                    value={formData.rate_per_qtl}
                    onChange={(e) => setFormData({ ...formData, rate_per_qtl: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Transport Freight (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.transport_charges}
                    onChange={(e) => setFormData({ ...formData, transport_charges: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Hamali / Labor (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.hamali_charges}
                    onChange={(e) => setFormData({ ...formData, hamali_charges: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Advance Cash/Bank (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.advance_paid}
                    onChange={(e) => setFormData({ ...formData, advance_paid: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              {/* Financial Calculation Banner */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-950/60 to-indigo-950/60 border border-blue-800/40 grid grid-cols-3 gap-3 text-center">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Gross Paddy Value</span>
                  <span className="text-base font-mono font-bold text-white">
                    ₹{grossAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Net Amount Payable</span>
                  <span className="text-base font-mono font-bold text-emerald-400">
                    ₹{netPayable.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Balance Due to Farmer</span>
                  <span className="text-base font-mono font-bold text-rose-400">
                    ₹{balancePayable.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Remarks</label>
                <input
                  type="text"
                  placeholder="Harvest lot details, village batch, field name..."
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-blue-900/40">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-2"
                >
                  {formSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Purchase & Create Lot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Purchase Voucher */}
      {printPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl p-6 font-sans">
            <div className="flex justify-between items-start border-b pb-3 mb-4">
              <div>
                <h3 className="text-xl font-black tracking-tight text-blue-950 uppercase">
                  {printPurchase.company_name || 'SWARNA AGRO MILLS LTD'}
                </h3>
                <p className="text-xs text-slate-600">{printPurchase.company_address || 'Industrial Area'}</p>
                <p className="text-xs text-slate-600 font-mono">GSTIN: {printPurchase.company_gstin || '36AABCU9603R1ZM'}</p>
              </div>
              <div className="text-right">
                <span className="px-2 py-1 rounded bg-amber-600 text-white font-mono text-xs font-bold block">
                  PADDY PURCHASE BILL
                </span>
                <span className="text-xs font-mono font-bold mt-1 block">{printPurchase.purchase_no}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-slate-100 rounded-lg">
              <div>
                <span className="text-slate-500 block">Farmer / Supplier:</span>
                <span className="font-extrabold text-sm">{printPurchase.supplier_name}</span>
                <span className="text-slate-500 block">{printPurchase.supplier_village}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Date & Vehicle:</span>
                <span className="font-mono font-semibold">{printPurchase.purchase_date}</span>
                <span className="text-slate-500 block font-mono">{printPurchase.vehicle_no}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Paddy Variety:</span>
                <span className="font-bold text-amber-800">{printPurchase.variety_name}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Bag Accounting:</span>
                <span className="font-mono">{printPurchase.total_bags} Bags ({printPurchase.bag_type})</span>
              </div>
            </div>

            <table className="w-full text-left text-xs border border-slate-300 rounded mb-4">
              <thead>
                <tr className="bg-slate-200 border-b border-slate-300">
                  <th className="p-2">Item Description</th>
                  <th className="p-2 text-right">Quantity</th>
                  <th className="p-2 text-right">Rate</th>
                  <th className="p-2 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                <tr>
                  <td className="p-2">Net Measured Weight</td>
                  <td className="p-2 text-right">{printPurchase.net_weight_qtl} QTL</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right">—</td>
                </tr>
                <tr>
                  <td className="p-2 text-rose-600">
                    Moisture Deduction ({printPurchase.moisture_pct}%)
                  </td>
                  <td className="p-2 text-right text-rose-600">-{printPurchase.moisture_deduction_qtl} QTL</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right">—</td>
                </tr>
                <tr className="bg-amber-50/60 font-semibold">
                  <td className="p-2">Billable Paddy Weight</td>
                  <td className="p-2 text-right font-bold">{printPurchase.billable_weight_qtl} QTL</td>
                  <td className="p-2 text-right">₹{printPurchase.rate_per_qtl}</td>
                  <td className="p-2 text-right font-bold">₹{printPurchase.gross_amount.toLocaleString()}</td>
                </tr>
                {printPurchase.transport_charges > 0 && (
                  <tr>
                    <td className="p-2 text-slate-600">Less: Transport Charges</td>
                    <td className="p-2 text-right">—</td>
                    <td className="p-2 text-right">—</td>
                    <td className="p-2 text-right text-rose-600">-₹{printPurchase.transport_charges}</td>
                  </tr>
                )}
                {printPurchase.hamali_charges > 0 && (
                  <tr>
                    <td className="p-2 text-slate-600">Less: Hamali Charges</td>
                    <td className="p-2 text-right">—</td>
                    <td className="p-2 text-right">—</td>
                    <td className="p-2 text-right text-rose-600">-₹{printPurchase.hamali_charges}</td>
                  </tr>
                )}
                <tr className="bg-slate-100 font-bold">
                  <td className="p-2 text-slate-800">Net Payable Amount</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right text-base text-blue-950">₹{printPurchase.net_payable_amount.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="p-2 text-emerald-700">Advance Paid at Gate</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right text-emerald-700">₹{printPurchase.advance_paid.toLocaleString()}</td>
                </tr>
                <tr className="bg-rose-50 font-bold text-rose-950">
                  <td className="p-2">BALANCE PAYABLE TO FARMER</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right">—</td>
                  <td className="p-2 text-right text-base">₹{printPurchase.balance_amount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-between items-end pt-6 text-[11px] text-slate-500 border-t">
              <div>
                <p>Recorded by: {printPurchase.creator_name || 'Authorized Officer'}</p>
                <p className="font-mono text-[10px]">Payment terms: Due per seasonal procurement</p>
              </div>
              <div className="text-center">
                <div className="w-28 border-b border-slate-400 mb-1" />
                <span>Farmer / Receiver Sign</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setPrintPurchase(null)}
                className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Voucher</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
