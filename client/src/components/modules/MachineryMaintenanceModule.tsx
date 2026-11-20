import React, { useState, useEffect } from 'react';
import {
  Wrench,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  Settings,
  Cog,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { MachineryLog } from '../../types';

interface MachineryMaintenanceModuleProps {
  onBack: () => void;
}

export const MachineryMaintenanceModule: React.FC<MachineryMaintenanceModuleProps> = ({ onBack }) => {
  const [logs, setLogs] = useState<MachineryLog[]>([]);
  const [summary, setSummary] = useState<any>({
    total_machines_serviced: 0,
    total_maintenance_cost: 0,
    due_soon_count: 0,
    preventive_compliance_pct: '96%'
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    equipment_name: 'Pneumatic Rubber Roll De-Husker #1',
    machine_tag: 'RRL-01',
    maintenance_type: 'RUBBER_ROLL_CHANGE',
    operating_hours: '95',
    parts_replaced: 'Pair of 10" Heat-Resistant Rubber Rolls',
    technician_name: 'S. N. Murthy (Plant Engineer)',
    cost: '6800',
    next_service_due_hours: '100'
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getMaintenanceLogs();
      setLogs(res.logs);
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
      await api.createMaintenanceLog({
        ...formData,
        operating_hours: parseInt(formData.operating_hours),
        cost: parseFloat(formData.cost),
        next_service_due_hours: parseInt(formData.next_service_due_hours)
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = logs.filter(
    (l) =>
      l.equipment_name.toLowerCase().includes(search.toLowerCase()) ||
      l.machine_tag.toLowerCase().includes(search.toLowerCase()) ||
      l.technician_name.toLowerCase().includes(search.toLowerCase())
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
              <Wrench className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Mill Machinery Maintenance (మిషనరీ మెయింటెనెన్స్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Rubber roll operating hours, emery cone sieve screens, boiler maintenance & motor greasing logs
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold shadow-lg shadow-amber-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log Machine Service (కొత్త సర్వీస్ ఎంట్రీ)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Machines Serviced</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_machines_serviced}</div>
          <span className="text-[10px] text-amber-400">Recorded maintenance</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-rose-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Service Due Soon</span>
          <div className="text-2xl font-black text-rose-400 mt-1">{summary.due_soon_count}</div>
          <span className="text-[10px] text-slate-400">Need attention</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Preventive Compliance</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.preventive_compliance_pct}</div>
          <span className="text-[10px] text-slate-400">OEE performance</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Maintenance Cost</span>
          <div className="text-2xl font-black text-blue-400 mt-1">₹{summary.total_maintenance_cost?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Spares & technician fees</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search machine tag, equipment name, technician..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Tag & Date</th>
                <th className="py-3 px-4">Equipment Name</th>
                <th className="py-3 px-4">Maintenance Type</th>
                <th className="py-3 px-4">Running Hours</th>
                <th className="py-3 px-4">Parts Replaced</th>
                <th className="py-3 px-4">Technician</th>
                <th className="py-3 px-4">Cost</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-amber-300">{item.machine_tag}</span>
                    <span className="block text-[10px] text-slate-400">{item.service_date}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-white">{item.equipment_name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">{item.maintenance_type.replace(/_/g, ' ')}</td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {item.operating_hours} hrs
                    <span className="block text-[10px] text-slate-400 font-normal">Next: {item.next_service_due_hours} hrs</span>
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-xs truncate">{item.parts_replaced}</td>
                  <td className="py-3 px-4 text-slate-200">{item.technician_name}</td>
                  <td className="py-3 px-4 font-bold text-amber-300 font-mono">₹{item.cost.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'SERVICED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-950 text-rose-300 border border-rose-500/30 animate-pulse'
                      }`}
                    >
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Service Log */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-400" />
                Record Machinery Maintenance
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Equipment *</label>
                  <select
                    value={formData.equipment_name}
                    onChange={(e) => setFormData({ ...formData, equipment_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="Pneumatic Rubber Roll De-Husker #1">Rubber Roll De-Husker #1</option>
                    <option value="Pneumatic Rubber Roll De-Husker #2">Rubber Roll De-Husker #2</option>
                    <option value="Emery Cone Rice Whitener #1">Emery Cone Whitener #1</option>
                    <option value="Emery Cone Rice Whitener #2">Emery Cone Whitener #2</option>
                    <option value="Silky Water Mist Friction Polisher">Water Mist Friction Polisher</option>
                    <option value="Bichromatic AI Color Sorter">Bichromatic AI Color Sorter</option>
                    <option value="High-Pressure Steam Boiler">Steam Boiler (Husk Fired)</option>
                    <option value="Paddy Bucket Elevators & Belts">Paddy Bucket Elevators</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Machine Tag *</label>
                  <input
                    type="text"
                    required
                    value={formData.machine_tag}
                    onChange={(e) => setFormData({ ...formData, machine_tag: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Maintenance Type *</label>
                <select
                  value={formData.maintenance_type}
                  onChange={(e) => setFormData({ ...formData, maintenance_type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                >
                  <option value="RUBBER_ROLL_CHANGE">Rubber Roll Replacement (రబ్బర్ రోల్ మార్పు)</option>
                  <option value="SCREEN_SIEVE_CHANGE">Screen Sieve / Mesh Replacement</option>
                  <option value="PREVENTIVE_GREASING">Motor Bearing Greasing & Lubrication</option>
                  <option value="BOILER_INSPECTION">Boiler Pressure Relief & Safety Valve Check</option>
                  <option value="ELEVATOR_BELT_REPAIR">Elevator Belt Tension & Bucket Repair</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#070e24] p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Running Hours *</label>
                  <input
                    type="number"
                    required
                    value={formData.operating_hours}
                    onChange={(e) => setFormData({ ...formData, operating_hours: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Service Cost (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Next Due (Hrs) *</label>
                  <input
                    type="number"
                    required
                    value={formData.next_service_due_hours}
                    onChange={(e) => setFormData({ ...formData, next_service_due_hours: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Parts Replaced / Serviced</label>
                <input
                  type="text"
                  required
                  value={formData.parts_replaced}
                  onChange={(e) => setFormData({ ...formData, parts_replaced: e.target.value })}
                  placeholder="e.g. 10 inch diamond cut rubber rolls pair"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Technician / Engineer</label>
                <input
                  type="text"
                  required
                  value={formData.technician_name}
                  onChange={(e) => setFormData({ ...formData, technician_name: e.target.value })}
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Machine Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
