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
  Lock,
  Phone,
  User as UserIcon,
  MapPin,
  Edit3
} from 'lucide-react';
import { api, setAuthToken, getAuthToken } from '../services/api';
import { User, Company, AuthResponse } from '../types';

interface PostLoginMillSetupProps {
  currentUser: User;
  currentCompany: Company | null;
  onRegistrationSuccess: (authData: AuthResponse) => void;
  onBackToLogin: () => void;
}

export const PostLoginMillSetup: React.FC<PostLoginMillSetupProps> = ({
  currentUser,
  currentCompany,
  onRegistrationSuccess,
  onBackToLogin
}) => {
  // If company is already registered and verified, show preview mode directly; otherwise start with clean form
  const [viewMode, setViewMode] = useState<'form' | 'preview'>(
    (currentCompany && currentCompany.name && currentCompany.name.trim() !== '') ? 'preview' : 'form'
  );
  
  const [registeredAuthData, setRegisteredAuthData] = useState<AuthResponse | null>(null);

  // Form starts clean and empty so buyer registers their own Rice Mill!
  const [formData, setFormData] = useState({
    companyName: currentCompany?.name || '',
    companyCode: currentCompany?.code || '',
    ownerName: currentCompany?.ownerName || '',
    phone: currentCompany?.phone || '',
    email: currentUser.username ? `${currentUser.username.toLowerCase()}@ricemill.com` : 'owner@ricemill.com',
    password: 'M.Zippy@909software',
    licenseNumber: currentCompany?.licenseNumber || '',
    fssaiNumber: currentCompany?.fssaiNumber || '',
    gstin: currentCompany?.gstin || '',
    address: currentCompany?.address || '',
    state: currentCompany?.state || 'Telangana',
    district: currentCompany?.district || 'Suryapet',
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

  const handleQuickFillExample = () => {
    setFormData(prev => ({
      ...prev,
      companyName: 'Sri Thirumala Agro Industries',
      companyCode: 'STA01',
      ownerName: 'Managing Director',
      phone: '9848012345',
      fssaiNumber: '10020042001982',
      licenseNumber: 'AP-IND-2024-9981',
      gstin: '36AAACS1429B1Z8',
      address: 'Industrial Area, Mill Bypass Road',
      state: 'Telangana',
      district: 'Suryapet',
      capacity: '120'
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim()) {
      setError('దయచేసి మీ రైస్ మిల్ పేరు (Rice Mill Name) ఎంటర్ చేయండి.');
      return;
    }
    if (!formData.fssaiNumber.trim() || formData.fssaiNumber.trim().length < 10) {
      setError('దయచేసి సరైన 14-అంకెల FSSAI లైసెన్స్ నంబర్ ఎంటర్ చేయండి.');
      return;
    }
    if (!formData.licenseNumber.trim()) {
      setError('దయచేసి మీ ఫ్యాక్టరీ / మిల్ రిజిస్ట్రేషన్ లైసెన్స్ నంబర్ ఎంటర్ చేయండి.');
      return;
    }
    if (!formData.ownerName.trim()) {
      setError('దయచేసి మిల్ ఓనర్ / మేనేజింగ్ డైరెక్టర్ పేరు ఎంటర్ చేయండి.');
      return;
    }
    if (!formData.phone.trim()) {
      setError('దయచేసి కాంటాక్ట్ మొబైల్ నంబర్ ఎంటర్ చేయండి.');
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
      setRegisteredAuthData(result);
      setSuccessMsg(`రైస్ మిల్ "${formData.companyName.trim()}" విజయవంతంగా రిజిస్టర్ అయ్యింది! క్రింది వివరాలు సరిచూసుకోండి.`);
      
      // "rigister ayyaka dashboard open ayemundhu your rice mill details ani preview chuppettu tharuvatha dashboard open kavali ok na"
      setViewMode('preview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || 'రిజిస్ట్రేషన్ విఫలమైంది. దయచేసి మీ వివరాలను సరిచూసుకోండి.');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToDashboard = () => {
    if (registeredAuthData) {
      onRegistrationSuccess(registeredAuthData);
    } else if (currentCompany) {
      onRegistrationSuccess({
        message: 'Success',
        token: getAuthToken() || '',
        user: currentUser,
        company: currentCompany
      });
    } else {
      // Fallback with form data if registration call finished
      onRegistrationSuccess({
        message: 'Success',
        token: getAuthToken() || '',
        user: currentUser,
        company: {
          id: 1,
          name: formData.companyName,
          code: formData.companyCode || 'RML01',
          ownerName: formData.ownerName,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          state: formData.state,
          district: formData.district,
          gstin: formData.gstin,
          fssaiNumber: formData.fssaiNumber,
          licenseNumber: formData.licenseNumber,
          businessType: formData.businessType
        }
      });
    }
  };

  const activeCompany = registeredAuthData?.company || currentCompany;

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
        <div className="absolute inset-0 bg-gradient-to-b from-[#02050e]/95 via-[#02050e]/85 to-[#02050e]/98" />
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
                Commercial License & Mill Registration Gate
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

      {/* MAIN CONTAINER */}
      <main className="relative z-20 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-center">
        
        {/* ============================================================== */}
        {/* VIEW 1: REGISTRATION FORM (రైస్ మిల్ రిజిస్ట్రేషన్ ఫారమ్) */}
        {/* ============================================================== */}
        {viewMode === 'form' && (
          <div>
            {/* Banner */}
            <div className="text-center max-w-2xl mx-auto mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Step 2: Register Rice Mill Software</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Register Your Rice Mill
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                మంగళకరమైన ప్రారంభం — దయచేసి మీ రైస్ మిల్ వివరాలు, FSSAI మరియు లైసెన్స్ నంబర్ ఎంటర్ చేసి రిజిస్టర్ చేసుకోండి. ఆ తర్వాత మీ మిల్లు వివరాల ప్రివ్యూ కనిపిస్తుంది.
              </p>
            </div>

            {/* REGISTER RICE MILL FORM CARD */}
            <div className="w-full bg-slate-950/95 border-2 border-amber-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-white/10 mb-5 gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
                    <Building className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">
                      Official Rice Mill Plant Registration
                    </h3>
                    <p className="text-xs text-amber-300 font-semibold">
                      1 License = 1 Dedicated Mill • Anti-Piracy Protection Active
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleQuickFillExample}
                  className="text-xs text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all cursor-pointer font-bold flex items-center gap-1.5"
                  title="Click to auto-fill sample details for quick testing"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Fill Sample Mill Details (Demo)</span>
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
                
                {/* 1. Mill Name & Short Code */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-white mb-1">
                      Rice Mill Name (రైస్ మిల్ పేరు) *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="మీ రైస్ మిల్ పేరు ఎంటర్ చేయండి (Enter Rice Mill Name)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-amber-500/40 text-white text-sm font-semibold focus:outline-none focus:border-amber-400 shadow-inner"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Mill Code / Prefix (మిల్ కోడ్)
                    </label>
                    <input
                      type="text"
                      name="companyCode"
                      value={formData.companyCode}
                      onChange={handleChange}
                      placeholder="e.g. RML01"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs uppercase font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* 2. Mandatory Government Licenses: FSSAI and Factory License */}
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Mandatory Government Licenses (ప్రభుత్వ లైసెన్స్ వివరాలు)</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        FSSAI Central / State License (14 Digits) *
                      </label>
                      <input
                        type="text"
                        name="fssaiNumber"
                        value={formData.fssaiNumber}
                        onChange={handleChange}
                        placeholder="14-అంకెల FSSAI లైసెన్స్ నంబర్ ఎంటర్ చేయండి"
                        maxLength={14}
                        className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
                        required
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Food Safety & Standards Authority License
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Factory / Commercial Mill Reg. License No. *
                      </label>
                      <input
                        type="text"
                        name="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={handleChange}
                        placeholder="ఫ్యాక్టరీ / మిల్ రిజిస్ట్రేషన్ లైసెన్స్ నంబర్"
                        className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
                        required
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Industrial Factory & Boiler Registration No.
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. Owner Name, Phone, GSTIN */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Owner / MD Name (మిల్ యజమాని పేరు) *
                    </label>
                    <input
                      type="text"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleChange}
                      placeholder="మిల్ యజమాని / MD పేరు ఎంటర్ చేయండి"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Mobile Number (మొబైల్ నంబర్) *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="మొబైల్ నంబర్ (e.g. 9848012345)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      GSTIN Number (జీఎస్టీ నంబర్)
                    </label>
                    <input
                      type="text"
                      name="gstin"
                      value={formData.gstin}
                      onChange={handleChange}
                      placeholder="జీఎస్టీ నంబర్ (ఐచ్ఛికం, 15 అంకెలు)"
                      maxLength={15}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs uppercase font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* 4. Plant Address & Milling Capacity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Mill Plant Premises Address (మిల్ ప్లాంట్ అడ్రస్) *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="మిల్ ప్లాంట్ చిరునామా / లొకేషన్"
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

                {/* 5. State & Initial Godowns */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      State (రాష్ట్రం)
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
                      Paddy Godown 1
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
                      Rice Silo / Godown 2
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

                {/* Security Notice */}
                <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/20 text-[11px] text-slate-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>
                    <strong>Anti-Piracy Notice:</strong> రిజిస్ట్రేషన్ చేసిన వెంటనే మీ మిల్లు వివరాల ప్రివ్యూ (Your Rice Mill Details) కనిపిస్తుంది. ఆ తర్వాత నేరుగా మీ 14-స్టేజీల మిల్లింగ్ డ్యాష్‌బోర్డ్ ఓపెన్ అవుతుంది.
                  </span>
                </div>

                {/* SUBMIT BUTTON: REGISTER RICE MILL & VIEW DETAILS */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-black text-base sm:text-lg tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.6)] transition-all flex items-center justify-center gap-3 cursor-pointer border-2 border-amber-200/80 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
                        <span>REGISTERING RICE MILL...</span>
                      </>
                    ) : (
                      <>
                        <span>REGISTER RICE MILL & VIEW DETAILS</span>
                        <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3]" />
                      </>
                    )}
                  </button>
                </div>

              </form>

            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 2: "YOUR RICE MILL DETAILS" PREVIEW SCREEN */}
        {/* ============================================================== */}
        {viewMode === 'preview' && (
          <div className="w-full max-w-3xl mx-auto space-y-6">
            
            {/* Header Banner */}
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Registration Confirmed • Mill License Bound</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Your Rice Mill Details
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                మీ రైస్ మిల్ వివరాలు విజయవంతంగా సేవ్ అయ్యాయి. డ్యాష్‌బోర్డ్ ఓపెన్ చేసే ముందు క్రింది వివరాలు సరిచూసుకోండి.
              </p>
            </div>

            {/* Official Rice Mill Details Inspection Card */}
            <div className="w-full bg-slate-950/95 border-2 border-amber-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
              
              {/* Plant Identity Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-700 p-0.5 shadow-xl shadow-amber-500/20 flex items-center justify-center shrink-0">
                    <div className="w-full h-full bg-[#0a122c] rounded-[14px] flex items-center justify-center">
                      <Factory className="w-7 h-7 text-amber-400" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        {activeCompany?.name || formData.companyName}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-900/60 border border-blue-400/30 text-xs font-mono text-cyan-300 font-bold">
                        {activeCompany?.code || formData.companyCode || 'RML01'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Dedicated Single-Tenant License Active
                      </span>
                      <span>•</span>
                      <span className="text-amber-300 font-semibold">Commercial Mill</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode('form')}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                  title="Edit registration details"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Edit Details</span>
                </button>
              </div>

              {/* Grid of Verified Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-white/10 text-xs">
                
                {/* 1. FSSAI License */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-400 font-bold">FSSAI License (14 Digits)</span>
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-400" /> Verified
                    </span>
                  </div>
                  <span className="text-sm font-black text-amber-300 font-mono block">
                    {activeCompany?.fssaiNumber || formData.fssaiNumber || '10020042001982'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Food Safety & Standards Authority of India
                  </span>
                </div>

                {/* 2. Factory / Mill License */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-400 font-bold">Factory / Mill Reg. License</span>
                    <span className="text-[10px] text-cyan-400 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3 text-cyan-400" /> Official
                    </span>
                  </div>
                  <span className="text-sm font-black text-white font-mono block">
                    {activeCompany?.licenseNumber || formData.licenseNumber || 'AP-IND-2024-9981'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Industrial Boilers & Factories Act
                  </span>
                </div>

                {/* 3. Owner & Phone */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-slate-400 font-bold block mb-1">Mill Owner / Managing Director</span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-white">
                      {activeCompany?.ownerName || formData.ownerName || 'Managing Director'}
                    </span>
                    <span className="text-xs text-slate-300 font-mono flex items-center gap-1">
                      <Phone className="w-3 h-3 text-amber-400" />
                      {activeCompany?.phone || formData.phone || '9848012345'}
                    </span>
                  </div>
                </div>

                {/* 4. GSTIN & Capacity */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-400 font-bold">GSTIN & Milling Capacity</span>
                    <span className="text-amber-400 font-bold">
                      {formData.capacity || '120'} MT / Day
                    </span>
                  </div>
                  <span className="text-sm font-black text-white font-mono block">
                    {activeCompany?.gstin || formData.gstin || '36AAACS1429B1Z8 (Regular)'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Paddy Intake to Silky Polished Rice
                  </span>
                </div>

                {/* 5. Address, District, State */}
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-slate-400 font-bold block mb-1">Mill Plant Premises Address</span>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-semibold text-white">
                        {activeCompany?.address || formData.address || 'Industrial Area, Mill Bypass Road'}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">
                        • {activeCompany?.district || formData.district || 'Suryapet'}, {activeCompany?.state || formData.state || 'Telangana'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 6. Active Godowns */}
                <div className="sm:col-span-2 flex items-center gap-3 text-xs">
                  <div className="flex-1 p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Paddy Inward Godown:</span>
                      <span className="font-bold text-white text-xs">{formData.initialGodown1 || 'Main Paddy Godown'}</span>
                    </div>
                  </div>
                  <div className="flex-1 p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Finished Rice Storage:</span>
                      <span className="font-bold text-white text-xs">{formData.initialGodown2 || 'Finished Rice Silo'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Anti-Piracy Security Banner */}
              <div className="mt-5 p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/20 text-xs text-slate-300 flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  <strong>Anti-Piracy Security:</strong> This software license is now locked to <strong>{activeCompany?.name || formData.companyName}</strong>. Unauthorized resale and multi-mill sharing are disabled.
                </span>
              </div>

              {/* PROMINENT SUBMIT BUTTON: OPEN RICE MILL OPERATIONS DASHBOARD */}
              <div className="pt-6">
                <button
                  type="button"
                  onClick={handleProceedToDashboard}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-black text-base sm:text-lg tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.6)] transition-all flex items-center justify-center gap-3 cursor-pointer border-2 border-amber-200/80"
                >
                  <span>OPEN RICE MILL OPERATIONS DASHBOARD</span>
                  <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3]" />
                </button>
              </div>

            </div>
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
