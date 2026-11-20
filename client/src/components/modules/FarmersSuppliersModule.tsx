import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  ArrowLeft,
  Phone,
  MapPin,
  Building,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  CreditCard,
  Wheat
} from 'lucide-react';
import { api } from '../../services/api';
import { FarmerSupplier } from '../../types';

interface FarmersSuppliersModuleProps {
  onBack: () => void;
}

export const FarmersSuppliersModule: React.FC<FarmersSuppliersModuleProps> = ({ onBack }) => {
  const [farmers, setFarmers] = useState<FarmerSupplier[]>([]);
  const [summary, setSummary] = useState<any>({
    total_count: 0,
    total_farmers: 0,
    total_agents: 0,
    total_traders: 0,
    total_payable_balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [partyTypeFilter, setPartyTypeFilter] = useState('ALL');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedFarmerId, setSelectedFarmerId] = useState<number | null>(null);
  const [farmerDetail, setFarmerDetail] = useState<{ farmer: FarmerSupplier; purchases: any[] } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    party_type: 'FARMER',
    phone: '',
    village: '',
    mandal: '',
    district: '',
    bank_name: '',
    bank_account_no: '',
    ifsc_code: '',
    pan_or_aadhar: '',
    opening_balance: 0
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadFarmers = async () => {
    try {
      setLoading(true);
      const res = await api.getFarmers({
        search: search || undefined,
        party_type: partyTypeFilter !== 'ALL' ? partyTypeFilter : undefined
      });
      setFarmers(res.farmers);
      setSummary(res.summary);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmers();
  }, [partyTypeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadFarmers();
  };

  const handleOpenDetail = async (id: number) => {
    setSelectedFarmerId(id);
    setDetailLoading(true);
    try {
      const res = await api.getFarmer(id);
      setFarmerDetail(res);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');
    try {
      await api.createFarmer(formData);
      setIsAddOpen(false);
      setFormData({
        name: '',
        party_type: 'FARMER',
        phone: '',
        village: '',
        mandal: '',
        district: '',
        bank_name: '',
        bank_account_no: '',
        ifsc_code: '',
        pan_or_aadhar: '',
        opening_balance: 0
      });
      await loadFarmers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to register supplier');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Go Back to Module Launcher Grid"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                <Users className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Farmers & Suppliers
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                Procurement
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage farmer profiles, commission agents, village data, bank accounts & balances
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Party</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Parties</span>
          <p className="text-2xl font-extrabold text-white mt-1">{summary.total_count || 0}</p>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <CheckCircle className="w-3 h-3" /> Active Suppliers
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Direct Farmers</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.total_farmers || 0}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Local village growers</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Agents & Traders</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">
            {(summary.total_agents || 0) + (summary.total_traders || 0)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {summary.total_agents || 0} Agents • {summary.total_traders || 0} Traders
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Outstanding Payable</span>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">
            ₹{(summary.total_payable_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-amber-500/90 mt-1 block">Due to farmers/suppliers</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 p-3 rounded-2xl bg-[#0a142e]/80 border border-blue-900/40">
        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'FARMER', label: 'Farmers' },
            { id: 'COMMISSION_AGENT', label: 'Agents' },
            { id: 'TRADER', label: 'Traders' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPartyTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                partyTypeFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, village, phone..."
            className="w-full bg-[#081026] text-white text-xs rounded-xl pl-9 pr-3 py-2 border border-blue-900/50 focus:border-blue-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Farmers Table */}
      <div className="rounded-2xl bg-[#0a142e] border border-blue-900/40 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
            <p className="text-xs">Loading supplier records...</p>
          </div>
        ) : farmers.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-300">No parties found</p>
            <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or add a new supplier profile</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-blue-950/80 bg-[#0d1b3e] text-slate-300 uppercase tracking-wider font-semibold text-[11px]">
                  <th className="py-3.5 px-4">Code / Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4 text-right">Procured (Qtl)</th>
                  <th className="py-3.5 px-4 text-right">Balance Payable</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-950/40 text-slate-300">
                {farmers.map((f) => (
                  <tr key={f.id} className="hover:bg-blue-950/20 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{f.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{f.code}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        f.party_type === 'FARMER'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : f.party_type === 'COMMISSION_AGENT'
                          ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}>
                        {f.party_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-slate-300">
                        <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                        <span>{f.village ? `${f.village}, ${f.district || ''}` : 'Not Specified'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{f.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-medium text-slate-200">
                      {f.total_paddy_supplied_qtl ? f.total_paddy_supplied_qtl.toFixed(2) : '0.00'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                      ₹{Number(f.current_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleOpenDetail(f.id)}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 hover:text-blue-200 font-medium transition-colors text-xs"
                      >
                        View Slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Supplier Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0c1836] border border-blue-900/60 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Add New Supplier / Farmer</h3>
              </div>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Party Type *</label>
                  <select
                    value={formData.party_type}
                    onChange={(e) => setFormData({ ...formData, party_type: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="FARMER">Farmer (Direct)</option>
                    <option value="COMMISSION_AGENT">Commission Agent</option>
                    <option value="TRADER">Trader / Merchant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ramesh Reddy"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98480 12345"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    placeholder="e.g. Manakondur"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Mandal</label>
                  <input
                    type="text"
                    value={formData.mandal}
                    onChange={(e) => setFormData({ ...formData, mandal: e.target.value })}
                    placeholder="e.g. Karimnagar Rural"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">District</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Karimnagar"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Bank & Settlement Details */}
              <div className="p-3 rounded-xl bg-[#081026] border border-blue-900/40 space-y-3">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                  Bank Settlement Information
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bank_name}
                      onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                      placeholder="e.g. State Bank of India"
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={formData.bank_account_no}
                      onChange={(e) => setFormData({ ...formData, bank_account_no: e.target.value })}
                      placeholder="e.g. 38472910382"
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={formData.ifsc_code}
                      onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })}
                      placeholder="e.g. SBIN0001234"
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Aadhar / PAN No.</label>
                    <input
                      type="text"
                      value={formData.pan_or_aadhar}
                      onChange={(e) => setFormData({ ...formData, pan_or_aadhar: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-[#0c1836] border border-blue-900/50 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Opening Balance Payable (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.opening_balance}
                  onChange={(e) => setFormData({ ...formData, opening_balance: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Positive value = Mill owes farmer; 0 for new parties
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-blue-900/40">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-2"
                >
                  {formSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Supplier</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details & Ledger Modal */}
      {selectedFarmerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0c1836] border border-blue-900/60 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Party Profile & Deliveries</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFarmerId(null)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
                  title="Back to Farmers List"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFarmerId(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {detailLoading || !farmerDetail ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Farmer Info Banner */}
                <div className="p-4 rounded-xl bg-[#081026] border border-blue-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h4 className="text-base font-bold text-white">{farmerDetail.farmer.name}</h4>
                    <p className="text-slate-400 text-xs font-mono">{farmerDetail.farmer.code} • {farmerDetail.farmer.party_type}</p>
                    <p className="text-slate-400 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-500" /> {farmerDetail.farmer.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Total Due Balance</span>
                    <span className="text-xl font-mono font-bold text-amber-400">
                      ₹{Number(farmerDetail.farmer.current_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Bank Info */}
                <div className="p-3 rounded-xl bg-[#081026]/70 border border-blue-900/30 grid grid-cols-2 gap-2 text-slate-300">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Bank Name</span>
                    <span className="font-semibold">{farmerDetail.farmer.bank_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Account No</span>
                    <span className="font-mono font-semibold">{farmerDetail.farmer.bank_account_no || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">IFSC Code</span>
                    <span className="font-mono font-semibold">{farmerDetail.farmer.ifsc_code || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Location</span>
                    <span>{farmerDetail.farmer.village || 'N/A'}, {farmerDetail.farmer.district || ''}</span>
                  </div>
                </div>

                {/* Supply History Table */}
                <div>
                  <h5 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Wheat className="w-4 h-4 text-amber-400" />
                    Paddy Supply Deliveries ({farmerDetail.purchases.length})
                  </h5>
                  {farmerDetail.purchases.length === 0 ? (
                    <div className="py-6 text-center text-slate-500 bg-[#081026] rounded-xl border border-blue-900/30">
                      No paddy purchase deliveries recorded yet for this supplier.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-blue-900/40">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-[#0e1c40] text-slate-300">
                          <tr className="border-b border-blue-900/40">
                            <th className="p-2.5">Purchase No</th>
                            <th className="p-2.5">Date</th>
                            <th className="p-2.5">Variety</th>
                            <th className="p-2.5 text-right">Net Qtl</th>
                            <th className="p-2.5 text-right">Amount (₹)</th>
                            <th className="p-2.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-950/40">
                          {farmerDetail.purchases.map((p) => (
                            <tr key={p.id} className="hover:bg-blue-950/30 font-mono">
                              <td className="p-2.5 font-bold text-white">{p.purchase_no}</td>
                              <td className="p-2.5 text-slate-400">{p.purchase_date}</td>
                              <td className="p-2.5 text-cyan-300 font-sans">{p.variety_name}</td>
                              <td className="p-2.5 text-right font-bold text-slate-200">{p.billable_weight_qtl}</td>
                              <td className="p-2.5 text-right text-amber-400">
                                ₹{Number(p.net_payable_amount).toLocaleString('en-IN')}
                              </td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  p.payment_status === 'PAID'
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : 'bg-amber-500/20 text-amber-400'
                                }`}>
                                  {p.payment_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setSelectedFarmerId(null)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Farmers List</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
