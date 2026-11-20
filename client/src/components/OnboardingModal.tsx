import React, { useState } from 'react';
import { X, Building, Check, Loader2, AlertCircle, Warehouse, Sparkles, ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import { AuthResponse } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOnboardingSuccess: (authData: AuthResponse) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onOnboardingSuccess
}) => {
  const [formData, setFormData] = useState({
    companyName: '',
    companyCode: '',
    ownerName: '',
    phone: '',
    email: '',
    password: '',
    licenseNumber: '',
    fssaiNumber: '',
    gstin: '',
    address: '',
    state: 'Telangana',
    district: '',
    businessType: 'OWN_AND_CUSTOM',
    enableParboiled: true,
    enableRaw: true,
    initialGodown1: 'Main Paddy Godown',
    initialGodown2: 'Finished Rice Silo'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.companyName.trim() ||
      !formData.ownerName.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim() ||
      !formData.password.trim() ||
      !formData.licenseNumber.trim() ||
      !formData.fssaiNumber.trim()
    ) {
      setError('Please provide all required fields including Rice Mill License Number and FSSAI Number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        companyName: formData.companyName.trim(),
        companyCode: formData.companyCode?.trim() || undefined,
        ownerName: formData.ownerName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        password: formData.password,
        licenseNumber: formData.licenseNumber.trim(),
        fssaiNumber: formData.fssaiNumber.trim(),
        address: formData.address.trim() || 'Mill Factory Premises',
        state: formData.state.trim() || 'Telangana',
        district: formData.district.trim() || 'General District',
        gstin: formData.gstin?.trim() || undefined,
        businessType: formData.businessType,
        initialGodowns: [formData.initialGodown1, formData.initialGodown2].filter(Boolean)
      };

      const result = await api.onboardCompany(payload);
      setAuthToken(result.token);
      onOnboardingSuccess(result);
    } catch (err: any) {
      setError(err.message || 'Onboarding failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#09122c] border border-blue-500/30 rounded-2xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-blue-900/40 bg-gradient-to-r from-blue-950 via-[#0a1638] to-[#09122c] flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/20">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>New Rice Mill Software Registration</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold uppercase tracking-wider">
                  License Verification
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Register with FSSAI & Mill License to activate your dedicated independent tenant
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Security & Buyer Protection Callout */}
        <div className="mx-5 mt-4 p-3 rounded-xl bg-gradient-to-r from-amber-950/40 via-blue-950/40 to-slate-900/40 border border-amber-500/30 text-xs text-amber-200/90 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-amber-300">Authorized Mill Owner Verification:</span>
            <p className="text-[11px] text-slate-300">
              To prevent unauthorized accounts, each deployment requires valid FSSAI & Rice Mill Factory licenses. Only licensed buyers are granted isolated tenant database access.
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[72vh] overflow-y-auto">
          {/* Section 1: Statutory & License Details */}
          <div className="p-3.5 rounded-xl bg-[#0d183a]/70 border border-amber-500/30 space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> 1. Statutory Licensing & Verification
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Rice Mill Registration / License No. *
                </label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  placeholder="e.g. DIC/TS/RML-2024/0082"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-amber-400 text-white text-xs focus:outline-none"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  District Industries Centre / Factory Act License
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  FSSAI License Number (14 Digits) *
                </label>
                <input
                  type="text"
                  name="fssaiNumber"
                  value={formData.fssaiNumber}
                  onChange={handleChange}
                  placeholder="e.g. 13622011000845"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-amber-400 text-white text-xs focus:outline-none font-mono"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Food Safety & Standards Authority of India
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                GSTIN Number (Optional)
              </label>
              <input
                type="text"
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                placeholder="e.g. 36AAACV1234F1Z0"
                className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none uppercase font-mono"
              />
            </div>
          </div>

          {/* Section 2: Business Profile */}
          <div>
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 2. Rice Mill Enterprise Profile
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Rice Mill Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Sri Venkateswara Agro Rice Industries"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Mill Code (Tenant ID)</label>
                <input
                  type="text"
                  name="companyCode"
                  value={formData.companyCode}
                  onChange={handleChange}
                  placeholder="e.g. SVRM01 (auto-generated if empty)"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none uppercase font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Managing Director / Owner Name *</label>
                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  placeholder="e.g. R. Venkatesham"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Owner Contact Mobile *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98480 12345"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 3: Login Credentials */}
          <div>
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              3. Master Login Credentials
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Master Email / Username *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="owner@yourricemill.com"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Software Access Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create master password (min 6 chars)"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                  minLength={6}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Operations & Location */}
          <div>
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              4. Operational Configuration & Address
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Business Scope</label>
                <select
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                >
                  <option value="OWN_AND_CUSTOM">Own Purchase + Custom Milling</option>
                  <option value="OWN_ONLY">Own Purchase & Sales Only</option>
                  <option value="CUSTOM_ONLY">Custom Milling Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">District *</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  placeholder="e.g. Karimnagar / Nalgonda"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-xs text-slate-300 mb-1">Mill Factory Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Plot No., Industrial Estate, Mill Bypass Road"
                className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Section 5: Initial Godowns */}
          <div>
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Warehouse className="w-3.5 h-3.5" /> 5. Initial Godown Setup
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Paddy Godown Name</label>
                <input
                  type="text"
                  name="initialGodown1"
                  value={formData.initialGodown1}
                  onChange={handleChange}
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Finished Rice Godown Name</label>
                <input
                  type="text"
                  name="initialGodown2"
                  value={formData.initialGodown2}
                  onChange={handleChange}
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back / Cancel</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-500/30 flex items-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Activating Licensed Mill Tenant...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Verify License & Enter Dedicated Dashboard</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};