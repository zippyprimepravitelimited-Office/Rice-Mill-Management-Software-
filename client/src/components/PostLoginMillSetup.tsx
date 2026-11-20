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
  Layers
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
  const [activeTab, setActiveTab] = useState<'register' | 'existing'>('existing');
  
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
        password: formData.password || 'M.Zippy@909software',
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
      setSuccessMsg('Rice Mill Successfully Registered & Activated!');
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
                Commercial License & Mill Verification
              </p>
            </div>
          </div>
        </div>

        {/* User Info Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-white/10 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400 hidden sm:inline">Signed In:</span>
          <span className="text-amber-300 font-bold">{currentUser.username}</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-20 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-center">
        
        {/* Banner */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Post-Login Mill License Verification</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Register or Select Your Rice Mill
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            మంగళకరమైన ప్రారంభం — దయచేసి మీ రైస్ మిల్ లైసెన్స్ మరియు FSSAI వివరాలతో రిజిస్టర్ చేసి లేదా ఇప్పటికే యాక్టివ్‌గా ఉన్న మిల్లుతో డ్యాష్‌బోర్డ్‌లోకి ప్రవేశించండి.
          </p>
        </div>

        {/* Tabs: Choose Existing Registered Mill OR Register New Mill */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center bg-slate-950/80 p-1 rounded-2xl border border-white/10 shadow-lg">
            <button
              type="button"
              onClick={() => setActiveTab('existing')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'existing'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Active Registered Mill ({currentCompany?.name || 'Sri Thirumala Agro'})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>+ Register New Rice Mill Software</span>
            </button>
          </div>
        </div>

        {/* TAB 1: ACTIVE REGISTERED MILL CARD */}
        {activeTab === 'existing' && (
          <div className="max-w-2xl mx-auto w-full bg-slate-950/90 border border-amber-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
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
                      ACTIVE LICENSE
                    </span>
                  </div>
                  <p className="text-xs text-amber-300 font-mono mt-0.5">
                    Tenant ID: {currentCompany?.code || 'SWARNA01'} • Commercial Rice Mill Plant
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
                <span className="text-[10px] text-emerald-400 font-medium">✓ Verified & Compliant</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[11px] text-slate-400 block font-semibold">Factory / Rice Mill Reg. License</span>
                <span className="text-sm font-black text-white font-mono mt-1 block">
                  AP-IND-2024-9981
                </span>
                <span className="text-[10px] text-cyan-400 font-medium">✓ Industrial Registration</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[11px] text-slate-400 block font-semibold">GSTIN Registration</span>
                <span className="text-sm font-black text-white font-mono mt-1 block">
                  36AAACS1429B1Z8
                </span>
                <span className="text-[10px] text-slate-400">Regular Taxpayer</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[11px] text-slate-400 block font-semibold">Daily Processing Capacity</span>
                <span className="text-sm font-black text-amber-400 mt-1 block">
                  120 MT / Day (Commercial)
                </span>
                <span className="text-[10px] text-slate-400">Paddy Intake to Silky Rice</span>
              </div>
            </div>

            {/* Enter Dashboard Action */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={onContinueToDashboard}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-black text-base tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-amber-200/60"
              >
                <span>OPEN RICE MILL OPERATIONS DASHBOARD</span>
                <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3]" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="w-full py-2.5 text-xs text-slate-400 hover:text-amber-300 font-semibold transition-colors cursor-pointer text-center"
              >
                Need to register another new rice mill plant? Click here →
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER NEW RICE MILL FORM */}
        {activeTab === 'register' && (
          <div className="max-w-3xl mx-auto w-full bg-slate-950/95 border border-blue-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-400">
                  <ShieldCheck className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    New Rice Mill Registration & License Setup
                  </h3>
                  <p className="text-xs text-slate-400">
                    Enter official government license details for software activation
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('existing')}
                className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer px-2.5 py-1 rounded-lg bg-white/5 border border-white/10"
              >
                Cancel / Use Active Mill
              </button>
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

              {/* State & Initial Godowns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    State
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="Telangana">Telangana</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Odisha">Odisha</option>
                    <option value="Other">Other State</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Godown 1 (Paddy)
                  </label>
                  <input
                    type="text"
                    name="initialGodown1"
                    value={formData.initialGodown1}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Godown 2 (Rice)
                  </label>
                  <input
                    type="text"
                    name="initialGodown2"
                    value={formData.initialGodown2}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] text-white font-black text-sm tracking-wider uppercase shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>REGISTERING & ACTIVATING MILL...</span>
                    </>
                  ) : (
                    <>
                      <span>REGISTER MILL & OPEN DASHBOARD</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('existing')}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  Use Active Mill
                </button>
              </div>

            </form>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="relative z-20 w-full py-4 px-6 border-t border-white/5 bg-[#02050e]/90 text-center text-[11px] text-slate-500">
        Rice Mill Management Software Enterprise System • Commercial Multi-Tenant License Protection Active
      </footer>

    </div>
  );
};
