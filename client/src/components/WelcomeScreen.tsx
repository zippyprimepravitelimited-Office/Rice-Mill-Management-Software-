import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted, onOpenOnboarding }) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between items-center bg-[#050b1a] overflow-hidden px-4 py-8 select-none">
      {/* Dynamic Background Image Overlay with Deep Navy Gradient */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-25 filter blur-[1px] transform scale-105"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1920&q=80')`
        }}
      />
      
      {/* Dark Navy Radial Lighting Overlay */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#050b1a]/85 via-[#070e24]/90 to-[#050b1a] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.18)_0%,transparent_70%)] pointer-events-none" />

      {/* Top Header / Brand Badge (Matches Page 1) */}
      <div className="relative z-10 w-full flex justify-center pt-2">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 p-0.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center transform hover:scale-105 transition-transform">
          <div className="w-full h-full bg-[#0d1633] rounded-[14px] flex flex-col items-center justify-center">
            <span className="text-white font-extrabold text-2xl tracking-tighter">RM</span>
            <span className="text-[7px] text-indigo-300 font-bold uppercase tracking-widest -mt-1">ERP</span>
          </div>
        </div>
      </div>

      {/* Center Welcome Content */}
      <div className="relative z-10 max-w-xl text-center px-4 my-auto">
        {/* Enterprise Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-6 shadow-inner backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Universal Commercial Edition • MVP 1.0</span>
        </div>

        {/* Title Matching Screenshot Page 1 */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Welcome to{' '}
          <span className="text-[#f59e0b] drop-shadow-[0_2px_12px_rgba(245,158,11,0.4)]">
            Rice Mill ERP
          </span>
        </h1>

        {/* Subtitle Matching Screenshot Page 1 */}
        <p className="mt-4 text-base sm:text-lg text-slate-300 font-medium">
          The <span className="text-[#fbbf24] font-bold">Next-Gen</span> Rice Mill Enterprise Platform
        </p>
        <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Comprehensive multi-tenant software for Own Paddy Procurement, High-Yield Milling, Custom Milling & Finished Rice Logistics.
        </p>

        {/* Primary CTA: "Get Started" Pill Button */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs mx-auto">
          <button
            onClick={onGetStarted}
            className="w-full py-3.5 px-8 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white font-bold text-base shadow-[0_4px_25px_rgba(245,158,11,0.45)] hover:shadow-[0_6px_30px_rgba(245,158,11,0.65)] transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Alternative Action: Onboard New Mill */}
        <button
          onClick={onOpenOnboarding}
          className="mt-4 text-xs text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4 tracking-wide transition-colors"
        >
          Register New Rice Mill Enterprise
        </button>
      </div>

      {/* Footer Matching Screenshot Page 1 */}
      <div className="relative z-10 text-center pb-2">
        <p className="text-[11px] text-slate-500 font-normal">
          © 2025 Rice Mill Management Software. All rights reserved.
        </p>
      </div>
    </div>
  );
};
