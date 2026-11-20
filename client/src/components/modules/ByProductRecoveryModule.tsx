import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  TrendingUp,
  DollarSign,
  Droplet,
  Package,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { ByProductStock } from '../../types';

interface ByProductRecoveryModuleProps {
  onBack: () => void;
}

export const ByProductRecoveryModule: React.FC<ByProductRecoveryModuleProps> = ({ onBack }) => {
  const [products, setProducts] = useState<ByProductStock[]>([]);
  const [summary, setSummary] = useState<any>({
    total_byproduct_value: 0,
    bran_stock_qtl: 0,
    husk_stock_qtl: 0,
    broken_stock_qtl: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    product_id: '1',
    buyer_name: 'Godrej Agrovet / Solvent Extraction Plant',
    quantity_qtl: '50',
    rate_per_qtl: '2850',
    vehicle_no: 'AP 29 TA 8192'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getByProducts();
      setProducts(res.products);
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
      await api.createByProductSale({
        ...formData,
        product_id: parseInt(formData.product_id),
        quantity_qtl: parseFloat(formData.quantity_qtl),
        rate_per_qtl: parseFloat(formData.rate_per_qtl)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = products.filter((p) =>
    p.product_name.toLowerCase().includes(search.toLowerCase()) ||
    p.godown_location.toLowerCase().includes(search.toLowerCase())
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
              <RefreshCw className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                By-Product Recovery (ఉప-ఉత్పత్తులు)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              De-oiled rice bran (with oil %), boiler husk fuel & broken rice (Zero broken, 1/2 broken)
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Dispatch By-Product (బై-ప్రొడక్ట్ అమ్మకం)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Inventory Value</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">₹{summary.total_byproduct_value?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Current live market val</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Rice Bran (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.bran_stock_qtl} Qtl</div>
          <span className="text-[10px] text-slate-400">Oil: 18-22% Range</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Boiler Husk (Qtl)</span>
          <div className="text-2xl font-black text-blue-400 mt-1">{summary.husk_stock_qtl} Qtl</div>
          <span className="text-[10px] text-slate-400">Steam boiler fuel</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-purple-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Broken Rice (Qtl)</span>
          <div className="text-2xl font-black text-purple-400 mt-1">{summary.broken_stock_qtl} Qtl</div>
          <span className="text-[10px] text-slate-400">Zero & semi-broken</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by-product name, storage location..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Products Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">By-Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Bags Count</th>
                <th className="py-3 px-4">Market Rate (₹/Qtl)</th>
                <th className="py-3 px-4">Total Stock Value</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-semibold text-white">
                    {item.product_name}
                    {item.oil_content_pct ? (
                      <span className="block text-[10px] text-amber-300 font-mono">
                        Oil: {item.oil_content_pct}%
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.current_stock_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {item.current_bags > 0 ? `${item.current_bags} Bags` : 'Bulk Bunker'}
                  </td>
                  <td className="py-3 px-4 font-bold text-white font-mono">₹{item.rate_per_qtl}</td>
                  <td className="py-3 px-4 font-bold text-amber-300 font-mono">
                    ₹{(item.current_stock_qtl * item.rate_per_qtl).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{item.godown_location}</td>
                  <td className="py-3 px-4 text-[10px] text-slate-400">{item.last_updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Sale */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-emerald-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-emerald-400" />
                Dispatch By-Product Lot
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select By-Product *</label>
                <select
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.product_name} (Avail: {p.current_stock_qtl} Qtl)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Purchaser / Buyer *</label>
                <input
                  type="text"
                  required
                  value={formData.buyer_name}
                  onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
                  placeholder="e.g. Godrej Agrovet / Poultry Feed Mill"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.quantity_qtl}
                    onChange={(e) => setFormData({ ...formData, quantity_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rate (₹ / Qtl) *</label>
                  <input
                    type="number"
                    required
                    value={formData.rate_per_qtl}
                    onChange={(e) => setFormData({ ...formData, rate_per_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Vehicle Truck No *</label>
                <input
                  type="text"
                  required
                  value={formData.vehicle_no}
                  onChange={(e) => setFormData({ ...formData, vehicle_no: e.target.value })}
                  placeholder="e.g. AP 29 TA 8192"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
                />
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Generate Dispatch Slip</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
