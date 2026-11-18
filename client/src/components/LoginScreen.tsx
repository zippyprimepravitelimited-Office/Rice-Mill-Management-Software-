import React, { useState } from 'react';
import { Eye, EyeOff, Lock, User, ShieldCheck, Factory, AlertCircle, Loader2 } from 'lucide-react';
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
    <div className="relative min-h-screen w-full flex flex-col justify-between items-center bg-[#050b1a] overflow-hidden px-4 py-6 select-none">
      {/* Ambient Flowing Light Waves (Matches Screenshot Page 2) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-[480px] h-[480px] rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-blue-700/20 via-blue-900/10 to-transparent" />
      </div>

      {/* Top Header Bar with Brand Badge on Top-Right (Page 2 Style) */}
      <div className="relative z-10 w-full max-w-md flex justify-between items-center pt-1 px-2">
        <button
          onClick={onBackToWelcome}
          className="text-xs text-slate-400 hover:text-white transition-colors"
        >
          ← Back
        </button>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-700 p-0.5 shadow-md flex items-center justify-center">
          <div className="w-full h-full bg-[#0d1633] rounded-[10px] flex items-center justify-center">
            <span className="text-white font-extrabold text-sm">RM</span>
          </div>
        </div>
      </div>

      {/* Center Auth Card & Logo */}
      <div className="relative z-10 w-full max-w-sm mx-auto my-auto flex flex-col items-center">
        {/* Center Circular Logo (Matches Page 2 Circle Seal) */}
        <div className="relative mb-3">
          <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-blue-600 via-sky-400 to-indigo-600 shadow-[0_0_25px_rgba(37,99,235,0.45)] flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-[#070e24] border-2 border-blue-400/30 flex flex-col items-center justify-center p-2 text-center">
              <Factory className="w-7 h-7 text-blue-400 mb-0.5" />
              <span className="text-[8px] font-bold text-amber-400 tracking-wider uppercase">MILL ERP</span>
            </div>
          </div>
        </div>

        {/* Logo Text Title */}
        <h2 className="text-xl font-extrabold text-white tracking-wider mb-6">
          RICE MILL ERP
        </h2>

        {/* Error Alert */}
        {errorMessage && (
          <div className="w-full mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {/* User Name Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 ml-1">
              User Name
            </label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your User Name"
                className="w-full py-3.5 px-4 pr-10 rounded-xl bg-[#101d42]/90 border border-[#1e3575] focus:border-blue-500 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-inner"
                required
              />
              <User className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 ml-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full py-3.5 px-4 pr-11 rounded-xl bg-[#101d42]/90 border border-[#1e3575] focus:border-blue-500 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-inner"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* SIGN IN Button (Matching Page 2) */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-sm tracking-wider uppercase shadow-[0_4px_20px_rgba(37,99,235,0.45)] hover:shadow-[0_6px_25px_rgba(37,99,235,0.65)] transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>SIGN IN</span>
              )}
            </button>
          </div>
        </form>

        {/* Multi-Tenant Quick Demo Logins (For Reviewers) */}
        <div className="w-full mt-6 pt-4 border-t border-slate-800/80">
          <p className="text-[11px] text-slate-400 text-center font-medium mb-2.5">
            Quick Multi-Tenant Demo Accounts:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDemoCredentials('admin@swarnaagro.com', 'admin123')}
              className="p-2 rounded-lg bg-blue-950/50 border border-blue-500/20 hover:border-blue-500/50 text-left transition-all group"
            >
              <div className="text-[10px] font-bold text-blue-300 group-hover:text-blue-200">
                Tenant 1 (Swarna)
              </div>
              <div className="text-[9px] text-slate-400 truncate">admin@swarnaagro.com</div>
            </button>

            <button
              type="button"
              onClick={() => setDemoCredentials('owner@kaveririce.com', 'kaveri123')}
              className="p-2 rounded-lg bg-purple-950/50 border border-purple-500/20 hover:border-purple-500/50 text-left transition-all group"
            >
              <div className="text-[10px] font-bold text-purple-300 group-hover:text-purple-200">
                Tenant 2 (Kaveri)
              </div>
              <div className="text-[9px] text-slate-400 truncate">owner@kaveririce.com</div>
            </button>
          </div>
        </div>

        {/* Register New Mill Onboarding Link */}
        <div className="mt-4 text-center">
          <button
            onClick={onOpenOnboarding}
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold tracking-wide transition-colors"
          >
            + Register New Rice Mill Enterprise
          </button>
        </div>
      </div>

      {/* Footer Links (Matches Screenshot Page 2) */}
      <div className="relative z-10 w-full max-w-sm mx-auto pt-4 flex flex-col items-center gap-2">
        <div className="flex items-center justify-center gap-5 text-xs text-slate-300 font-medium">
          <a href="#terms" className="hover:text-white underline underline-offset-2 transition-colors">
            Terms & Conditions
          </a>
          <a href="#privacy" className="hover:text-white underline underline-offset-2 transition-colors">
            Privacy policy
          </a>
        </div>
        <a href="#contact" className="text-xs text-slate-300 hover:text-white underline underline-offset-2 transition-colors">
          Contact Us
        </a>
      </div>
    </div>
  );
};
