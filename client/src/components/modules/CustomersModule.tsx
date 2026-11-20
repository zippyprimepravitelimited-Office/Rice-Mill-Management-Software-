import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search,
  Plus,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Repeat,
  Receipt
} from 'lucide-react';
import { api } from '../../services/api';
import { Customer } from '../../types';

interface CustomersModuleProps {
  onBack: () => void;
}

export const CustomersModule: React.FC<CustomersModuleProps> = ({ onBack }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [summary, setSummary] = useState<any>({
    total_count: 0,
    total_wholesale: 0,
    total_retailers: 0,
    total_custom_parties: 0,
    total_exporters: 0,
    total_receivable_balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerDetail, setCustomerDetail] = useState<{ customer: Customer; sales: any[]; customJobs: any[] } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    business_name: '',
    customer_type: 'WHOLESALE_BUYER',
    phone: '',
    email: '',
    address: '',
    state: 'Telangana',
    gstin: '',
    supports_custom_milling: false,
    opening_balance: 0
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomers({
        search: search || undefined,
        customer_type: typeFilter !== 'ALL' ? typeFilter : undefined
      });
      setCustomers(res.customers);
      setSummary(res.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadCustomers();
  };

  const handleOpenDetail = async (id: number) => {
    setSelectedCustomerId(id);
    setDetailLoading(true);
    try {
      const res = await api.getCustomer(id);
      setCustomerDetail(res);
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
      await api.createCustomer(formData);
      setIsAddOpen(false);
      setFormData({
        name: '',
        business_name: '',
        customer_type: 'WHOLESALE_BUYER',
        phone: '',
        email: '',
        address: '',
        state: 'Telangana',
        gstin: '',
        supports_custom_milling: false,
        opening_balance: 0
      });
      await loadCustomers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create customer');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/80 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Go Back to Module Launcher Grid"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                <Building2 className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Customers & Milling Parties
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
                Sales & Custom
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Wholesale buyers, retail networks, custom milling parties & GSTIN profiles
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Clients</span>
          <p className="text-2xl font-extrabold text-white mt-1">{summary.total_count || 0}</p>
          <span className="text-[11px] text-blue-400 flex items-center gap-1 mt-1 font-medium">
            <CheckCircle className="w-3 h-3" /> Registered Accounts
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Wholesale Buyers</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.total_wholesale || 0}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Rice traders & distributors</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Custom Milling Parties</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">{summary.total_custom_parties || 0}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">FPOs & Paddy Job Clients</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0f1d40] to-[#0a142e] border border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Total Receivable</span>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">
            ₹{(summary.total_receivable_balance || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <span className="text-[11px] text-amber-500/90 mt-1 block">Pending market collections</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 p-3 rounded-2xl bg-[#0a142e]/80 border border-blue-900/40">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Clients' },
            { id: 'WHOLESALE_BUYER', label: 'Wholesale' },
            { id: 'CUSTOM_MILLING_PARTY', label: 'Custom Milling' },
            { id: 'RETAILER', label: 'Retailers' },
            { id: 'EXPORTER', label: 'Exporters' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                typeFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business, GSTIN, phone..."
            className="w-full bg-[#081026] text-white text-xs rounded-xl pl-9 pr-3 py-2 border border-blue-900/50 focus:border-blue-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#0a142e] border border-blue-900/40 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
            <p className="text-xs">Loading customer directory...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-300">No customers found</p>
            <p className="text-xs text-slate-500 mt-1">Add a new customer profile to get started</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-blue-950/80 bg-[#0d1b3e] text-slate-300 uppercase tracking-wider font-semibold text-[11px]">
                  <th className="py-3.5 px-4">Customer / Business</th>
                  <th className="py-3.5 px-4">Segment</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">GSTIN</th>
                  <th className="py-3.5 px-4 text-center">Custom Milling</th>
                  <th className="py-3.5 px-4 text-right">Receivable (₹)</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-950/40 text-slate-300">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-950/20 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{c.business_name || c.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {c.code} {c.business_name && `• Contact: ${c.name}`}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.customer_type === 'WHOLESALE_BUYER'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : c.customer_type === 'CUSTOM_MILLING_PARTY'
                          ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                          : 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                      }`}>
                        {c.customer_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{c.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {c.gstin || <span className="text-slate-600">Unregistered</span>}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {c.supports_custom_milling ? (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-bold">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-600 text-[11px]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                      ₹{Number(c.current_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleOpenDetail(c.id)}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 hover:text-blue-200 font-medium transition-colors text-xs"
                      >
                        Ledger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0c1836] border border-blue-900/60 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Add New Customer</h3>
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
                  <label className="block text-slate-300 font-medium mb-1">Customer Type *</label>
                  <select
                    value={formData.customer_type}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({
                        ...formData,
                        customer_type: val,
                        supports_custom_milling: val === 'CUSTOM_MILLING_PARTY' ? true : formData.supports_custom_milling
                      });
                    }}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="WHOLESALE_BUYER">Wholesale Buyer</option>
                    <option value="CUSTOM_MILLING_PARTY">Custom Milling Party / FPO</option>
                    <option value="RETAILER">Retail Grocer</option>
                    <option value="EXPORTER">Rice Exporter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Contact Person Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Anand Sharma"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Business / Firm Name</label>
                <input
                  type="text"
                  value={formData.business_name}
                  onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  placeholder="e.g. Sri Balaji Traders Pvt Ltd"
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 94400 12345"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                    placeholder="e.g. 36AABCU9603R1ZM"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. accounts@balaji.com"
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Billing Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Shop #45, Market Yard"
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-[#081026] border border-blue-900/40">
                <input
                  type="checkbox"
                  id="customMillingCheck"
                  checked={formData.supports_custom_milling}
                  onChange={(e) => setFormData({ ...formData, supports_custom_milling: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-slate-900 border-slate-700"
                />
                <label htmlFor="customMillingCheck" className="text-slate-300 font-medium cursor-pointer">
                  Eligible for Custom Milling Operations (Segregated Inventory Intake)
                </label>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Opening Balance Receivable (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.opening_balance}
                  onChange={(e) => setFormData({ ...formData, opening_balance: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#081026] border border-blue-900/60 rounded-xl px-3 py-2 text-white font-mono"
                />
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
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center gap-2"
                >
                  {formSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Register Customer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Ledger Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0c1836] border border-blue-900/60 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-4">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Customer Statement & Ledger</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCustomerId(null)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
                  title="Back to Customer List"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCustomerId(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {detailLoading || !customerDetail ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-[#081026] border border-blue-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h4 className="text-base font-bold text-white">{customerDetail.customer.business_name || customerDetail.customer.name}</h4>
                    <p className="text-slate-400 font-mono">{customerDetail.customer.code} • {customerDetail.customer.customer_type}</p>
                    <p className="text-slate-400 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-500" /> {customerDetail.customer.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Total Due Balance</span>
                    <span className="text-xl font-mono font-bold text-amber-400">
                      ₹{Number(customerDetail.customer.current_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Sales Invoices */}
                <div>
                  <h5 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-blue-400" />
                    Sales Invoices ({customerDetail.sales.length})
                  </h5>
                  {customerDetail.sales.length === 0 ? (
                    <div className="py-4 text-center text-slate-500 bg-[#081026] rounded-xl border border-blue-900/30">
                      No sales orders billed yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-blue-900/40">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-[#0e1c40] text-slate-300">
                          <tr className="border-b border-blue-900/40">
                            <th className="p-2.5">Invoice No</th>
                            <th className="p-2.5">Date</th>
                            <th className="p-2.5 text-right">Total (₹)</th>
                            <th className="p-2.5 text-right">Paid (₹)</th>
                            <th className="p-2.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-950/40">
                          {customerDetail.sales.map((s) => (
                            <tr key={s.id} className="hover:bg-blue-950/30 font-mono">
                              <td className="p-2.5 font-bold text-white">{s.invoice_no}</td>
                              <td className="p-2.5 text-slate-400">{s.order_date}</td>
                              <td className="p-2.5 text-right text-slate-200 font-bold">₹{Number(s.grand_total).toLocaleString('en-IN')}</td>
                              <td className="p-2.5 text-right text-emerald-400">₹{Number(s.paid_amount).toLocaleString('en-IN')}</td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  s.payment_status === 'PAID'
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : 'bg-amber-500/20 text-amber-400'
                                }`}>
                                  {s.payment_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Custom Milling Jobs */}
                {customerDetail.customer.supports_custom_milling ? (
                  <div>
                    <h5 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                      <Repeat className="w-4 h-4 text-cyan-400" />
                      Custom Milling Contracts ({customerDetail.customJobs.length})
                    </h5>
                    {customerDetail.customJobs.length === 0 ? (
                      <div className="py-4 text-center text-slate-500 bg-[#081026] rounded-xl border border-blue-900/30">
                        No custom milling batches for this party.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-blue-900/40">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-[#0e1c40] text-slate-300">
                            <tr className="border-b border-blue-900/40">
                              <th className="p-2.5">Job No</th>
                              <th className="p-2.5">Paddy Inward</th>
                              <th className="p-2.5">Expected Rice</th>
                              <th className="p-2.5 text-right">Fee (₹)</th>
                              <th className="p-2.5 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-blue-950/40 font-mono">
                            {customerDetail.customJobs.map((j) => (
                              <tr key={j.id} className="hover:bg-blue-950/30">
                                <td className="p-2.5 font-bold text-white">{j.job_no}</td>
                                <td className="p-2.5 text-slate-300">{j.received_paddy_qtl} Qtl</td>
                                <td className="p-2.5 text-cyan-300">{j.expected_head_rice_qtl} Qtl</td>
                                <td className="p-2.5 text-right text-amber-400">₹{Number(j.net_payable_charge).toLocaleString('en-IN')}</td>
                                <td className="p-2.5 text-center">
                                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] font-bold">
                                    {j.job_status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setSelectedCustomerId(null)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Customer List</span>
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
