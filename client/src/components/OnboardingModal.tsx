import React, { useState } from 'react';
import { X, Building, Check, Loader2, AlertCircle, Warehouse, Sparkles } from 'lucide-react';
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
    address: '',
    state: 'Telangana',
    district: '',
    gstin: '',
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
    if (!formData.companyName || !formData.ownerName || !formData.phone || !formData.email || !formData.password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        companyName: formData.companyName,
        companyCode: formData.companyCode || undefined,
        ownerName: formData.ownerName,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        address: formData.address,
        state: formData.state,
        district: formData.district,
        gstin: formData.gstin || undefined,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#09122c] border border-blue-500/30 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-blue-900/40 bg-gradient-to-r from-blue-950 via-[#0a1638] to-[#09122c] flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-400">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Rice Mill Onboarding</h3>
              <p className="text-xs text-blue-300">Set up a new independent mill tenant in minutes</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="m-5 p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Business Identity */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 1. Business Profile
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Rice Mill Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Sri Venkateswara Rice Mill"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Company Code (Unique ID)</label>
                <input
                  type="text"
                  name="companyCode"
                  value={formData.companyCode}
                  onChange={handleChange}
                  placeholder="e.g. SVRM01 (auto-generated if blank)"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none uppercase"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Owner / MD Name *</label>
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
                <label className="block text-xs text-slate-300 mb-1">Phone Number *</label>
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

          {/* Section 2: Login Credentials */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              2. Admin Credentials
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Admin Email / Username *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@yourricemill.com"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Admin Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                  required
                  minLength={6}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Operations & Location */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              3. Operational Configuration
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
                <label className="block text-xs text-slate-300 mb-1">District</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  placeholder="e.g. Karimnagar / Nalgonda"
                  className="w-full py-2 px-3 rounded-lg bg-[#101d42] border border-[#1e3575] focus:border-blue-500 text-white text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Initial Godowns */}
          <div>
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Warehouse className="w-3.5 h-3.5" /> 4. Initial Godown Setup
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
              className="py-2.5 px-5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/40 flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Configuring Mill Tenant...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Complete Onboarding & Enter</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
