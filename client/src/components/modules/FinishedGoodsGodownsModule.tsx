import React, { useState, useEffect } from 'react';
import {
  Boxes,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Warehouse,
  QrCode,
  Package,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { InventoryLot } from '../../types';

interface FinishedGoodsGodownsModuleProps {
  onBack: () => void;
}

export const FinishedGoodsGodownsModule: React.FC<FinishedGoodsGodownsModuleProps> = ({ onBack }) => {
  const [lots, setLots] = useState<InventoryLot[]>([]);
  const [summary, setSummary] = useState<any>({
    total_lots: 0,
    total_finished_rice_bags: 0,
    total_finished_rice_qtl: 0,
    total_broken_rice_qtl: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    item_name: 'Sri Thirumala Premium Sona Masoori Rice',
    item_type: 'HEAD_RICE',
    variety: 'BPT 5204',
    godown_name: 'Finished Goods Godown 1',
    stack_no: 'STACK-A01',
    bag_size_kg: '25',
    total_bags: '500',
    packaging_type: 'NON_WOVEN_BAG'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getInventoryLots();
      setLots(res.lots);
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
      await api.createInventoryLot({
        ...formData,
        bag_size_kg: parseInt(formData.bag_size_kg),
        total_bags: parseInt(formData.total_bags)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = lots.filter(
    (l) =>
      l.lot_no.toLowerCase().includes(search.toLowerCase()) ||
      l.item_name.toLowerCase().includes(search.toLowerCase()) ||
      l.godown_name.toLowerCase().includes(search.toLowerCase()) ||
      l.stack_no.toLowerCase().includes(search.toLowerCase())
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
              <Boxes className="w-5 h-5 text-violet-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Finished Goods & Godowns (రైస్ గోడౌన్ & స్టాక్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Bag packing (25kg/50kg), stack numbers, multi-godown storage, QR traceability & stock
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-violet-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Stock Lot (కొత్త స్టాక్ లాట్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-violet-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Active Lots</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_lots}</div>
          <span className="text-[10px] text-violet-400">Stack lots in mill</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Finished Rice Bags</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.total_finished_rice_bags}</div>
          <span className="text-[10px] text-slate-400">25kg & 50kg packed</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Rice Stock (Qtl)</span>
          <div className="text-2xl font-black text-blue-400 mt-1">{summary.total_finished_rice_qtl}</div>
          <span className="text-[10px] text-slate-400">Head rice inventory</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Broken Rice (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.total_broken_rice_qtl}</div>
          <span className="text-[10px] text-slate-400">Zero & 1/2 broken stock</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search lot no, product name, godown name, stack no..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Lots Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Lot No & Date</th>
                <th className="py-3 px-4">Item & Variety</th>
                <th className="py-3 px-4">Godown & Stack</th>
                <th className="py-3 px-4">Packaging Type</th>
                <th className="py-3 px-4">Bags Count</th>
                <th className="py-3 px-4">Total Weight</th>
                <th className="py-3 px-4">QR Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-violet-300">{item.lot_no}</span>
                    <span className="block text-[10px] text-slate-400">{item.manufacture_date}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{item.item_name}</div>
                    <div className="text-[10px] text-amber-300 font-medium">{item.variety}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-white">{item.godown_name}</div>
                    <div className="text-[10px] text-violet-400 font-mono font-bold">{item.stack_no}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {item.packaging_type.replace('_', ' ')} ({item.bag_size_kg}kg)
                  </td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{item.total_bags} Bags</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.total_weight_qtl} Qtl</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300 flex items-center gap-1 w-fit">
                      <QrCode className="w-3 h-3 text-cyan-400" />
                      {item.qr_code_ref}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Stock Lot */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-violet-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Boxes className="w-5 h-5 text-violet-400" />
                Add Finished Goods Stock Lot
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Product Description *</label>
                <input
                  type="text"
                  required
                  value={formData.item_name}
                  onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                  placeholder="e.g. Sri Thirumala Sona Masoori Rice (25kg)"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Item Category *</label>
                  <select
                    value={formData.item_type}
                    onChange={(e) => setFormData({ ...formData, item_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="HEAD_RICE">Head Rice (First Quality)</option>
                    <option value="BROKEN_RICE">Broken Rice (Nookalu)</option>
                    <option value="RICE_BRAN">Rice Bran (Thavudu)</option>
                    <option value="HUSK">Boiler Husk (Vooda)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Variety *</label>
                  <input
                    type="text"
                    required
                    value={formData.variety}
                    onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Godown Storage *</label>
                  <select
                    value={formData.godown_name}
                    onChange={(e) => setFormData({ ...formData, godown_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="Finished Goods Godown 1">Finished Goods Godown 1</option>
                    <option value="Finished Goods Godown 2">Finished Goods Godown 2</option>
                    <option value="Broken Rice Silo Shed">Broken Rice Silo Shed</option>
                    <option value="Export Packing Godown">Export Packing Godown</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Stack No (స్టాక్ నంబర్) *</label>
                  <input
                    type="text"
                    required
                    value={formData.stack_no}
                    onChange={(e) => setFormData({ ...formData, stack_no: e.target.value })}
                    placeholder="e.g. STACK-A02"
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bag Packing Size (kg) *</label>
                  <select
                    value={formData.bag_size_kg}
                    onChange={(e) => setFormData({ ...formData, bag_size_kg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="25">25 kg Bag</option>
                    <option value="50">50 kg Bag</option>
                    <option value="10">10 kg Retail Pack</option>
                    <option value="5">5 kg Retail Pack</option>
                    <option value="75">75 kg Jute Bag</option>
                    <option value="100">100 kg Big Jute Bag</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Bags Packed *</label>
                  <input
                    type="number"
                    required
                    value={formData.total_bags}
                    onChange={(e) => setFormData({ ...formData, total_bags: e.target.value })}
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Stock Lot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
