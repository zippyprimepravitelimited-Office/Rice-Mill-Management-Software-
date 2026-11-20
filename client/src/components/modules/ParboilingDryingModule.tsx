import React, { useState, useEffect } from 'react';
import {
  Flame,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  Clock,
  Gauge,
  X,
  Loader2,
  Droplets,
  Wind
} from 'lucide-react';
import { api } from '../../services/api';
import { ParboilingBatch } from '../../types';

interface ParboilingDryingModuleProps {
  onBack: () => void;
}

export const ParboilingDryingModule: React.FC<ParboilingDryingModuleProps> = ({ onBack }) => {
  const [batches, setBatches] = useState<ParboilingBatch[]>([]);
  const [summary, setSummary] = useState<any>({
    total_batches: 0,
    active_drying_qtl: 0,
    completed_parboiled_qtl: 0,
    avg_boiler_pressure: '4.5 Bar'
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    soaking_vat_no: 'Vat #1 (Steam Soaking Vat)',
    paddy_variety: 'IR 64 Coarse Paddy',
    input_qtl: '200',
    process_type: 'SINGLE_BOILED',
    boiler_steam_pressure_bar: '4.5',
    initial_moisture_pct: '26.0',
    final_moisture_pct: '14.0',
    dryer_column_no: 'LSU Column Dryer #1',
    husk_fuel_used_kg: '650',
    operator_name: 'P. Nageshwar Rao'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getParboilingBatches();
      setBatches(res.batches);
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
      await api.createParboilingBatch({
        ...formData,
        input_qtl: parseFloat(formData.input_qtl),
        boiler_steam_pressure_bar: parseFloat(formData.boiler_steam_pressure_bar),
        initial_moisture_pct: parseFloat(formData.initial_moisture_pct),
        final_moisture_pct: parseFloat(formData.final_moisture_pct),
        husk_fuel_used_kg: parseFloat(formData.husk_fuel_used_kg)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = batches.filter(
    (b) =>
      b.batch_no.toLowerCase().includes(search.toLowerCase()) ||
      b.paddy_variety.toLowerCase().includes(search.toLowerCase()) ||
      b.soaking_vat_no.toLowerCase().includes(search.toLowerCase())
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
              <Flame className="w-5 h-5 text-orange-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Hydrothermal Parboiling & Drying (స్టీమింగ్, బాయిలింగ్ & డ్రైయర్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Soaking tanks, steam boiler pressure, LSU column dryers, and moisture conditioning
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg shadow-orange-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Parboiling Batch (కొత్త బాయిలింగ్ బ్యాచ్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-orange-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Batches</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_batches}</div>
          <span className="text-[10px] text-orange-400">Boiled & Steam cycles</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Active in Dryer (Qtl)</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.active_drying_qtl}</div>
          <span className="text-[10px] text-slate-400">LSU Column Dryer load</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Parboiled Ready (Qtl)</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.completed_parboiled_qtl}</div>
          <span className="text-[10px] text-slate-400">Ready for de-husking</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Boiler Pressure</span>
          <div className="text-2xl font-black text-blue-400 mt-1">{summary.avg_boiler_pressure}</div>
          <span className="text-[10px] text-slate-400">Safe Operating Range</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search batch no, vat no, paddy variety..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Batches Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Batch No</th>
                <th className="py-3 px-4">Process Type</th>
                <th className="py-3 px-4">Paddy Variety</th>
                <th className="py-3 px-4">Input (Qtl)</th>
                <th className="py-3 px-4">Vat & Dryer</th>
                <th className="py-3 px-4">Steam Pressure</th>
                <th className="py-3 px-4">Moisture Drop</th>
                <th className="py-3 px-4">Husk Fuel (Kg)</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-orange-300">{item.batch_no}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-white">{item.process_type.replace('_', ' ')}</span>
                    <span className="block text-[10px] text-slate-400">{item.start_time}</span>
                  </td>
                  <td className="py-3 px-4 text-amber-300 font-medium">{item.paddy_variety}</td>
                  <td className="py-3 px-4 font-bold text-white font-mono">{item.input_qtl} Qtl</td>
                  <td className="py-3 px-4 text-slate-300">
                    <div>{item.soaking_vat_no}</div>
                    <div className="text-[10px] text-slate-400">{item.dryer_column_no}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-blue-300">{item.boiler_steam_pressure_bar} Bar</td>
                  <td className="py-3 px-4 font-mono">
                    <span className="text-rose-400">{item.initial_moisture_pct}%</span>
                    <span className="text-slate-500"> ➔ </span>
                    <span className="text-emerald-400 font-bold">{item.final_moisture_pct}%</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{item.husk_fuel_used_kg} kg</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'COMPLETED'
                          ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                          : 'bg-amber-950 border border-amber-500/50 text-amber-300 animate-pulse'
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

      {/* Modal: New Batch */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-orange-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                Start Parboiling & Drying Batch
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Process Type *</label>
                  <select
                    value={formData.process_type}
                    onChange={(e) => setFormData({ ...formData, process_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="SINGLE_BOILED">Single Boiled (Parboiled Rice)</option>
                    <option value="STEAM_RICE">Steam Rice (High Temperature Steam)</option>
                    <option value="DOUBLE_BOILED">Double Boiled (Traditional Kerala/Bengal)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Input Paddy (Quintals) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.input_qtl}
                    onChange={(e) => setFormData({ ...formData, input_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Soaking Vat *</label>
                  <select
                    value={formData.soaking_vat_no}
                    onChange={(e) => setFormData({ ...formData, soaking_vat_no: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="Vat #1 (Steam Tank)">Vat #1 (Steam Tank)</option>
                    <option value="Vat #2 (Soaking Tank)">Vat #2 (Soaking Tank)</option>
                    <option value="Vat #3 (Hot Water Tank)">Vat #3 (Hot Water Tank)</option>
                    <option value="Vat #4 (Continuous Soaker)">Vat #4 (Continuous Soaker)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Dryer Column *</label>
                  <select
                    value={formData.dryer_column_no}
                    onChange={(e) => setFormData({ ...formData, dryer_column_no: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="LSU Column Dryer #1">LSU Column Dryer #1 (24 MT)</option>
                    <option value="LSU Column Dryer #2">LSU Column Dryer #2 (24 MT)</option>
                    <option value="Recirculating Batch Dryer A">Recirculating Batch Dryer A</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#070e24] p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Boiler Steam (Bar)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.boiler_steam_pressure_bar}
                    onChange={(e) => setFormData({ ...formData, boiler_steam_pressure_bar: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Start Moisture %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.initial_moisture_pct}
                    onChange={(e) => setFormData({ ...formData, initial_moisture_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Target Moisture %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.final_moisture_pct}
                    onChange={(e) => setFormData({ ...formData, final_moisture_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Start Parboiling Cycle</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
