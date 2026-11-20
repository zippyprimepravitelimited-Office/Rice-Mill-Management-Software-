import React, { useState, useEffect } from 'react';
import {
  Truck,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  FileText,
  Printer,
  ShieldCheck,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { SalesDispatchOrder } from '../../types';

interface SalesDispatchModuleProps {
  onBack: () => void;
}

export const SalesDispatchModule: React.FC<SalesDispatchModuleProps> = ({ onBack }) => {
  const [orders, setOrders] = useState<SalesDispatchOrder[]>([]);
  const [summary, setSummary] = useState<any>({
    total_sales_value: 0,
    total_gst_collected: 0,
    total_dispatched_qtl: 0,
    total_dispatched_bags: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<SalesDispatchOrder | null>(null);

  const [formData, setFormData] = useState({
    buyer_name: 'Metro Cash & Carry India Pvt Ltd',
    buyer_state: 'Karnataka',
    buyer_gstin: '29AAACM1234A1ZP',
    item_description: 'Sri Thirumala 1121 Pusa Basmati Aged (50kg)',
    variety: '1121 Basmati',
    total_bags: '200',
    bag_size_kg: '50',
    total_weight_qtl: '100',
    rate_per_qtl: '8200',
    gst_rate_pct: '5.0',
    vehicle_no: 'KA 01 AF 4920',
    driver_name: 'Shankar Gowda',
    eway_bill_no: '241098234512'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getSalesDispatches();
      setOrders(res.orders);
      setSummary(res.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createSalesDispatch({
        ...formData,
        total_bags: parseInt(formData.total_bags),
        bag_size_kg: parseInt(formData.bag_size_kg),
        total_weight_qtl: parseFloat(formData.total_weight_qtl),
        rate_per_qtl: parseFloat(formData.rate_per_qtl),
        gst_rate_pct: parseFloat(formData.gst_rate_pct)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = orders.filter(
    (o) =>
      o.invoice_no.toLowerCase().includes(search.toLowerCase()) ||
      o.buyer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.vehicle_no.toLowerCase().includes(search.toLowerCase()) ||
      o.gate_pass_no.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto py-6 px-4 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0a1435]/90 p-4 rounded-2xl border border-blue-500/30">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Sales & Dispatch Challan (అమ్మకాలు & డిస్పాచ్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Commercial GST tax invoices, vehicle gate pass, GST E-Way bill & multi-state dispatch clearance
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Sales Invoice & Gate Pass (కొత్త బిల్లు)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Sales Value</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">₹{summary.total_sales_value?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Commercial billing</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-indigo-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">GST Collected</span>
          <div className="text-2xl font-black text-indigo-400 mt-1">₹{summary.total_gst_collected?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">CGST + SGST + IGST</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Dispatched (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.total_dispatched_qtl} Qtl</div>
          <span className="text-[10px] text-slate-400">Gross dispatch</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-purple-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Bags Dispatched</span>
          <div className="text-2xl font-black text-purple-400 mt-1">{summary.total_dispatched_bags} Bags</div>
          <span className="text-[10px] text-slate-400">Gate passed loaded</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice no, buyer name, vehicle truck no, gate pass..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Invoices Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Invoice No & Date</th>
                <th className="py-3 px-4">Buyer & State</th>
                <th className="py-3 px-4">Item & Variety</th>
                <th className="py-3 px-4">Weight (Qtl)</th>
                <th className="py-3 px-4">Rate (₹/Qtl)</th>
                <th className="py-3 px-4">GST (5%)</th>
                <th className="py-3 px-4">Grand Total</th>
                <th className="py-3 px-4">Vehicle & Gate Pass</th>
                <th className="py-3 px-4 text-center">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-blue-300">{item.invoice_no}</span>
                    <span className="block text-[10px] text-slate-400">{item.date}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{item.buyer_name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{item.buyer_state} • {item.buyer_gstin}</div>
                  </td>
                  <td className="py-3 px-4 text-amber-300 font-medium">{item.variety} ({item.total_bags} Bags)</td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{item.total_weight_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono">₹{item.rate_per_qtl}</td>
                  <td className="py-3 px-4 font-mono text-indigo-300">₹{item.gst_amount.toLocaleString()}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">₹{item.grand_total.toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    <div>{item.vehicle_no}</div>
                    <div className="text-[10px] text-cyan-400 font-bold">{item.gate_pass_no}</div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedInvoice(item)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 hover:text-white"
                      title="View & Print GST Invoice"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Invoice */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-blue-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-400" />
                Create GST Sales Invoice & Gate Pass
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Buyer / Party Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.buyer_name}
                    onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Destination State *</label>
                  <input
                    type="text"
                    required
                    value={formData.buyer_state}
                    onChange={(e) => setFormData({ ...formData, buyer_state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Buyer GSTIN Number</label>
                <input
                  type="text"
                  value={formData.buyer_gstin}
                  onChange={(e) => setFormData({ ...formData, buyer_gstin: e.target.value })}
                  placeholder="e.g. 36AAACS1429B1Z8"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Paddy / Rice Variety *</label>
                  <input
                    type="text"
                    required
                    value={formData.variety}
                    onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Bags *</label>
                  <input
                    type="number"
                    required
                    value={formData.total_bags}
                    onChange={(e) => setFormData({ ...formData, total_bags: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#070e24] p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Net Weight (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.total_weight_qtl}
                    onChange={(e) => setFormData({ ...formData, total_weight_qtl: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Rate (₹ / Qtl) *</label>
                  <input
                    type="number"
                    required
                    value={formData.rate_per_qtl}
                    onChange={(e) => setFormData({ ...formData, rate_per_qtl: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">GST Tax Slab</label>
                  <select
                    value={formData.gst_rate_pct}
                    onChange={(e) => setFormData({ ...formData, gst_rate_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white"
                  >
                    <option value="5.0">5% (Branded Rice)</option>
                    <option value="0.0">0% (Unbranded / Loose)</option>
                    <option value="18.0">18% (Custom Job Milling)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Vehicle Truck No *</label>
                  <input
                    type="text"
                    required
                    value={formData.vehicle_no}
                    onChange={(e) => setFormData({ ...formData, vehicle_no: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">GST E-Way Bill No</label>
                  <input
                    type="text"
                    value={formData.eway_bill_no}
                    onChange={(e) => setFormData({ ...formData, eway_bill_no: e.target.value })}
                    placeholder="12-digit E-Way Bill"
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Generate Invoice & Pass</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Print Viewer Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedInvoice(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center border-b pb-4 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Commercial Tax Invoice & Gate Pass
              </span>
              <h3 className="text-lg font-black text-slate-900">TAX INVOICE</h3>
              <p className="text-xs text-slate-600">Invoice: {selectedInvoice.invoice_no} • Gate Pass: {selectedInvoice.gate_pass_no}</p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Invoice Date:</span>
                <span className="font-bold">{selectedInvoice.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Billed To (Buyer):</span>
                <span className="font-bold">{selectedInvoice.buyer_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">State & GSTIN:</span>
                <span className="font-mono font-bold">{selectedInvoice.buyer_state} ({selectedInvoice.buyer_gstin})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Item Description:</span>
                <span className="font-bold">{selectedInvoice.variety} ({selectedInvoice.total_bags} Bags)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Weight & Rate:</span>
                <span className="font-bold">{selectedInvoice.total_weight_qtl} Qtl @ ₹{selectedInvoice.rate_per_qtl}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Taxable Value:</span>
                <span className="font-bold">₹{selectedInvoice.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">GST ({selectedInvoice.gst_rate_pct}%):</span>
                <span className="font-bold text-blue-700">₹{selectedInvoice.gst_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200 text-sm font-black">
                <span>Grand Total:</span>
                <span className="text-emerald-700">₹{selectedInvoice.grand_total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 font-mono text-[11px]">
                <span className="text-slate-500">Vehicle / Truck:</span>
                <span>{selectedInvoice.vehicle_no} (E-Way: {selectedInvoice.eway_bill_no})</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice & Pass</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
