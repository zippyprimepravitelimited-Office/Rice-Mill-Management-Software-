import React from 'react';
import { Power, Moon, Bell, Building2, User as UserIcon, Shield, Sparkles, ArrowLeft } from 'lucide-react';
import { User, Company } from '../types';

interface HeaderProps {
  user: User;
  company: Company;
  activeView: string;
  onToggleView: (view: any) => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  company,
  activeView,
  onToggleView,
  onLogout
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#070e24]/90 backdrop-blur-md border-b border-[#1e3575]/80 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Brand Badge & Active Company Profile */}
        <div className="flex items-center gap-3">
          {/* Violet Brand Icon (Matches Reference Page 3) */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-700 p-0.5 shadow-md flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-[#0d1633] rounded-[9px] flex items-center justify-center">
              <span className="text-white font-extrabold text-xs">RM</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-extrabold text-sm tracking-tight truncate max-w-[180px] sm:max-w-xs">
                {company.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-blue-900/60 border border-blue-400/30 text-[10px] font-mono text-blue-300 font-bold">
                {company.code}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Tenant
              </span>
              <span>•</span>
              <span className="text-amber-300 font-semibold">{user.role}</span>
            </div>
          </div>
        </div>

        {/* Center: View Switcher (Launcher Grid vs Analytics Dashboard) + Universal Back Button */}
        <div className="flex items-center gap-2">
          {activeView !== 'launcher' && (
            <button
              onClick={() => onToggleView('launcher')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-700/70 to-indigo-700/70 hover:from-blue-600 hover:to-indigo-600 border border-blue-400/50 text-white text-xs font-bold transition-all shadow-md shadow-blue-900/30 cursor-pointer"
              title="Go Back to All Modules Grid"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Modules</span>
            </button>
          )}

          <div className="hidden md:flex items-center bg-[#101d42] border border-[#1e3575] rounded-xl p-1 text-xs">
            <button
              onClick={() => onToggleView('launcher')}
              className={`py-1.5 px-3 rounded-lg font-bold transition-all ${
                activeView === 'launcher'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Module Grid
            </button>
            <button
              onClick={() => onToggleView('dashboard')}
              className={`py-1.5 px-3 rounded-lg font-bold transition-all ${
                activeView === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Analytics Dashboard
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile view toggle */}
          <button
            onClick={() => onToggleView(activeView === 'launcher' ? 'dashboard' : 'launcher')}
            className="md:hidden py-1 px-2 rounded-lg bg-blue-950 border border-blue-500/30 text-blue-300 text-[11px] font-bold"
          >
            {activeView === 'launcher' ? 'Analytics' : 'Grid'}
          </button>

          {/* Theme / Dark Mode Moon Icon */}
          <button
            className="w-8 h-8 rounded-full bg-[#101d42] border border-[#1e3575] text-sky-400 flex items-center justify-center hover:bg-blue-900/50 transition-colors"
            title="Dark Mode Active"
          >
            <Moon className="w-4 h-4" />
          </button>

          {/* Power / Logout Button (Red Circle matching Page 3) */}
          <button
            onClick={onLogout}
            className="w-8 h-8 rounded-full bg-red-950/60 border border-red-500/40 text-red-400 flex items-center justify-center hover:bg-red-900/60 transition-colors"
            title="Logout"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
