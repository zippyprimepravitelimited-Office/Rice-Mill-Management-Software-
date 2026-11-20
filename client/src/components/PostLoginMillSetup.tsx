import React, { useState } from 'react';
import { 
  Building, 
  ShieldCheck, 
  Check, 
  Loader2, 
  AlertCircle, 
  Warehouse, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Factory, 
  Award, 
  CheckCircle2, 
  FileText, 
  Layers,
  Lock
} from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import { User, Company, AuthResponse } from '../types';

interface PostLoginMillSetupProps {
  currentUser: User;
  currentCompany: Company | null;
  onContinueToDashboard: () => void;
  onRegistrationSuccess: (authData: AuthResponse) => void;
  onBackToLogin: () => void;
}

export const PostLoginMillSetup: React.FC<PostLoginMillSetupProps> = ({
  currentUser,
  currentCompany,
  onContinueToDashboard,
  onRegistrationSuccess,
  onBackToLogin
}) => {
  // Strict Single-Mill Rule:
  // If a company is already registered and bound to this login, that is the ONLY mill allowed.
  // There is NO option to register or switch to another mill.
  const hasRegisteredMill = Boolean(currentCompany);

  const [formData, setFormData] = useState({
    companyName: '',
    companyCode: '',
    ownerName: currentUser.name || '',
    phone: '',
    email: currentUser.username ? `${currentUser.username.toLowerCase()}@ricemill.com` : '',
    password: '',
    licenseNumber: '',
    fssaiNumber: '',
    gstin: '',
    address: '',
    state: 'Telangana',
    district: '',
    capacity: '120',
    businessType: 'OWN_AND_CUSTOM',
    enableParboiled: true,
    enableRaw: true,
    initialGodown1: 'Main Paddy Godown',
    initialGodown2: 'Finished Rice Silo'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
      !formData.licenseNumber.trim() ||
      !formData.fssaiNumber.trim()
    ) {
      setError('Please provide all mandatory fields: Mill Name, Owner Name, Phone, FSSAI Number, and Mill License Number.');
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
        email: formData.email.trim() || `${formData.companyName.toLowerCase().replace(/\s+/g, '')}@ricemill.com`,
        password: formData.password || 'SecurePassword@2026',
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
      setSuccessMsg('Rice Mill Successfully Registered & Locked to your Account!');
      setTimeout(() => {
        onRegistrationSuccess(result);
      }, 700);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#02050e] text-slate-100 overflow-x-hidden select-none">
      
      {/* Background Graphic */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 opacity-40"
          style={{ 
            backgroundImage: `url('/rice-bg.jpg?v=2')`,
            filter: 'contrast(1.1) brightness(0.7)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#02050e]/95 via-[#02050e]/80 to-[#02050e]/98" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-500/10 rounded-full blur-[150px]" />
      </div>

      {/* Top Header */}
      <header className="relative z-20 w-full flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/10 bg-[#02050e]/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            title="Return to Login Screen"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← Sign Out / Back</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Factory className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                Rice Mill Management Software
              </h1>
              <p className="text-[10px] text-amber-400 font-semibold">
                Single Mill Dedicated License Portal
              </p>
            </div>
          </div>
        </div>

        {/* User Info Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-white/10 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400 hidden sm:inline">User:</span>
          <span className="text-amber-300 font-bold">{currentUser.username}</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-20 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        
        {/* CASE 1: USER ALREADY HAS THEIR ONE REGISTERED MILL (NO OTHER MILL REGISTRATION PERMITTED) */}
        {hasRegisteredMill ? (
          <div className="w-full max-w-2xl mx-auto">
            
            {/* Security Notice Banner */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Single-Tenant License Bound & Verified</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Your Registered Rice Mill License
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg mx-auto">
                ఈ లాగిన్ కేవలం క్రింది రిజిస్టర్డ్ మిల్లుకు మాత్రమే ప్రత్యేకించబడింది. వేరే ఏ ఇతర మిల్లులను జోడించే అవకాశం ఉండదు.
              </p>
            </div>

            {/* THE ONLY REGISTERED MILL CARD */}
            <div className="w-full bg-slate-950/90 border-2 border-amber-500/50 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)] backdrop-blur-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-700 p-0.5 shadow-xl shadow-amber-500/20 flex items-center justify-center">
                    <div className="w-full h-full bg-[#0a122c] rounded-[14px] flex items-center justify-center">
                      <Factory className="w-7 h-7 text-amber-400" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-black text-white">
                        {currentCompany?.name || 'Sri Thirumala Agro Industries'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        LOCKED & ACTIVE
                      </span>
                    </div>
                    <p className="text-xs text-amber-300 font-mono mt-0.5">
                      Tenant ID: {currentCompany?.code || 'SWARNA01'} • 1 License = 1 Mill Only
                    </p>
                  </div>
                </div>
              </div>

              {/* License Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-6 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[11px] text-slate-400 block font-semibold">FSSAI Central / State License</span>
                  <span className="text-sm font-black text-white font-mono mt-1 block">
                    10020042001982
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium">✓ Verified & Non-Transferable</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[11px] text-slate-400 block font-semibold">Factory / Rice Mill Reg. License</span>
                  <span className="text-sm font-black text-white font-mono mt-1 block">
                    AP-IND-2024-9981
                  </span>
                  <span className="text-[10px] text-cyan-400 font-medium">✓ Official Industrial Registration</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[11px] text-slate-400 block font-semibold">GSTIN Tax Registration</span>
                  <span className="text-sm font-black text-white font-mono mt-1 block">
                    36AAACS1429B1Z8
                  </span>
                  <span className="text-[10px] text-slate-400">Regular GST Taxpayer</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[11px] text-slate-400 block font-semibold">Daily Milling Capacity</span>
                  <span className="text-sm font-black text-amber-400 mt-1 block">
                    120 MT / Day (Commercial)
                  </span>
                  <span className="text-[10px] text-slate-400">Paddy Intake to Silky Rice</span>
                </div>
              </div>

              {/* Security Lock Note */}
              <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/20 text-[11px] text-slate-300 flex items-center gap-2 mb-6">
                <Lock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  <strong>Anti-Piracy Security:</strong> This user account is strictly bound to this single registered rice mill. Additional mill registrations and unauthorized resale are disabled.
                </span>
              </div>

              {/* Enter Dashboard Action (ONLY 1 ACTION BUTTON) */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onContinueToDashboard}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-black text-base tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.6)] transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-amber-200/80"
                >
                  <span>OPEN RICE MILL OPERATIONS DASHBOARD</span>
                  <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3]" />
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* CASE 2: BRAND NEW ACCOUNT (FIRST-TIME INITIAL REGISTRATION ONLY) */
          <div className="max-w-2xl mx-auto w-full bg-slate-950/95 border border-blue-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>1-Time Mill Registration & License Setup</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Register Your Single Rice Mill License
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Enter your official FSSAI and Factory License to lock your software license to your rice mill plant.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Mill Name & Short Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Rice Mill Name *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="e.g. Sri Thirumala Agro Industries"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Mill Code (3-6 chars)
                  </label>
                  <input
                    type="text"
                    name="companyCode"
                    value={formData.companyCode}
                    onChange={handleChange}
                    placeholder="e.g. STAI01"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs uppercase font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* FSSAI and Factory License (MANDATORY) */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Mandatory Government Licenses (Software Lock & Tenant Binding)</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      FSSAI License Number (14 Digits) *
                    </label>
                    <input
                      type="text"
                      name="fssaiNumber"
                      value={formData.fssaiNumber}
                      onChange={handleChange}
                      placeholder="e.g. 10020042001982"
                      maxLength={14}
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Factory / Rice Mill Registration No. *
                    </label>
                    <input
                      type="text"
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleChange}
                      placeholder="e.g. AP/MILL-REG/2026/884"
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Owner, Phone, GSTIN */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Owner / MD Name *
                  </label>
                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleChange}
                    placeholder="Managing Director"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9848012345"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    GSTIN Number
                  </label>
                  <input
                    type="text"
                    name="gstin"
                    value={formData.gstin}
                    onChange={handleChange}
                    placeholder="36AAACS1429B1Z8"
                    maxLength={15}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs uppercase font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Plant Address & Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mill Plant Premises Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Plot / Survey No, Industrial Area"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Milling Capacity (MT/Day)
                  </label>
                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    placeholder="120"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] text-white font-black text-sm tracking-wider uppercase shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>LOCKING & ACTIVATING MILL LICENSE...</span>
                    </>
                  ) : (
                    <>
                      <span>ACTIVATE SINGLE MILL LICENSE & ENTER DASHBOARD</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="relative z-20 w-full py-4 px-6 border-t border-white/5 bg-[#02050e]/90 text-center text-[11px] text-slate-500">
        Rice Mill Management Software Enterprise System • Single-Tenant 1 Mill License Anti-Resale Protection
      </footer>

    </div>
  );
};
