import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import { AuthResponse } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (authData: AuthResponse) => void;
  onOpenOnboarding: () => void;
  onBackToWelcome: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onOpenOnboarding,
  onBackToWelcome
}) => {
  const [username, setUsername] = useState('admin@swarnaagro.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDemoLogins, setShowDemoLogins] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMessage('Please enter both User Name and Password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const data = await api.login({ username: username.trim(), password });
      setAuthToken(data.token);
      onLoginSuccess(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMessage('');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#020617] text-white overflow-hidden select-none px-4 py-6">
      
      {/* Ambient background waves & deep blue gradient matching the screenshot */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-[#03091e] via-[#051138] to-[#020617]" />
        
        {/* Soft luminous blue glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]" />
        
        {/* Fluid wave in lower background (matching screenshot wave curve) */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full opacity-35"
          viewBox="0 0 1440 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,192 C288,260 480,120 720,180 C960,240 1200,140 1440,200 L1440,400 L0,400 Z"
            fill="url(#wave-gradient)"
          />
          <path
            d="M0,240 C320,180 540,280 820,210 C1100,140 1280,260 1440,220 L1440,400 L0,400 Z"
            fill="url(#wave-gradient-2)"
            opacity="0.6"
          />
          <defs>
            <linearGradient id="wave-gradient" x1="0" y1="0" x2="1440" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1d4ed8" stopOpacity="0.8" />
              <stop offset="1" stopColor="#0284c7" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="wave-gradient-2" x1="1440" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2563eb" stopOpacity="0.7" />
              <stop offset="1" stopColor="#1e3a8a" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Main Login Screen Card: Centered on Desktop/Tablet and Mobile */}
      <div className="relative z-10 w-full max-w-[420px] flex flex-col justify-between min-h-[92vh] max-h-[900px] py-4 px-3 sm:px-6">
        
        {/* TOP STATUS BAR & HEADER */}
        <div>
          {/* Top Header Row: Back button on Left, App Icon Badge on Right (Exact match to screenshot) */}
          <div className="w-full flex items-center justify-between pt-2 pb-4">
            <button
              onClick={onBackToWelcome}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            {/* Top-Right App Icon Badge (Exact match to Purple/Gradient Aspiron.ai badge in screenshot) */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-amber-500 p-[1.5px] shadow-lg shadow-purple-600/30">
              <div className="w-full h-full bg-[#0a1029] rounded-[14px] flex flex-col items-center justify-center">
                <span className="text-white font-black text-sm tracking-tighter leading-none">
                  STA
                </span>
                <span className="text-[6.5px] text-amber-300 font-bold tracking-widest uppercase">
                  AGRO
                </span>
              </div>
            </div>
          </div>

          {/* CIRCULAR LOGO EMBLEM (Exact style match to the circular SITS gear emblem in screenshot) */}
          <div className="flex flex-col items-center justify-center mt-3 mb-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* Outer Gear Ring SVG */}
              <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(37,99,235,0.5)]" viewBox="0 0 200 200">
                {/* Gear Teeth / Outer Ring */}
                <g fill="#1e3a8a" stroke="#3b82f6" strokeWidth="2">
                  {[...Array(16)].map((_, i) => (
                    <rect
                      key={i}
                      x="93"
                      y="4"
                      width="14"
                      height="18"
                      rx="3"
                      transform={`rotate(${i * 22.5} 100 100)`}
                    />
                  ))}
                  <circle cx="100" cy="100" r="88" fill="#0f172a" stroke="#2563eb" strokeWidth="3" />
                </g>

                {/* White Inner Ring for Circular Text */}
                <circle cx="100" cy="100" r="74" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />

                {/* Circular Text Path */}
                <path
                  id="textPath-top"
                  d="M 38 100 A 62 62 0 0 1 162 100"
                  fill="none"
                />
                <path
                  id="textPath-bottom"
                  d="M 162 100 A 62 62 0 0 1 38 100"
                  fill="none"
                />

                <text fontSize="7.5" fontWeight="800" fill="#0f172a" letterSpacing="0.8">
                  <textPath href="#textPath-top" startOffset="50%" textAnchor="middle">
                    SRI THIRUMALA AGRO
                  </textPath>
                </text>
                <text fontSize="7" fontWeight="800" fill="#0f172a" letterSpacing="0.8">
                  <textPath href="#textPath-bottom" startOffset="50%" textAnchor="middle">
                    RICE MILL INDUSTRIES
                  </textPath>
                </text>

                {/* Deep Blue Center Circle */}
                <circle cx="100" cy="100" r="48" fill="#1d4ed8" />
                <circle cx="100" cy="100" r="46" fill="url(#center-gradient)" />

                {/* Orange/Amber Elliptical Orbit (Exact match to orange orbit across S in screenshot) */}
                <ellipse
                  cx="100"
                  cy="100"
                  rx="54"
                  ry="16"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="5"
                  transform="rotate(-25 100 100)"
                />
                <ellipse
                  cx="100"
                  cy="100"
                  rx="54"
                  ry="16"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  transform="rotate(-25 100 100)"
                />

                {/* Center Bold Stylized Initial "S" (Exact match to center letter in screenshot) */}
                <text
                  x="100"
                  y="114"
                  fontSize="40"
                  fontWeight="900"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  fill="#ffffff"
                  textAnchor="middle"
                  filter="drop-shadow(0px 3px 6px rgba(0,0,0,0.6))"
                >
                  S
                </text>

                <defs>
                  <radialGradient id="center-gradient" cx="40%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#1d4ed8" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </radialGradient>
                </defs>
              </svg>
            </div>

            {/* Name under emblem: "SITS" in screenshot -> "STA" / "SRI THIRUMALA" */}
            <h2 className="text-xl font-bold text-white tracking-wider mt-2 font-serif">
              SITS
            </h2>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">
              Sri Thirumala Agro Industries • Rice Mill ERP
            </p>
          </div>
        </div>

        {/* LOGIN FORM SECTION */}
        <div className="w-full flex-1 flex flex-col justify-center">
          
          {/* Error Message */}
          {errorMessage && (
            <div className="w-full mb-3 p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            
            {/* User Name Field (Exact styling from screenshot) */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                User Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your User Name"
                  className="w-full h-13 py-3.5 px-4.5 rounded-xl bg-[#091126]/90 border border-[#2563eb]/50 focus:border-[#38bdf8] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-[0_0_15px_rgba(37,99,235,0.15)]"
                  required
                />
              </div>
            </div>

            {/* Password Field (Exact styling from screenshot with Eye icon) */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-13 py-3.5 px-4.5 pr-12 rounded-xl bg-[#091126]/90 border border-[#2563eb]/50 focus:border-[#38bdf8] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-[0_0_15px_rgba(37,99,235,0.15)]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer p-1"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5 text-slate-300" /> : <Eye className="w-5 h-5 text-slate-400" />}
                </button>
              </div>
            </div>

            {/* SIGN IN BUTTON (Vibrant solid electric blue, exact match to screenshot) */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-13 py-3.5 px-4 rounded-xl bg-[#1668e3] hover:bg-[#155cc7] active:bg-[#0f4eb0] text-white font-bold text-sm tracking-wider uppercase shadow-[0_6px_25px_rgba(22,104,227,0.55)] hover:shadow-[0_8px_30px_rgba(22,104,227,0.7)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>SIGNING IN...</span>
                  </>
                ) : (
                  <span>SIGN IN</span>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials Toggle (Convenient for Reviewers) */}
          <div className="mt-4 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setShowDemoLogins(!showDemoLogins)}
              className="text-[11px] text-slate-400 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{showDemoLogins ? '▲ Hide Quick Demo Logins' : '▼ Show Quick Multi-Tenant Demo Logins'}</span>
            </button>

            {showDemoLogins && (
              <div className="w-full mt-2.5 p-2 rounded-xl bg-[#091126]/80 border border-slate-800 grid grid-cols-2 gap-2 animate-fadeIn">
                <button
                  type="button"
                  onClick={() => setDemoCredentials('admin@swarnaagro.com', 'admin123')}
                  className="p-2 rounded-lg bg-blue-950/60 border border-blue-500/30 hover:border-blue-400 text-left transition-all cursor-pointer"
                >
                  <div className="text-[10px] font-bold text-blue-300">Tenant 1 (Swarna)</div>
                  <div className="text-[9px] text-slate-400 truncate">admin@swarnaagro.com</div>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoCredentials('owner@kaveririce.com', 'kaveri123')}
                  className="p-2 rounded-lg bg-purple-950/60 border border-purple-500/30 hover:border-purple-400 text-left transition-all cursor-pointer"
                >
                  <div className="text-[10px] font-bold text-purple-300">Tenant 2 (Kaveri)</div>
                  <div className="text-[9px] text-slate-400 truncate">owner@kaveririce.com</div>
                </button>
              </div>
            )}
          </div>

          {/* Register New Enterprise Mill Link */}
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold tracking-wide transition-colors cursor-pointer"
            >
              + Register New Rice Mill Enterprise
            </button>
          </div>
        </div>

        {/* FOOTER LINKS (Exact match to screenshot) */}
        {/* Terms & Conditions | Privacy policy */}
        {/* Contact Us */}
        <div className="w-full pt-6 pb-2 flex flex-col items-center gap-2 text-xs text-slate-300">
          <div className="flex items-center justify-center gap-6 font-medium">
            <a
              href="#terms"
              className="hover:text-white underline underline-offset-4 decoration-slate-400 hover:decoration-white transition-colors"
            >
              Terms & Conditions
            </a>
            <a
              href="#privacy"
              className="hover:text-white underline underline-offset-4 decoration-slate-400 hover:decoration-white transition-colors"
            >
              Privacy policy
            </a>
          </div>
          <a
            href="#contact"
            className="hover:text-white underline underline-offset-4 decoration-slate-400 hover:decoration-white transition-colors font-medium"
          >
            Contact Us
          </a>
        </div>

      </div>
    </div>
  );
};

export default LoginScreen;
