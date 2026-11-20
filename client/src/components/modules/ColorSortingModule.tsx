import React, { useState, useEffect } from 'react';
import {
  Scan,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Eye,
  Sliders,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { ColorSortingRun } from '../../types';

interface ColorSortingModuleProps {
  onBack: () => void;
}

export const ColorSortingModule: React.FC<ColorSortingModuleProps> = ({ onBack }) => {
  const [runs, setRuns] = useState<ColorSortingRun[]>([]);
  const [summary, setSummary] = useState<any>({
    total_runs: 0,
    accepted_sortex_rice_qtl: 0,
    rejected_defects_kg: 0,
    avg_sortex_purity: '99.88%'
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    chute_channels_active: '8',
    rice_grade: 'Sona Masoori Silky White (Sortex Grade)',
    input_feed_qtl: '150',
    operator_name: 'V. Prakash (Sortex Engineer)'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getColorSortingRuns();
      setRuns(res.runs);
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
      await api.createColorSortingRun({
        ...formData,
        chute_channels_active: parseInt(formData.chute_channels_active),
        input_feed_qtl: parseFloat(formData.input_feed_qtl)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = runs.filter(
    (r) =>
      r.batch_no.toLowerCase().includes(search.toLowerCase()) ||
      r.rice_grade.toLowerCase().includes(search.toLowerCase()) ||
      r.operator_name.toLowerCase().includes(search.toLowerCase())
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
              <Scan className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                AI Optical Color Sorting (కలర్ సార్టర్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              High-speed CCD cameras, black peck defect ejection, chalky separation & purity validation
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Sortex Run (కొత్త సార్టర్ బ్యాచ్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-cyan-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Sortex Runs</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_runs}</div>
          <span className="text-[10px] text-cyan-400">Optical camera passes</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Accepted Sortex Rice (Qtl)</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.accepted_sortex_rice_qtl}</div>
          <span className="text-[10px] text-slate-400">99.8%+ Pure export rice</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-rose-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Defects Ejected (Kg)</span>
          <div className="text-2xl font-black text-rose-400 mt-1">{summary.rejected_defects_kg} kg</div>
          <span className="text-[10px] text-slate-400">Black peck, chalky, pin glass</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg Sortex Purity</span>
          <div className="text-2xl font-black text-blue-400 mt-1">{summary.avg_sortex_purity}</div>
          <span className="text-[10px] text-slate-400">Standard Spec Met</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search batch no, rice grade, operator name..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Sorting Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Batch No</th>
                <th className="py-3 px-4">Rice Grade</th>
                <th className="py-3 px-4">Channels Active</th>
                <th className="py-3 px-4">Input Feed (Qtl)</th>
                <th className="py-3 px-4">Sortex Clean (Qtl)</th>
                <th className="py-3 px-4">Rejected (Kg)</th>
                <th className="py-3 px-4">Purity %</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-300">{item.batch_no}</td>
                  <td className="py-3 px-4 font-semibold text-white">{item.rice_grade}</td>
                  <td className="py-3 px-4 font-mono">{item.chute_channels_active} Chutes</td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{item.input_feed_qtl} Qtl</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.accepted_rice_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono text-rose-300">{item.rejected_defects_kg} kg</td>
                  <td className="py-3 px-4 font-bold text-cyan-300 font-mono">{item.purity_pct}%</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'PASS_COMPLETE'
                          ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                          : 'bg-cyan-950 border border-cyan-500/50 text-cyan-300 animate-pulse'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Run */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-cyan-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Scan className="w-5 h-5 text-cyan-400" />
                Launch Optical Color Sorting Run
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Rice Grade / Variety *</label>
                <select
                  value={formData.rice_grade}
                  onChange={(e) => setFormData({ ...formData, rice_grade: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                >
                  <option value="Sona Masoori Silky White (Sortex Grade)">Sona Masoori Silky White (Sortex Grade)</option>
                  <option value="1121 XXL Basmati (Creamy Sella Sortex)">1121 XXL Basmati (Creamy Sella Sortex)</option>
                  <option value="RNR 15048 Telangana Sona Crystal Grade">RNR 15048 Telangana Sona Crystal Grade</option>
                  <option value="IR 64 Parboiled Sortex Clean">IR 64 Parboiled Sortex Clean</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Active Chutes *</label>
                  <select
                    value={formData.chute_channels_active}
                    onChange={(e) => setFormData({ ...formData, chute_channels_active: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="4">4 Chutes</option>
                    <option value="6">6 Chutes</option>
                    <option value="8">8 Chutes (Full Capacity)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Input Feed (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.input_feed_qtl}
                    onChange={(e) => setFormData({ ...formData, input_feed_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Sortex Operator Name</label>
                <input
                  type="text"
                  required
                  value={formData.operator_name}
                  onChange={(e) => setFormData({ ...formData, operator_name: e.target.value })}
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Start Color Sorter</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
