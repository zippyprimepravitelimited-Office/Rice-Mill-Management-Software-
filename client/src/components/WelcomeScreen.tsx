import React from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Scale, 
  Factory, 
  ShieldCheck, 
  Layers, 
  Scan, 
  PackageCheck, 
  Truck, 
  ChevronRight,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

const MILL_HIGHLIGHTS = [
  {
    icon: Scale,
    title: 'Digital Weighbridge & Inward',
    desc: 'Gross/Tare weighment & auto moisture cut deduction',
    tag: 'INTAKE'
  },
  {
    icon: Layers,
    title: 'Hulling & Multi-Pass Polishing',
    desc: 'Rubber-roll shellers & silky water-mist friction whiteners',
    tag: 'MILLING'
  },
  {
    icon: Scan,
    title: 'Bichromatic AI Color Sorter',
    desc: 'High-speed CCD cameras for discolored grain rejection',
    tag: 'SORTING'
  },
  {
    icon: PackageCheck,
    title: 'Automated Weighing & Bagging',
    desc: 'Load-cell electronic 25kg/50kg packing & lot coding',
    tag: 'PACKING'
  }
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onGetStarted,
  onOpenOnboarding
}) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#02050e] text-slate-100 overflow-x-hidden select-none">
      
      {/* 1. VISIBLE, CRISP RICE MILL FACILITY BACKGROUND (NO HEAVY BLUR) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* The Real Modern Rice Mill Complex: Clearly visible with towering silos & elevators */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 opacity-70"
          style={{ 
            backgroundImage: `url('/rice-bg.jpg?v=2')`,
            filter: 'contrast(1.08) brightness(0.85)'
          }}
        />
        {/* Subtle dark gradient overlay ensuring 100% text readability while mill remains sharp */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#02050e]/85 via-[#02050e]/45 to-[#02050e]/90" />
        {/* Warm golden morning ambient highlights */}
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-amber-500/15 rounded-full blur-[140px]" />
      </div>

      {/* 2. TOP ENTERPRISE HEADER BAR */}
      <header className="relative z-20 w-full flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/10 bg-[#02050e]/85 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Circular Rice Mill Emblem */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-0.5 shadow-lg shadow-amber-500/25 flex items-center justify-center">
            <div className="w-full h-full bg-[#0a0f24] rounded-[10px] flex items-center justify-center border border-amber-400/30">
              <Factory className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-wide text-white uppercase">
                RICE MILL MANAGEMENT SOFTWARE
              </h1>
              <span className="hidden md:inline-block px-2 py-0.5 text-[9px] font-bold tracking-wider text-amber-300 bg-amber-500/15 rounded-full border border-amber-500/30">
                ENTERPRISE ERP
              </span>
            </div>
            <p className="text-[11px] text-slate-300 hidden sm:block">
              Integrated Commercial Rice Mill Automation & Cloud Platform
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">Mill Plant:</span>
            <span className="text-emerald-400 font-bold">14 Stages Online</span>
          </div>

          {onOpenOnboarding && (
            <button
              onClick={onOpenOnboarding}
              className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 hover:text-amber-200 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Register New Rice Mill License"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">+ Register New Mill</span>
              <span className="sm:hidden">Register</span>
            </button>
          )}

          <button
            onClick={onGetStarted}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 3. MAIN HERO CONTENT: Rice Mill UI/UX Showcase */}
      <main className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        
        {/* LEFT COLUMN: Modern Agro-Tech Enterprise Introduction & Machinery Highlights */}
        <div className="flex-1 max-w-2xl flex flex-col items-start text-left">
          
          {/* System Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-amber-500/40 backdrop-blur-md shadow-lg shadow-amber-500/10 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-amber-300 tracking-wide uppercase">
              Integrated Milling Technology Platform
            </span>
          </div>

          {/* Main Hero Headline */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.15] drop-shadow-md">
            Next-Gen Smart <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500">
              Rice Mill Enterprise
            </span> <br />
            Management System
          </h2>

          <p className="mt-4 text-sm sm:text-base text-slate-200 font-medium leading-relaxed max-w-xl drop-shadow">
            Streamline your entire commercial rice milling operation from digital weighbridge & moisture cuts to pneumatic hulling, silky mist polishing, optical color sorting, and automated dispatch.
          </p>

          {/* Quick Mill Facility Telemetry Badges */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-xl">
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md shadow-md">
              <span className="text-[10px] text-slate-400 block font-semibold">Head Rice Yield</span>
              <span className="text-sm font-black text-amber-400">67.2% Target</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md shadow-md">
              <span className="text-[10px] text-slate-400 block font-semibold">Weighbridge</span>
              <span className="text-sm font-black text-cyan-400">Digital Sync</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md shadow-md">
              <span className="text-[10px] text-slate-400 block font-semibold">Processing Flow</span>
              <span className="text-sm font-black text-emerald-400">120 MT/Day</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md shadow-md">
              <span className="text-[10px] text-slate-400 block font-semibold">Architecture</span>
              <span className="text-sm font-black text-indigo-400">Multi-Tenant</span>
            </div>
          </div>

          {/* Rice Mill Processing Modules Grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
            {MILL_HIGHLIGHTS.map((item, index) => {
              const Icon = item.icon;
              return (
                <div 
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 backdrop-blur-md transition-all shadow-md group"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-8 flex flex-col gap-3 w-full max-w-md">
            {/* BIG PROMINENT "GET STARTED" BUTTON */}
            <button
              onClick={onGetStarted}
              aria-label="Launch Rice Mill Management Software"
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-black text-base sm:text-lg tracking-wider uppercase shadow-[0_8px_30px_rgba(245,158,11,0.65)] hover:shadow-[0_12px_40px_rgba(245,158,11,0.85)] transition-all duration-200 cursor-pointer flex items-center justify-center gap-3 border-2 border-amber-200/80 group"
              title="Click to Launch Rice Mill ERP"
            >
              <span>GET STARTED</span>
              <ArrowRight className="w-5 h-5 text-slate-950 stroke-[3] group-hover:translate-x-1.5 transition-transform" />
            </button>

            {/* REGISTER NEW RICE MILL SOFTWARE LICENSE */}
            {onOpenOnboarding && (
              <button
                onClick={onOpenOnboarding}
                className="w-full py-3 px-4 rounded-xl bg-slate-950/80 hover:bg-[#0c183a] border border-amber-500/40 text-amber-300 hover:text-amber-200 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md group"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>+ Register New Rice Mill (FSSAI & License Activation)</span>
              </button>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Featured High-Definition Rice Mill Hero Card */}
        <div className="w-full max-w-[380px] sm:max-w-[420px] aspect-[9/16] rounded-[36px] overflow-hidden shadow-[0_0_90px_rgba(0,0,0,0.95),0_0_45px_rgba(245,158,11,0.35)] border-2 border-amber-500/40 ring-1 ring-white/10 bg-black flex flex-col justify-between relative group shrink-0">
          
          {/* Golden Paddy to Polished Rice Visual */}
          <img
            src="/rice-hero.jpg?v=1"
            alt="Paddy to Polished Rice Transformation"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition-transform duration-700"
            style={{
              imageRendering: 'high-quality',
              filter: 'contrast(1.06) brightness(1.02)'
            }}
          />

          {/* Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/90 pointer-events-none" />

          {/* Card Top Pill */}
          <div className="relative z-20 pt-5 px-5 flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-black/60 border border-amber-500/40 backdrop-blur-md text-[10px] font-bold text-amber-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              MILL SYSTEM ACTIVE
            </span>
            <span className="text-[10px] font-mono text-slate-300 bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
              Milling Flow A+
            </span>
          </div>

          {/* Card Bottom Overlay & Tap Action */}
          <div className="relative z-20 pb-5 px-5 flex flex-col items-center text-center">
            <div className="w-full p-3.5 rounded-2xl bg-black/70 border border-white/10 backdrop-blur-md shadow-xl mb-3">
              <h4 className="text-sm font-extrabold text-white">
                Golden Paddy ➔ Crystalline Rice
              </h4>
              <p className="text-[11px] text-amber-300 font-semibold mt-0.5">
                Full Milling Automation & Traceability
              </p>
            </div>

            <button
              onClick={onGetStarted}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-amber-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-200"
            >
              <span>Launch Platform</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

        </div>

      </main>

      {/* 4. BOTTOM FOOTER & CONTINUOUS RICE MILL STAGES TICKER */}
      <footer className="relative z-20 w-full border-t border-white/10 bg-[#02050e]/85 backdrop-blur-md py-2.5 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Full Milling Sequence: <strong className="text-slate-200">14 Stages Active</strong></span>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[11px]">
          <span>Weighbridge</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Pre-Cleaner</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Parboiling</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>De-Husker</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Emery Polisher</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Color Sorter</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Packaging</span>
        </div>
        <div className="text-[10.5px] text-slate-400 font-medium">
          © 2024 Sri Thirumala Agro Industries. All rights reserved.
        </div>
      </footer>

    </div>
  );
};

export default WelcomeScreen;
