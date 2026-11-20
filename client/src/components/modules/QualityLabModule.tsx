import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  Printer,
  X,
  Loader2,
  Sparkles,
  Percent,
  Ruler
} from 'lucide-react';
import { api } from '../../services/api';
import { QualityInspection } from '../../types';

interface QualityLabModuleProps {
  onBack: () => void;
}

export const QualityLabModule: React.FC<QualityLabModuleProps> = ({ onBack }) => {
  const [inspections, setInspections] = useState<QualityInspection[]>([]);
  const [summary, setSummary] = useState<any>({
    total_tests: 0,
    grade_a_count: 0,
    avg_moisture: 0,
    avg_yield: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<QualityInspection | null>(null);

  // New Test Form
  const [formData, setFormData] = useState({
    party_name: '',
    vehicle_no: '',
    paddy_variety: 'BPT 5204 (Sona Masoori)',
    moisture_pct: '14.0',
    grain_length_mm: '6.8',
    broken_pct: '3.0',
    foreign_matter_pct: '0.8',
    green_chalky_pct: '2.0',
    grade_status: 'GRADE_A',
    inspector_name: 'Quality Lab In-Charge',
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getQualityInspections();
      setInspections(res.inspections);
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

  const calculatePredictedYield = () => {
    const moisture = parseFloat(formData.moisture_pct) || 14;
    const broken = parseFloat(formData.broken_pct) || 3;
    const foreign = parseFloat(formData.foreign_matter_pct) || 1;
    let baseYield = 68.0;
    if (moisture > 14) baseYield -= (moisture - 14) * 0.8;
    baseYield -= (broken * 0.3) + (foreign * 0.5);
    return Math.max(55, Math.min(72, parseFloat(baseYield.toFixed(1))));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const predictedYield = calculatePredictedYield();
      await api.createQualityInspection({
        ...formData,
        moisture_pct: parseFloat(formData.moisture_pct),
        grain_length_mm: parseFloat(formData.grain_length_mm),
        broken_pct: parseFloat(formData.broken_pct),
        foreign_matter_pct: parseFloat(formData.foreign_matter_pct),
        green_chalky_pct: parseFloat(formData.green_chalky_pct),
        predicted_head_rice_yield_pct: predictedYield
      });
      setIsModalOpen(false);
      setFormData({
        party_name: '',
        vehicle_no: '',
        paddy_variety: 'BPT 5204 (Sona Masoori)',
        moisture_pct: '14.0',
        grain_length_mm: '6.8',
        broken_pct: '3.0',
        foreign_matter_pct: '0.8',
        green_chalky_pct: '2.0',
        grade_status: 'GRADE_A',
        inspector_name: 'Quality Lab In-Charge',
        remarks: ''
      });
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = inspections.filter(
    (i) =>
      i.sample_no.toLowerCase().includes(search.toLowerCase()) ||
      i.party_name.toLowerCase().includes(search.toLowerCase()) ||
      i.paddy_variety.toLowerCase().includes(search.toLowerCase()) ||
      i.vehicle_no.toLowerCase().includes(search.toLowerCase())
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
              <FlaskConical className="w-5 h-5 text-teal-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Quality Lab & Grading (క్వాలిటీ ల్యాబ్ & గ్రేడింగ్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Moisture test, grain length, broken %, green chalky & head rice yield prediction
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-teal-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Quality Inspection (కొత్త ల్యాబ్ టెస్ట్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-teal-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Lab Tests</span>
          <div className="text-2xl font-black text-white mt-1">{summary.total_tests}</div>
          <span className="text-[10px] text-teal-400">All samples tested</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Grade-A Approved</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{summary.grade_a_count}</div>
          <span className="text-[10px] text-slate-400">Premium export grade</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg Moisture %</span>
          <div className="text-2xl font-black text-blue-400 mt-1">{summary.avg_moisture}%</div>
          <span className="text-[10px] text-slate-400">Std Limit: 14.0%</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg HRY Recovery</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{summary.avg_yield}%</div>
          <span className="text-[10px] text-slate-400">Head Rice Yield target</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sample no, farmer/supplier name, variety, or truck vehicle no..."
          className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
        />
      </div>

      {/* Test Records Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Sample No</th>
                <th className="py-3 px-4">Date & Party</th>
                <th className="py-3 px-4">Variety & Truck</th>
                <th className="py-3 px-4">Moisture</th>
                <th className="py-3 px-4">Grain Length</th>
                <th className="py-3 px-4">Broken %</th>
                <th className="py-3 px-4">Est. Head Rice Yield</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-teal-300">{item.sample_no}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{item.party_name}</div>
                    <div className="text-[10px] text-slate-400">{item.inspection_date}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-amber-300">{item.paddy_variety}</span>
                    <span className="block text-[10px] text-slate-400 font-mono">{item.vehicle_no}</span>
                  </td>
                  <td className="py-3 px-4 font-bold">
                    <span className={item.moisture_pct > 14.5 ? 'text-rose-400' : 'text-emerald-400'}>
                      {item.moisture_pct}%
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono">{item.grain_length_mm} mm</td>
                  <td className="py-3 px-4 font-mono">{item.broken_pct}%</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 font-mono">
                    {item.predicted_head_rice_yield_pct}%
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.grade_status === 'GRADE_A'
                          ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                          : 'bg-amber-950 border border-amber-500/50 text-amber-300'
                      }`}
                    >
                      {item.grade_status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedInspection(item)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 hover:text-white"
                      title="View Lab Certificate"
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

      {/* Modal: Add New Test */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-teal-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-teal-400" />
                New Paddy Quality Test (ధాన్యం క్వాలిటీ టెస్ట్)
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Farmer / Supplier Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.party_name}
                    onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                    placeholder="e.g. Rajeshwar Reddy"
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Vehicle No *</label>
                  <input
                    type="text"
                    required
                    value={formData.vehicle_no}
                    onChange={(e) => setFormData({ ...formData, vehicle_no: e.target.value })}
                    placeholder="e.g. TS 02 UA 4821"
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Paddy Variety (రకం) *</label>
                <select
                  value={formData.paddy_variety}
                  onChange={(e) => setFormData({ ...formData, paddy_variety: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                >
                  <option value="BPT 5204 (Sona Masoori)">BPT 5204 (Sona Masoori)</option>
                  <option value="1121 Pusa Basmati">1121 Pusa Basmati</option>
                  <option value="1509 Pusa Basmati">1509 Pusa Basmati</option>
                  <option value="RNR 15048 (Telangana Sona)">RNR 15048 (Telangana Sona)</option>
                  <option value="PR 126 (Punjab / Haryana)">PR 126 (Punjab / Haryana)</option>
                  <option value="IR 64 Coarse Paddy">IR 64 Coarse Paddy</option>
                  <option value="Swarna (MTU 7029)">Swarna (MTU 7029)</option>
                  <option value="Gobindobhog (West Bengal)">Gobindobhog (West Bengal)</option>
                </select>
              </div>

              {/* Lab Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#070e24] p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Moisture % (తేమ)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.moisture_pct}
                    onChange={(e) => setFormData({ ...formData, moisture_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Grain Length (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.grain_length_mm}
                    onChange={(e) => setFormData({ ...formData, grain_length_mm: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Broken Grain %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.broken_pct}
                    onChange={(e) => setFormData({ ...formData, broken_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Foreign Matter %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.foreign_matter_pct}
                    onChange={(e) => setFormData({ ...formData, foreign_matter_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Green / Chalky %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.green_chalky_pct}
                    onChange={(e) => setFormData({ ...formData, green_chalky_pct: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0b1536] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-emerald-400 mb-1">Auto Yield Forecast</label>
                  <div className="px-2 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs font-bold text-emerald-300 font-mono">
                    {calculatePredictedYield()}% HRY
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Grade Determination</label>
                <select
                  value={formData.grade_status}
                  onChange={(e) => setFormData({ ...formData, grade_status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                >
                  <option value="GRADE_A">GRADE_A (Export & Premium Silky)</option>
                  <option value="COMMON">COMMON (Standard Milling Grade)</option>
                  <option value="REJECTED">REJECTED (High Moisture & Foreign Matter)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Remarks / Quality Notes</label>
                <textarea
                  rows={2}
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="Additional quality analysis notes..."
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Test Results & Print</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certificate Viewer Modal */}
      {selectedInspection && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedInspection(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center border-b pb-4 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                Official Grain Quality Test Certificate
              </span>
              <h3 className="text-lg font-black text-slate-900">QUALITY ASSURANCE LABORATORY</h3>
              <p className="text-xs text-slate-600">Sample Reference: {selectedInspection.sample_no}</p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Date:</span>
                <span className="font-bold">{selectedInspection.inspection_date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Farmer / Supplier:</span>
                <span className="font-bold">{selectedInspection.party_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Vehicle / Truck No:</span>
                <span className="font-mono font-bold">{selectedInspection.vehicle_no}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Paddy Variety:</span>
                <span className="font-bold text-amber-700">{selectedInspection.paddy_variety}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Moisture Percentage:</span>
                <span className="font-bold">{selectedInspection.moisture_pct}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Average Grain Length:</span>
                <span className="font-bold">{selectedInspection.grain_length_mm} mm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Broken Grain %:</span>
                <span className="font-bold">{selectedInspection.broken_pct}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Predicted Head Rice Yield:</span>
                <span className="font-bold text-emerald-700">{selectedInspection.predicted_head_rice_yield_pct}% HRY</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Final Quality Grade:</span>
                <span className="font-bold text-teal-800">{selectedInspection.grade_status}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
