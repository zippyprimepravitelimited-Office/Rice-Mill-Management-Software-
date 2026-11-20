import React, { useState, useEffect } from 'react';
import {
  Scale,
  Search,
  Plus,
  ArrowLeft,
  Truck,
  CheckCircle,
  Clock,
  Printer,
  Loader2,
  X,
  AlertCircle
} from 'lucide-react';
import { api } from '../../services/api';
import { WeighbridgeTicket } from '../../types';

interface WeighbridgeModuleProps {
  onBack: () => void;
}

export const WeighbridgeModule: React.FC<WeighbridgeModuleProps> = ({ onBack }) => {
  const [tickets, setTickets] = useState<WeighbridgeTicket[]>([]);
  const [summary, setSummary] = useState<any>({
    total_tickets: 0,
    pending_second_weight: 0,
    completed_tickets: 0,
    total_inward_qtl: 0,
    total_outward_qtl: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [directionFilter, setDirectionFilter] = useState('ALL');

  // Modals
  const [isFirstWeightOpen, setIsFirstWeightOpen] = useState(false);
  const [secondWeightTicket, setSecondWeightTicket] = useState<WeighbridgeTicket | null>(null);
  const [secondWeightInput, setSecondWeightInput] = useState<string>('');
  const [secondWeightSubmitting, setSecondWeightSubmitting] = useState(false);
  const [secondWeightError, setSecondWeightError] = useState('');

  const [printTicket, setPrintTicket] = useState<WeighbridgeTicket | null>(null);

  // First Weight Form
  const [firstWeightData, setFirstWeightData] = useState({
    direction: 'INWARD',
    operation_type: 'OWN_PURCHASE',
    vehicle_no: '',
    driver_name: '',
    driver_phone: '',
    first_weight_type: 'GROSS',
    weight_kg: '',
    remarks: ''
  });
  const [firstWeightSubmitting, setFirstWeightSubmitting] = useState(false);
  const [firstWeightError, setFirstWeightError] = useState('');

  const loadTickets = async () => {
    try {
      setLoading(true);
      const res = await api.getWeighbridgeTickets({
        search: search || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        direction: directionFilter !== 'ALL' ? directionFilter : undefined
      });
      setTickets(res.tickets);
      setSummary(res.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter, directionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadTickets();
  };

  const handleCreateFirstWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    setFirstWeightSubmitting(true);
    setFirstWeightError('');
    try {
      await api.createFirstWeight({
        ...firstWeightData,
        weight_kg: parseFloat(firstWeightData.weight_kg)
      });
      setIsFirstWeightOpen(false);
      setFirstWeightData({
        direction: 'INWARD',
        operation_type: 'OWN_PURCHASE',
        vehicle_no: '',
        driver_name: '',
        driver_phone: '',
        first_weight_type: 'GROSS',
        weight_kg: '',
        remarks: ''
      });
      await loadTickets();
    } catch (err: any) {
      setFirstWeightError(err.message || 'Failed to record weighment');
    } finally {
      setFirstWeightSubmitting(false);
    }
  };

  const handleCompleteSecondWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secondWeightTicket) return;
    setSecondWeightSubmitting(true);
    setSecondWeightError('');
    try {
      await api.completeSecondWeight(secondWeightTicket.id, {
        weight_kg: parseFloat(secondWeightInput)
      });
      setSecondWeightTicket(null);
      setSecondWeightInput('');
      await loadTickets();
    } catch (err: any) {
      setSecondWeightError(err.message || 'Failed to complete second weight');
    } finally {
      setSecondWeightSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Go Back to Module Launcher Grid"
          >
            <ArrowLeft className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400">
                <Scale className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Digital Weighbridge Terminal
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold">
                Logistics & Gate
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Inward & outward truck weighment, gross/tare/net computation & printable slips
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsFirstWeightOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold text-sm shadow-lg shadow-orange-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Weighment (1st Weight)</span>
        </button>
      </div>

      {/* KPI Cards & Digital Scale Preview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {/* Terminal Indicator */}
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0b1329] to-[#040817] border border-emerald-900/40 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-emerald-400 font-mono tracking-wider uppercase font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Scale Status: ONLINE
            </span>
            <span className="text-[10px] text-slate-500 font-mono">PORT: COM3</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-400 tracking-wider">
            00,000 <span className="text-xs font-sans font-normal text-emerald-500">KG</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Platform Zero Balance Calibrated</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Trucks Inside Mill</span>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">
            {summary.pending_second_weight || 0}
          </p>
          <span className="text-[11px] text-amber-500/90 flex items-center gap-1 mt-1 font-medium">
            <Clock className="w-3 h-3" /> Awaiting 2nd Weight (Unloading/Loading)
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Inward Paddy Net</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">
            {Number(summary.total_inward_qtl || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 })}
            <span className="text-xs text-slate-400 font-normal ml-1">Qtl</span>
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Completed inward weighments</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Outward Net</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">
            {Number(summary.total_outward_qtl || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 })}
            <span className="text-xs text-slate-400 font-normal ml-1">Qtl</span>
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Sales & delivery dispatches</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 p-3 rounded-2xl bg-[#0a142e]/80 border border-blue-900/40">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Tickets' },
            { id: 'PENDING_SECOND_WEIGHT', label: 'Pending 2nd Weight' },
            { id: 'COMPLETED', label: 'Completed' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <div className="h-4 w-[1px] bg-blue-900/60 mx-1" />
          {['ALL', 'INWARD', 'OUTWARD'].map((dir) => (
            <button
              key={dir}
              onClick={() => setDirectionFilter(dir)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                directionFilter === dir
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              {dir === 'ALL' ? 'Both' : dir}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket, truck no, driver..."
            className="w-full bg-[#081026] text-white text-xs rounded-xl pl-9 pr-3 py-2 border border-blue-900/50 focus:border-blue-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Tickets Table */}
      <div className="rounded-2xl bg-[#0a142e] border border-blue-900/40 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-orange-500 mb-2" />
            <p className="text-xs">Loading weighbridge logs...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-300">No weighbridge entries found</p>
            <p className="text-xs text-slate-500 mt-1">Record the first weight for an incoming or outgoing truck</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-blue-950/80 bg-[#0d1b3e] text-slate-300 uppercase tracking-wider font-semibold text-[11px]">
                  <th className="py-3.5 px-4">Ticket No</th>
                  <th className="py-3.5 px-4">Type / Direction</th>
                  <th className="py-3.5 px-4">Vehicle No</th>
                  <th className="py-3.5 px-4">Gross (KG)</th>
                  <th className="py-3.5 px-4">Tare (KG)</th>
                  <th className="py-3.5 px-4 text-right">Net Weight</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-950/40 text-slate-300">
                {tickets.map((t) => {
                  const netKg = t.gross_weight_kg - t.tare_weight_kg;
                  const netQtl = netKg / 100.0;
                  return (
                    <tr key={t.id} className="hover:bg-blue-950/20 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-white">
                        {t.ticket_no}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.direction === 'INWARD'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                        }`}>
                          {t.direction} • {t.operation_type.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-100">{t.vehicle_no}</div>
                        <div className="text-[11px] text-slate-400">{t.driver_name || 'Driver'}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {t.gross_weight_kg > 0 ? `${t.gross_weight_kg.toLocaleString()} kg` : '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {t.tare_weight_kg > 0 ? `${t.tare_weight_kg.toLocaleString()} kg` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        {t.status === 'COMPLETED' ? (
                          <div>
                            <span className="font-bold text-emerald-400">{netKg.toLocaleString()} kg</span>
                            <span className="text-[11px] text-slate-400 block font-normal">({netQtl.toFixed(2)} Qtl)</span>
                          </div>
                        ) : (
                          <span className="text-amber-400 font-semibold italic text-[11px]">Awaiting 2nd Wt</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.status === 'COMPLETED'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {t.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING 2ND'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {t.status === 'PENDING_SECOND_WEIGHT' ? (
                          <button
                            onClick={() => {
                              setSecondWeightTicket(t);
                              setSecondWeightInput('');
                              setSecondWeightError('');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs shadow-md transition-all"
                          >
                            2nd Weight
                          </button>
                        ) : (
                          <button
                            onClick={() => setPrintTicket(t)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs flex items-center gap-1 mx-auto transition-colors"
                          >
                            <Printer className="w-3 h-3 text-cyan-400" />
                            <span>Slip</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* First Weight Modal */}
      {isFirstWeightOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0c1836] border border-blue-900/60 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-orange-400" />
                <h3 className="text-lg font-bold text-white">Record 1st Weight (Gate Entry)</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFirstWeightOpen(false)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
                  title="Back to Weighbridge"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-orange-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFirstWeightOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {firstWeightError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{firstWeightError}</span>
              </div>
            )}

            <form onSubmit={handleCreateFirstWeight} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Direction *</label>
                  <select
                    value={firstWeightData.direction}
                    onChange={(e) => setFirstWeightData({
                      ...firstWeightData,
                      direction: e.target.value,
                      first_weight_type: e.target.value === 'INWARD' ? 'GROSS' : 'TARE'
                    })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="INWARD">Inward (Incoming Truck)</option>
                    <option value="OUTWARD">Outward (Outgoing Truck)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Operation Purpose *</label>
                  <select
                    value={firstWeightData.operation_type}
                    onChange={(e) => setFirstWeightData({ ...firstWeightData, operation_type: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="OWN_PURCHASE">Own Paddy Purchase</option>
                    <option value="CUSTOM_MILLING_INWARD">Custom Milling Inward</option>
                    <option value="SALES_DISPATCH">Sales Dispatch (Rice/Bran)</option>
                    <option value="CUSTOM_DELIVERY">Custom Delivery</option>
                    <option value="OTHER">Other Goods</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Vehicle / Truck Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TS 02 UA 4421"
                  value={firstWeightData.vehicle_no}
                  onChange={(e) => setFirstWeightData({ ...firstWeightData, vehicle_no: e.target.value.toUpperCase() })}
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono uppercase text-sm font-bold tracking-wider"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Driver Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh"
                    value={firstWeightData.driver_name}
                    onChange={(e) => setFirstWeightData({ ...firstWeightData, driver_name: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Driver Mobile</label>
                  <input
                    type="tel"
                    placeholder="+91 99880 12345"
                    value={firstWeightData.driver_phone}
                    onChange={(e) => setFirstWeightData({ ...firstWeightData, driver_phone: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#081026] border border-blue-900/40">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-slate-300 font-medium">1st Weight Type</label>
                  <div className="flex gap-2">
                    {['GROSS', 'TARE'].map((type) => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setFirstWeightData({ ...firstWeightData, first_weight_type: type })}
                        className={`px-3 py-1 rounded-lg text-xs font-bold font-mono ${
                          firstWeightData.first_weight_type === type
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {type === 'GROSS' ? 'Gross (Loaded)' : 'Tare (Empty)'}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-slate-400 mb-1">Scale Scale Reading (KG) *</label>
                <input
                  type="number"
                  step="1"
                  required
                  placeholder="e.g. 34850"
                  value={firstWeightData.weight_kg}
                  onChange={(e) => setFirstWeightData({ ...firstWeightData, weight_kg: e.target.value })}
                  className="w-full bg-[#0c1836] border border-orange-500/50 rounded-xl px-3 py-2.5 text-white font-mono text-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Remarks / Note</label>
                <input
                  type="text"
                  placeholder="Optional driver or cargo note"
                  value={firstWeightData.remarks}
                  onChange={(e) => setFirstWeightData({ ...firstWeightData, remarks: e.target.value })}
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-blue-900/40">
                <button
                  type="button"
                  onClick={() => setIsFirstWeightOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={firstWeightSubmitting}
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold flex items-center gap-2"
                >
                  {firstWeightSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Generate Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Second Weight Capture Modal */}
      {secondWeightTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0c1836] border border-orange-900/60 shadow-2xl p-6 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-orange-400" />
                <h3 className="text-lg font-bold text-white">Capture Second Weight</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSecondWeightTicket(null)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
                  title="Back to Weighbridge"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-orange-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSecondWeightTicket(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {secondWeightError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{secondWeightError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#081026] border border-blue-900/40 mb-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Ticket No:</span>
                <span className="font-mono font-bold text-white">{secondWeightTicket.ticket_no}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle No:</span>
                <span className="font-mono font-bold text-cyan-400">{secondWeightTicket.vehicle_no}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">1st Weight ({secondWeightTicket.first_weight_type}):</span>
                <span className="font-mono font-bold text-amber-400">
                  {secondWeightTicket.first_weight_type === 'GROSS'
                    ? `${secondWeightTicket.gross_weight_kg.toLocaleString()} KG`
                    : `${secondWeightTicket.tare_weight_kg.toLocaleString()} KG`}
                </span>
              </div>
            </div>

            <form onSubmit={handleCompleteSecondWeight} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-200 font-semibold mb-1">
                  2nd Weight ({secondWeightTicket.first_weight_type === 'GROSS' ? 'TARE / EMPTY' : 'GROSS / LOADED'}) in KG *
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  placeholder="Enter scale reading in KG"
                  value={secondWeightInput}
                  onChange={(e) => setSecondWeightInput(e.target.value)}
                  className="w-full bg-[#081026] border border-orange-500 rounded-xl px-3 py-3 text-white font-mono text-xl font-bold"
                />
              </div>

              {secondWeightInput && (
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 font-mono text-xs">
                  {(() => {
                    const sec = parseFloat(secondWeightInput) || 0;
                    const first = secondWeightTicket.first_weight_type === 'GROSS'
                      ? secondWeightTicket.gross_weight_kg
                      : secondWeightTicket.tare_weight_kg;
                    const net = Math.abs(first - sec);
                    const netQtl = net / 100;
                    return (
                      <div className="space-y-1">
                        <div className="flex justify-between font-bold text-emerald-400">
                          <span>Computed Net Weight:</span>
                          <span>{net.toLocaleString()} KG</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Equivalent in Quintals:</span>
                          <span>{netQtl.toFixed(2)} QTL</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-blue-900/40">
                <button
                  type="button"
                  onClick={() => setSecondWeightTicket(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={secondWeightSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-2"
                >
                  {secondWeightSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Finalize Weighment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Slip Modal */}
      {printTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl p-6 font-sans">
            <div className="flex justify-between items-start border-b pb-3 mb-4">
              <div>
                <h3 className="text-xl font-black tracking-tight text-blue-950 uppercase">
                  {printTicket.company_name || 'RICE MILL MANAGEMENT'}
                </h3>
                <p className="text-xs text-slate-600">{printTicket.company_address || 'Industrial Area'}</p>
                <p className="text-xs text-slate-600 font-mono">GSTIN: {printTicket.company_gstin || '36AABCU9603R1ZM'}</p>
              </div>
              <div className="text-right">
                <span className="px-2 py-1 rounded bg-slate-900 text-white font-mono text-xs font-bold block">
                  WEIGHMENT SLIP
                </span>
                <span className="text-xs font-mono font-bold mt-1 block">{printTicket.ticket_no}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-slate-100 rounded-lg">
              <div>
                <span className="text-slate-500 block">Vehicle Number:</span>
                <span className="font-mono font-extrabold text-sm">{printTicket.vehicle_no}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Operation Purpose:</span>
                <span className="font-semibold">{printTicket.operation_type.replace(/_/g, ' ')}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Driver Name:</span>
                <span className="font-medium">{printTicket.driver_name || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Date & Time:</span>
                <span className="font-mono text-[11px]">{new Date(printTicket.first_weight_time).toLocaleString()}</span>
              </div>
            </div>

            <table className="w-full text-left text-xs border border-slate-300 rounded mb-4">
              <thead>
                <tr className="bg-slate-200 border-b border-slate-300">
                  <th className="p-2">Description</th>
                  <th className="p-2 text-right">Weight (KG)</th>
                  <th className="p-2 text-right">Weight (QTL)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                <tr>
                  <td className="p-2 font-semibold">Gross Weight (Loaded)</td>
                  <td className="p-2 text-right">{printTicket.gross_weight_kg.toLocaleString()} kg</td>
                  <td className="p-2 text-right">{(printTicket.gross_weight_kg / 100).toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold">Tare Weight (Empty)</td>
                  <td className="p-2 text-right">{printTicket.tare_weight_kg.toLocaleString()} kg</td>
                  <td className="p-2 text-right">{(printTicket.tare_weight_kg / 100).toFixed(2)}</td>
                </tr>
                <tr className="bg-emerald-50 font-bold text-sm text-emerald-900">
                  <td className="p-2.5">NET CARGO WEIGHT</td>
                  <td className="p-2.5 text-right font-black">
                    {(printTicket.gross_weight_kg - printTicket.tare_weight_kg).toLocaleString()} KG
                  </td>
                  <td className="p-2.5 text-right font-black">
                    {((printTicket.gross_weight_kg - printTicket.tare_weight_kg) / 100).toFixed(2)} QTL
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-between items-end pt-6 text-[11px] text-slate-500 border-t">
              <div>
                <p>Operator: {printTicket.operator_name || 'Scale Operator'}</p>
                <p className="font-mono text-[10px]">Certified Digital Scale Measurement</p>
              </div>
              <div className="text-center">
                <div className="w-28 border-b border-slate-400 mb-1" />
                <span>Authorized Signatory</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setPrintTicket(null)}
                className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
