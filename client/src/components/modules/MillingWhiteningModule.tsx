import React, { useState, useEffect } from 'react';
import {
  Layers,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Factory,
  Sparkles,
  Droplets,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { MillingRun } from '../../types';

interface MillingWhiteningModuleProps {
  onBack: () => void;
}

export const MillingWhiteningModule: React.FC<MillingWhiteningModuleProps> = ({ onBack }) => {
  const [runs, setRuns] = useState<MillingRun[]>([]);
  const [summary, setSummary] = useState<any>({
    total_runs_today: 0,
    total_paddy_milled_qtl: 0,
    head_rice_produced_qtl: 0,
    avg_head_rice_yield: '0%'
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    paddy_variety: 'BPT 5204 Sona Masoori',
    milling_line: 'Main Automated Line 1 (120 MT/Day)',
    input_paddy_qtl: '300',
    head_rice_yield_pct: '67.4',
    polisher_mist_flow_lph: '18.0',
    supervisor_name: 'K. Satyanarayana'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getMillingRuns();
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
      await api.createMillingRun(formData);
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
      r.run_no.toLowerCase().includes(search.toLowerCase()) ||
      r.paddy_variety.toLowerCase().includes(search.toLowerCase()) ||
      r.milling_line.toLowerCase().includes(search.toLowerCase())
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
              <Layers className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Milling & Emery Whitening (రైస్ మిల్లింగ్ & పాలిషింగ్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Rubber roll de-husking, paddy separation, emery cone whitening & silky water mist friction polish
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Milling Batch (కొత్త మిల్లింగ్ రన్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-indigo-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Milling Runs Today</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_runs_today}</div>
          <span className="text-[10px] text-indigo-400">Lines operating</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Paddy Milled (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.total_paddy_milled_qtl}</div>
          <span className="text-[10px] text-slate-400">Intake into de-husker</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Head Rice Out (Qtl)</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.head_rice_produced_qtl}</div>
          <span className="text-[10px] text-slate-400">Silky Polished Rice</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-purple-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg HRY Recovery</span>
          <div className="text-2xl font-black text-purple-400 mt-1">{summary.avg_head_rice_yield}</div>
          <span className="text-[10px] text-slate-400">Standard Bench: 67.0%</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search run no, variety, milling line..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Milling Runs Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Run No</th>
                <th className="py-3 px-4">Variety & Line</th>
                <th className="py-3 px-4">Paddy In (Qtl)</th>
                <th className="py-3 px-4">Head Rice (Qtl)</th>
                <th className="py-3 px-4">Broken (Qtl)</th>
                <th className="py-3 px-4">Bran (Qtl)</th>
                <th className="py-3 px-4">Husk (Qtl)</th>
                <th className="py-3 px-4">HRY %</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-indigo-300">{item.run_no}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{item.paddy_variety}</div>
                    <div className="text-[10px] text-slate-400">{item.milling_line}</div>
                  </td>
                  <td className="py-3 px-4 font-bold text-amber-300 font-mono">{item.input_paddy_qtl} Qtl</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.output_head_rice_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{item.output_broken_rice_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono text-amber-200">{item.output_bran_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono text-slate-400">{item.output_husk_qtl} Qtl</td>
                  <td className="py-3 px-4 font-bold text-emerald-300 font-mono">{item.head_rice_yield_pct}%</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'COMPLETED'
                          ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                          : 'bg-indigo-950 border border-indigo-500/50 text-indigo-300 animate-pulse'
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

      {/* Modal: New Milling Run */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-indigo-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                Record Milling & Whitening Batch
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Paddy Variety *</label>
                  <select
                    value={formData.paddy_variety}
                    onChange={(e) => setFormData({ ...formData, paddy_variety: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="BPT 5204 Sona Masoori">BPT 5204 Sona Masoori</option>
                    <option value="1121 Pusa Basmati">1121 Pusa Basmati</option>
                    <option value="RNR 15048 Telangana Sona">RNR 15048 Telangana Sona</option>
                    <option value="IR 64 Coarse / Raw">IR 64 Coarse / Raw</option>
                    <option value="PR 126 High Recovery">PR 126 High Recovery</option>
                    <option value="Swarna (MTU 7029)">Swarna (MTU 7029)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Milling Line *</label>
                  <select
                    value={formData.milling_line}
                    onChange={(e) => setFormData({ ...formData, milling_line: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="Main Automated Line 1 (120 MT/Day)">Main Automated Line 1 (120 MT/Day)</option>
                    <option value="Line 2 (Basmati Silky Polish Line)">Line 2 (Basmati Silky Polish Line)</option>
                    <option value="Custom Milling Line 3">Custom Milling Line 3</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#070e24] p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Paddy Intake (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.input_paddy_qtl}
                    onChange={(e) => setFormData({ ...formData, input_paddy_qtl: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Expected HRY %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.head_rice_yield_pct}
                    onChange={(e) => setFormData({ ...formData, head_rice_yield_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Water Mist (LPH)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.polisher_mist_flow_lph}
                    onChange={(e) => setFormData({ ...formData, polisher_mist_flow_lph: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Milling Shift Supervisor</label>
                <input
                  type="text"
                  required
                  value={formData.supervisor_name}
                  onChange={(e) => setFormData({ ...formData, supervisor_name: e.target.value })}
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Record Milling Output</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
