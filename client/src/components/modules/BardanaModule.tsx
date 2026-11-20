import React, { useState, useEffect } from 'react';
import {
  PackageCheck,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Package,
  Layers,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { BardanaEntry } from '../../types';

interface BardanaModuleProps {
  onBack: () => void;
}

export const BardanaModule: React.FC<BardanaModuleProps> = ({ onBack }) => {
  const [entries, setEntries] = useState<BardanaEntry[]>([]);
  const [summary, setSummary] = useState<any>({
    total_hdpe_bags: 0,
    total_jute_bags: 0,
    total_stock_value: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    bag_type: 'NEW_HDPE_25KG',
    transaction_type: 'INWARD_PURCHASE',
    quantity_bags: '2000',
    party_or_supplier: 'Shree Balaji PolyPack (Gujarat / Hyderabad)',
    rate_per_bag: '14.5',
    remarks: 'New printed HDPE rice bags'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getBardanaLedger();
      setEntries(res.entries);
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
      await api.createBardanaEntry({
        ...formData,
        quantity_bags: parseInt(formData.quantity_bags),
        rate_per_bag: parseFloat(formData.rate_per_bag)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = entries.filter(
    (e) =>
      e.bag_type.toLowerCase().includes(search.toLowerCase()) ||
      e.party_or_supplier.toLowerCase().includes(search.toLowerCase()) ||
      e.transaction_type.toLowerCase().includes(search.toLowerCase())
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
              <PackageCheck className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Bardana - Gunny Bags (బస్తాల నిర్వహణ / బార్దానా)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              New HDPE bags, Jute bags, supplier inward, packing issue, customer returns & stock tally
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white text-xs font-bold shadow-lg shadow-amber-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Bardana Transaction (కొత్త బస్తాల ఎంట్రీ)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">HDPE Bags Balance</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.total_hdpe_bags?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">25kg & 50kg poly bags</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Jute Gunny Bags</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.total_jute_bags?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">B-Twill FCI jute bags</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Bag Stock Value</span>
          <div className="text-2xl font-black text-blue-400 mt-1">₹{summary.total_stock_value?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Live bardana asset val</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search bag type, supplier, transaction type..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Bag Type</th>
                <th className="py-3 px-4">Transaction</th>
                <th className="py-3 px-4">Quantity (Bags)</th>
                <th className="py-3 px-4">Party / Line</th>
                <th className="py-3 px-4">Rate (₹/Bag)</th>
                <th className="py-3 px-4">Total Value</th>
                <th className="py-3 px-4">Stock Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-400">{item.entry_date}</td>
                  <td className="py-3 px-4 font-semibold text-white font-mono">{item.bag_type.replace(/_/g, ' ')}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.transaction_type === 'INWARD_PURCHASE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {item.transaction_type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{item.quantity_bags.toLocaleString()}</td>
                  <td className="py-3 px-4 text-slate-300">{item.party_or_supplier}</td>
                  <td className="py-3 px-4 font-mono">₹{item.rate_per_bag}</td>
                  <td className="py-3 px-4 font-bold text-amber-300 font-mono">₹{item.total_value.toLocaleString()}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.balance_stock_bags.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Entry */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-400" />
                Add Gunny Bag / Bardana Entry
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bag Type *</label>
                  <select
                    value={formData.bag_type}
                    onChange={(e) => setFormData({ ...formData, bag_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="NEW_HDPE_25KG">New HDPE 25kg (Printed)</option>
                    <option value="NEW_HDPE_50KG">New HDPE 50kg (Standard)</option>
                    <option value="USED_JUTE_50KG">Used Jute 50kg (B-Twill)</option>
                    <option value="USED_JUTE_100KG">Used Jute 100kg (A-Twill)</option>
                    <option value="CUSTOM_PRINTED_BAG">Custom Party Bag</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Transaction Type *</label>
                  <select
                    value={formData.transaction_type}
                    onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="INWARD_PURCHASE">Inward Purchase (కొనుగోలు)</option>
                    <option value="ISSUED_TO_PACKING">Issued to Packing Line (ప్యాకింగ్‌కు)</option>
                    <option value="RETURNED_FROM_PARTY">Returned from Party (వాపస్)</option>
                    <option value="DAMAGED_SCRAP">Damaged / Scrap (పాడైనవి)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity (Bags) *</label>
                  <input
                    type="number"
                    required
                    value={formData.quantity_bags}
                    onChange={(e) => setFormData({ ...formData, quantity_bags: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rate (₹ / Bag) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.rate_per_bag}
                    onChange={(e) => setFormData({ ...formData, rate_per_bag: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Party / Supplier / Mill Line *</label>
                <input
                  type="text"
                  required
                  value={formData.party_or_supplier}
                  onChange={(e) => setFormData({ ...formData, party_or_supplier: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Remarks</label>
                <input
                  type="text"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Bardana Entry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
