import React, { useState, useEffect } from 'react';
import {
  Shuffle,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Clock,
  Truck,
  Building,
  X,
  Loader2,
  FileText
} from 'lucide-react';
import { api } from '../../services/api';
import { CustomMillingJob } from '../../types';

interface CustomMillingModuleProps {
  onBack: () => void;
}

export const CustomMillingModule: React.FC<CustomMillingModuleProps> = ({ onBack }) => {
  const [jobs, setJobs] = useState<CustomMillingJob[]>([]);
  const [summary, setSummary] = useState<any>({
    total_cmr_jobs: 0,
    total_received_paddy_qtl: 0,
    total_rice_delivered_qtl: 0,
    pending_cmr_rice_qtl: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: 'Telangana Civil Supplies Corporation (Suryapet)',
    party_type: 'GOVT_CIVIL_SUPPLIES',
    state: 'Telangana',
    received_paddy_qtl: '1000',
    received_bags: '2000',
    agreed_outturn_ratio_pct: '67.0',
    milling_charge_per_qtl: '25.0'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomMillingJobs();
      setJobs(res.jobs);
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
      await api.createCustomMillingJob({
        ...formData,
        received_paddy_qtl: parseFloat(formData.received_paddy_qtl),
        received_bags: parseInt(formData.received_bags),
        agreed_outturn_ratio_pct: parseFloat(formData.agreed_outturn_ratio_pct),
        milling_charge_per_qtl: parseFloat(formData.milling_charge_per_qtl)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = jobs.filter(
    (j) =>
      j.job_no.toLowerCase().includes(search.toLowerCase()) ||
      j.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      j.state.toLowerCase().includes(search.toLowerCase())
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
              <Shuffle className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Custom Milling - CMR (కస్టమ్ మిల్లింగ్ / జాబ్ వర్క్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Govt Civil Supplies & Private party paddy intake, outturn ratio (67% Raw / 68% Boiled), delivery challan
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-sky-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New CMR Paddy Agreement (కొత్త CMR అలాట్‌మెంట్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-sky-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total CMR Agreements</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_cmr_jobs}</div>
          <span className="text-[10px] text-sky-400">Govt & Private jobs</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Received Paddy (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.total_received_paddy_qtl}</div>
          <span className="text-[10px] text-slate-400">Paddy in godown</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Delivered Rice (Qtl)</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.total_rice_delivered_qtl}</div>
          <span className="text-[10px] text-slate-400">Dispatched to FCI / State</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-rose-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Pending Delivery (Qtl)</span>
          <div className="text-2xl font-black text-rose-400 mt-1">{summary.pending_cmr_rice_qtl}</div>
          <span className="text-[10px] text-slate-400">CMR Quota Balance</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search CMR job no, agency name, state..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Jobs Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Job No & Type</th>
                <th className="py-3 px-4">Customer / Agency</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4">Paddy In (Qtl)</th>
                <th className="py-3 px-4">Outturn %</th>
                <th className="py-3 px-4">Expected Rice</th>
                <th className="py-3 px-4">Delivered</th>
                <th className="py-3 px-4">Pending</th>
                <th className="py-3 px-4">Milling Fee</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-sky-300">{item.job_no}</td>
                  <td className="py-3 px-4 font-semibold text-white">{item.customer_name}</td>
                  <td className="py-3 px-4 text-slate-300">{item.state}</td>
                  <td className="py-3 px-4 font-bold text-amber-300 font-mono">
                    {item.received_paddy_qtl} Qtl
                    <span className="block text-[10px] text-slate-400 font-normal">({item.received_bags} Bags)</span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">{item.agreed_outturn_ratio_pct}%</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{item.expected_rice_qtl} Qtl</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{item.delivered_rice_qtl} Qtl</td>
                  <td className="py-3 px-4 font-bold text-rose-400 font-mono">{item.pending_delivery_qtl} Qtl</td>
                  <td className="py-3 px-4 font-mono font-bold text-white">₹{item.total_bill_amount.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.job_status === 'COMPLETED'
                          ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                          : 'bg-amber-950 border border-amber-500/50 text-amber-300'
                      }`}
                    >
                      {item.job_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Job */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-sky-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Shuffle className="w-5 h-5 text-sky-400" />
                Register Custom Milling / CMR Agreement
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Customer / Agency Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  placeholder="e.g. Telangana Civil Supplies Corporation"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Party Category *</label>
                  <select
                    value={formData.party_type}
                    onChange={(e) => setFormData({ ...formData, party_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="GOVT_CIVIL_SUPPLIES">Government Civil Supplies (FCI)</option>
                    <option value="PRIVATE_MILLER">Private Miller / Job Work</option>
                    <option value="TRADER">Wholesale Grain Trader</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">State (రాష్ట్రం) *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Received Paddy (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.received_paddy_qtl}
                    onChange={(e) => setFormData({ ...formData, received_paddy_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bags Count *</label>
                  <input
                    type="number"
                    required
                    value={formData.received_bags}
                    onChange={(e) => setFormData({ ...formData, received_bags: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Outturn Ratio % *</label>
                  <select
                    value={formData.agreed_outturn_ratio_pct}
                    onChange={(e) => setFormData({ ...formData, agreed_outturn_ratio_pct: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="67.0">67.0% (Govt Standard for Raw Rice)</option>
                    <option value="68.0">68.0% (Govt Standard for Parboiled Rice)</option>
                    <option value="66.0">66.0% (Private Milling Custom)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Milling Fee (₹/Qtl) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formData.milling_charge_per_qtl}
                    onChange={(e) => setFormData({ ...formData, milling_charge_per_qtl: e.target.value })}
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save CMR Agreement</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
