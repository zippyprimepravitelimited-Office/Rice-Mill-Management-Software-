import React from 'react';
import { ArrowRight, Sparkles, Scale, Factory, ShieldCheck, ChevronRight, CheckCircle2 } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onGetStarted,
  onOpenOnboarding 
}) => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#02050e] overflow-hidden select-none px-3 sm:px-6 py-4 sm:py-8">
      
      {/* 1. Cinematic Ambient Rice Mill Background (Desktop & Tablet) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Soft atmospheric blur of the rice milling facility */}
        <div 
          className="absolute inset-0 bg-cover bg-center filter blur-3xl opacity-35 scale-110"
          style={{ backgroundImage: `url('/rice-bg.jpg?v=1')` }}
        />
        {/* Deep navy vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#02050e]/90 via-[#02050e]/60 to-[#02050e]" />
        
        {/* Warm golden radial lighting */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-amber-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      {/* 2. Main Central Rice Mill Enterprise Showcase Card */}
      {/* Strictly Centered on Desktop, Tablet & Mobile */}
      <div 
        className="relative z-10 w-full max-w-[430px] aspect-[9/16] max-h-[94vh] rounded-[36px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.95),0_0_45px_rgba(245,158,11,0.3)] border-2 border-amber-500/40 ring-1 ring-white/10 bg-black flex flex-col justify-between"
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.95), 0 0 50px rgba(245, 158, 11, 0.25)'
        }}
      >
        {/* High-Definition Rice Mill Hero Photograph (Golden Paddy to Polished Rice & Modern Silos) */}
        <img
          src="/rice-hero.jpg?v=1"
          alt="Sri Thirumala Agro Industries - Rice Mill Management System"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            imageRendering: 'high-quality',
            filter: 'contrast(1.05) brightness(1.02)'
          }}
        />

        {/* Dynamic Dark Gradient Vignette for Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/25 to-black/90 pointer-events-none" />

        {/* TOP BRAND HEADER */}
        <div className="relative z-20 pt-6 px-5 flex flex-col items-center text-center">
          
          {/* Circular Rice Mill Gear Emblem */}
          <div className="relative mb-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-[1.5px] shadow-xl shadow-amber-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-[#0a0f24] rounded-[14px] flex flex-col items-center justify-center p-1 border border-amber-400/30">
                <div className="flex items-center gap-1">
                  <Factory className="w-4 h-4 text-amber-400" />
                  <span className="text-white font-black text-sm tracking-tight">STA</span>
                </div>
                <span className="text-[6.5px] font-bold text-amber-300 tracking-widest uppercase mt-0.5">
                  RICE MILL
                </span>
              </div>
            </div>
          </div>

          <h1 className="text-sm font-extrabold tracking-wider text-white uppercase flex items-center gap-1.5 justify-center">
            <span>SRI THIRUMALA AGRO INDUSTRIES</span>
          </h1>
          <p className="text-[10.5px] font-semibold text-amber-400/90 tracking-wide mt-0.5">
            Commercial Rice Mill Enterprise Platform (ERP)
          </p>

          {/* Live System Operational Status Badge */}
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 border border-amber-500/30 backdrop-blur-md shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-200">Milling Operations Live:</span>
            <span className="text-[10px] font-black text-amber-400">14 Stages Online</span>
          </div>
        </div>

        {/* MIDDLE HIGHLIGHTS & RICE PROCESSING PILLS */}
        <div className="relative z-20 px-5 flex flex-col items-center text-center my-auto">
          
          {/* Quick Metrics Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 backdrop-blur-md text-[10px] text-slate-200">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Head Rice Yield: <strong className="text-amber-400">67.2%</strong></span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 backdrop-blur-md text-[10px] text-slate-200">
              <Scale className="w-3 h-3 text-cyan-400" />
              <span>Weighbridge: <strong className="text-cyan-400">Digital Auto-Sync</strong></span>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-lg leading-tight">
            Next-Gen Smart <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500">
              Rice Mill Management
            </span>
          </h2>
          <p className="text-xs text-slate-300 font-medium tracking-wide mt-2 max-w-[320px] drop-shadow-md leading-relaxed">
            Automate paddy procurement, moisture lab testing, hulling, silky polishing, optical sorting & godown dispatch.
          </p>
        </div>

        {/* BOTTOM ACTION AREA */}
        <div className="relative z-20 pb-6 px-6 flex flex-col items-center">
          
          {/* BIG PROMINENT "GET STARTED" BUTTON */}
          <button
            onClick={onGetStarted}
            aria-label="Launch Rice Mill Management Software"
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-black text-base sm:text-lg tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.65)] hover:shadow-[0_12px_40px_rgba(245,158,11,0.85)] transition-all duration-200 cursor-pointer flex items-center justify-center gap-3 border-2 border-amber-200/80 group"
            title="Click to Launch Rice Mill ERP"
          >
            <span>GET STARTED</span>
            <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3] group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Sub-option: Onboard New Mill */}
          {onOpenOnboarding && (
            <button
              onClick={onOpenOnboarding}
              className="mt-3 text-[11px] font-bold text-amber-300 hover:text-white transition-colors cursor-pointer underline underline-offset-4 decoration-amber-400/60 hover:decoration-white"
            >
              + Register New Rice Mill Enterprise
            </button>
          )}

          {/* Copyright notice */}
          <p className="mt-4 text-[10px] text-slate-400/80 font-medium tracking-wider">
            © 2024 Sri Thirumala Agro Industries. All rights reserved.
          </p>

          {/* Subtle home bar */}
          <div className="w-28 h-1 rounded-full bg-white/20 mt-2" />
        </div>

      </div>
    </div>
  );
};

export default WelcomeScreen;
