import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Loader2, ArrowLeft, Factory, ShieldCheck, KeyRound } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import { AuthResponse } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (authData: AuthResponse) => void;
  onBackToWelcome: () => void;
  onOpenOnboarding?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onBackToWelcome,
  onOpenOnboarding
}) => {
  const [username, setUsername] = useState('Zippyricemillmanagement');
  const [password, setPassword] = useState('M.Zippy@909software');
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
      
      {/* Ambient background waves & deep blue gradient */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-[#03091e] via-[#051138] to-[#020617]" />
        
        {/* Soft luminous blue glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]" />
        
        {/* Fluid wave in lower background */}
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

      {/* Main Login Screen Card: Centered on Desktop, Tablet & Mobile */}
      <div className="relative z-10 w-full max-w-[420px] flex flex-col justify-between min-h-[90vh] max-h-[880px] py-4 px-3 sm:px-6">
        
        {/* TOP STATUS BAR & CLEAN HEADER */}
        <div>
          {/* Top Header Row: Back button on Left, App Badge on Right */}
          <div className="w-full flex items-center justify-between pt-2 pb-2">
            <button
              onClick={onBackToWelcome}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            {/* Rice Mill ERP Badge (Clean, No SITS logo) */}
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/80 border border-amber-500/30 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10.5px] font-bold text-amber-300">Rice Mill Cloud</span>
            </div>
          </div>

          {/* CLEAN RICE MILL BRAND HEADER (SITS Logo completely removed) */}
          <div className="flex flex-col items-center justify-center mt-3 mb-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-500 to-amber-700 p-0.5 shadow-xl shadow-amber-500/25 flex items-center justify-center mb-3">
              <div className="w-full h-full bg-[#0a0f24] rounded-[14px] flex items-center justify-center border border-amber-400/30">
                <Factory className="w-8 h-8 text-amber-400" />
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-wider uppercase">
              RICE MILL ERP
            </h2>
            <p className="text-xs text-amber-400 font-semibold tracking-wide mt-1">
              Rice Mill Management Software Portal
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
            
            {/* User Name Field */}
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

            {/* Password Field */}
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

            {/* SIGN IN BUTTON */}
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

          {/* New Rice Mill Owner Registration (Before entering Dashboard) */}
          {onOpenOnboarding && (
            <div className="mt-4 pt-3 border-t border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block mb-1.5">
                New Rice Mill Owner / License Holder?
              </span>
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 hover:text-amber-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm group"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>+ Register New Rice Mill Software</span>
              </button>
            </div>
          )}

          {/* Quick Credentials Info / 1-Click Login */}
          <div className="mt-4 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setShowDemoLogins(!showDemoLogins)}
              className="text-[11px] text-slate-400 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{showDemoLogins ? '▲ Hide Login Credentials' : '▼ Show Login Credentials'}</span>
            </button>

            {showDemoLogins && (
              <div className="w-full mt-2.5 p-2.5 rounded-xl bg-[#091126]/90 border border-slate-800 space-y-2 animate-fadeIn">
                <button
                  type="button"
                  onClick={() => setDemoCredentials('Zippyricemillmanagement', 'M.Zippy@909software')}
                  className="w-full p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 hover:border-amber-400 text-left transition-all cursor-pointer"
                >
                  <div className="text-[10.5px] font-bold text-amber-300 flex items-center justify-between">
                    <span>Zippy Administrator Account</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-200">ACTIVE</span>
                  </div>
                  <div className="text-[9.5px] text-slate-300 mt-0.5">
                    User: <strong className="text-white">Zippyricemillmanagement</strong>
                  </div>
                  <div className="text-[9px] text-slate-400">
                    Pass: M.Zippy@909software
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoCredentials('admin@swarnaagro.com', 'admin123')}
                    className="p-1.5 rounded-lg bg-blue-950/60 border border-blue-500/30 hover:border-blue-400 text-left transition-all cursor-pointer"
                  >
                    <div className="text-[9.5px] font-bold text-blue-300">Tenant 1 (Swarna)</div>
                    <div className="text-[8.5px] text-slate-400 truncate">admin@swarnaagro.com</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoCredentials('owner@kaveririce.com', 'kaveri123')}
                    className="p-1.5 rounded-lg bg-purple-950/60 border border-purple-500/30 hover:border-purple-400 text-left transition-all cursor-pointer"
                  >
                    <div className="text-[9.5px] font-bold text-purple-300">Tenant 2 (Kaveri)</div>
                    <div className="text-[8.5px] text-slate-400 truncate">owner@kaveririce.com</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER LINKS */}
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
