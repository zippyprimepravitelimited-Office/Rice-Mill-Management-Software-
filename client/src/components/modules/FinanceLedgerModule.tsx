import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ArrowLeft,
  Plus,
  Search,
  CheckCircle,
  CreditCard,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  X,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { FinanceVoucher } from '../../types';

interface FinanceLedgerModuleProps {
  onBack: () => void;
}

export const FinanceLedgerModule: React.FC<FinanceLedgerModuleProps> = ({ onBack }) => {
  const [vouchers, setVouchers] = useState<FinanceVoucher[]>([]);
  const [summary, setSummary] = useState<any>({
    total_income_receipts: 0,
    total_expense_payments: 0,
    net_cash_flow: 0,
    cash_in_hand: 0,
    bank_balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    voucher_type: 'PAYMENT',
    account_head: 'FARMER_PAYMENT',
    party_name: '',
    payment_mode: 'NEFT_RTGS',
    reference_no: '',
    amount: '',
    narration: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getFinanceLedger();
      setVouchers(res.vouchers);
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
      await api.createFinanceVoucher({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      setIsModalOpen(false);
      setFormData({
        voucher_type: 'PAYMENT',
        account_head: 'FARMER_PAYMENT',
        party_name: '',
        payment_mode: 'NEFT_RTGS',
        reference_no: '',
        amount: '',
        narration: ''
      });
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = vouchers.filter((v) => {
    const matchesSearch =
      v.voucher_no.toLowerCase().includes(search.toLowerCase()) ||
      v.party_name.toLowerCase().includes(search.toLowerCase()) ||
      v.narration.toLowerCase().includes(search.toLowerCase()) ||
      v.reference_no.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'ALL' || v.voucher_type === typeFilter;
    return matchesSearch && matchesType;
  });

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
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                Financial Ledger & Accounts (ఖాతా పుస్తకాలు & లెక్కలు)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Farmer payments, customer receipts, mill expenses (HT power, hamali, diesel), cash book & day book
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Voucher (కొత్త ఖర్చు / జమ వోచర్)</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Income (Receipts)</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">₹{summary.total_income_receipts?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Customer collections</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-rose-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Expenses (Paid)</span>
          <div className="text-2xl font-black text-rose-400 mt-1">₹{summary.total_expense_payments?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Paddy, HT power, labor</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Bank Balance</span>
          <div className="text-2xl font-black text-blue-400 mt-1">₹{summary.bank_balance?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Current accounts</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#0d1b42]/80 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Cash in Hand</span>
          <div className="text-2xl font-black text-amber-400 mt-1">₹{summary.cash_in_hand?.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Mill Petty Cash</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-[#0d1b42]/60 p-3 rounded-xl border border-slate-700/60">
        <div className="flex-1 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search voucher no, party name, narration, UTR reference..."
            className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-full"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTypeFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              typeFilter === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setTypeFilter('PAYMENT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              typeFilter === 'PAYMENT' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Payments (ఖర్చులు)
          </button>
          <button
            onClick={() => setTypeFilter('RECEIPT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              typeFilter === 'RECEIPT' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Receipts (జమలు)
          </button>
        </div>
      </div>

      {/* Vouchers Table */}
      <div className="rounded-2xl bg-[#0a1435]/90 border border-blue-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#10204d] text-slate-200 uppercase text-[10px] font-bold border-b border-blue-500/30">
              <tr>
                <th className="py-3 px-4">Voucher No & Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Account Head</th>
                <th className="py-3 px-4">Party Name</th>
                <th className="py-3 px-4">Payment Mode & Ref</th>
                <th className="py-3 px-4">Narration</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-emerald-300">{item.voucher_no}</span>
                    <span className="block text-[10px] text-slate-400">{item.date}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.voucher_type === 'RECEIPT'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-950 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {item.voucher_type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-white">{item.account_head.replace(/_/g, ' ')}</td>
                  <td className="py-3 px-4 text-slate-200">{item.party_name}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    <div>{item.payment_mode}</div>
                    <div className="text-[10px] text-slate-400">{item.reference_no}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px] max-w-xs truncate">{item.narration}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                    <span className={item.voucher_type === 'RECEIPT' ? 'text-emerald-400' : 'text-rose-400'}>
                      {item.voucher_type === 'RECEIPT' ? '+' : '-'}₹{item.amount.toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Voucher */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1536] border border-emerald-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                Post Accounting Voucher
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Voucher Type *</label>
                  <select
                    value={formData.voucher_type}
                    onChange={(e) => setFormData({ ...formData, voucher_type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="PAYMENT">Payment (చెల్లింపు / ఖర్చు)</option>
                    <option value="RECEIPT">Receipt (స్వీకరణ / ఆదాయం)</option>
                    <option value="JOURNAL">Journal Adjustment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Account Head *</label>
                  <select
                    value={formData.account_head}
                    onChange={(e) => setFormData({ ...formData, account_head: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="FARMER_PAYMENT">Farmer Paddy Payment</option>
                    <option value="CUSTOMER_RECEIPT">Customer Sales Collection</option>
                    <option value="HAMALI_LABOR">Hamali & Mill Labor Charges</option>
                    <option value="ELECTRICITY_HT_BILL">Industrial HT Power Bill</option>
                    <option value="DIESEL_FUEL">Diesel Fuel for Generator</option>
                    <option value="MACHINE_SPARE_PARTS">Machine Spare Parts & Repairs</option>
                    <option value="SALARY_WAGES">Monthly Staff Salaries</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Party / Payee Name *</label>
                <input
                  type="text"
                  required
                  value={formData.party_name}
                  onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                  placeholder="e.g. Farmer Name / Power Co / Hamali Union"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Mode *</label>
                  <select
                    value={formData.payment_mode}
                    onChange={(e) => setFormData({ ...formData, payment_mode: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
                  >
                    <option value="NEFT_RTGS">NEFT / RTGS Bank Transfer</option>
                    <option value="UPI">UPI / QR Code</option>
                    <option value="CHEQUE">Bank Cheque</option>
                    <option value="CASH">Mill Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">UTR / Cheque / Ref No</label>
                <input
                  type="text"
                  value={formData.reference_no}
                  onChange={(e) => setFormData({ ...formData, reference_no: e.target.value })}
                  placeholder="e.g. UTR192847291"
                  className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Narration (వివరణ)</label>
                <input
                  type="text"
                  value={formData.narration}
                  onChange={(e) => setFormData({ ...formData, narration: e.target.value })}
                  placeholder="Purpose of payment or receipt..."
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Post Voucher to Ledger</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
