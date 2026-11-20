import React from 'react';
import { 
  Scale, 
  FlaskConical, 
  Filter, 
  Flame, 
  Wind, 
  Layers, 
  Shuffle, 
  Sparkles, 
  Droplets, 
  SlidersHorizontal, 
  Scan, 
  PackageCheck, 
  Boxes, 
  Truck,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

interface MillStage {
  id: string;
  step: string;
  name: string;
  desc: string;
  icon: React.ElementType;
  tag: string;
  status: string;
}

const MILL_STAGES_LEFT: MillStage[] = [
  {
    id: 'stage-01',
    step: 'STAGE 01',
    name: 'Paddy Inward & Weighbridge',
    desc: 'Gross & Tare truck weighment, auto net quintals',
    icon: Scale,
    tag: 'INTAKE',
    status: 'ACTIVE'
  },
  {
    id: 'stage-02',
    step: 'STAGE 02',
    name: 'Moisture & Quality Lab',
    desc: 'Sample testing, moisture cut (14% base), quality check',
    icon: FlaskConical,
    tag: 'QC LAB',
    status: 'ACTIVE'
  },
  {
    id: 'stage-03',
    step: 'STAGE 03',
    name: 'Pre-Cleaning & De-Stoning',
    desc: 'Magnetic traps, rotary scalperator, density stone separator',
    icon: Filter,
    tag: 'CLEANING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-04',
    step: 'STAGE 04',
    name: 'Hydrothermal Parboiling',
    desc: 'Warm water soaking tanks, uniform steam conditioning',
    icon: Flame,
    tag: 'STEAMING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-05',
    step: 'STAGE 05',
    name: 'LSU Column Mechanical Drying',
    desc: 'Hot-air column aeration, controlled moisture reduction',
    icon: Wind,
    tag: 'DRYING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-06',
    step: 'STAGE 06',
    name: 'Pneumatic Rubber-Roll Hulling',
    desc: 'Shelling hullers, husk aspiration for boiler biomass fuel',
    icon: Layers,
    tag: 'HULLING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-07',
    step: 'STAGE 07',
    name: 'Compartment Paddy Separation',
    desc: 'Zig-zag gravity table separating brown rice from paddy',
    icon: Shuffle,
    tag: 'SEPARATION',
    status: 'ACTIVE'
  }
];

const MILL_STAGES_RIGHT: MillStage[] = [
  {
    id: 'stage-08',
    step: 'STAGE 08',
    name: 'Vertical Emery Roll Whitening',
    desc: 'Multi-pass gentle abrasive bran removal, cooling draft',
    icon: Sparkles,
    tag: 'WHITENING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-09',
    step: 'STAGE 09',
    name: 'Silky Water-Mist Polishing',
    desc: 'High-pressure atomized mist, crystal gloss & finish',
    icon: Droplets,
    tag: 'POLISHING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-10',
    step: 'STAGE 10',
    name: 'Cylinder Length & Brokens Grading',
    desc: 'Indented trieur cylinders, head rice & brokens classification',
    icon: SlidersHorizontal,
    tag: 'GRADING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-11',
    step: 'STAGE 11',
    name: 'Bichromatic AI Optical Sorting',
    desc: 'High-speed CCD cameras, pneumatic micro-ejection',
    icon: Scan,
    tag: 'COLOR SORT',
    status: 'ACTIVE'
  },
  {
    id: 'stage-12',
    step: 'STAGE 12',
    name: 'By-Product & Bran Oil Extraction',
    desc: 'Collection of commercial de-oiled bran, husk & micro brokens',
    icon: Boxes,
    tag: 'BY-PRODUCTS',
    status: 'ACTIVE'
  },
  {
    id: 'stage-13',
    step: 'STAGE 13',
    name: 'Automated Electronic Bagging',
    desc: 'Precision load-cell scales, 25kg / 50kg bag sewing & coding',
    icon: PackageCheck,
    tag: 'PACKAGING',
    status: 'ACTIVE'
  },
  {
    id: 'stage-14',
    step: 'STAGE 14',
    name: 'Finished Goods Dispatch & Gate-Pass',
    desc: 'Lot barcode tracking, digital delivery challan & GST E-Way',
    icon: Truck,
    tag: 'DISPATCH',
    status: 'ACTIVE'
  }
];

const ALL_STAGES = [...MILL_STAGES_LEFT, ...MILL_STAGES_RIGHT];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#040814] text-slate-100 overflow-hidden select-none">
      
      {/* 1. Ambient Background Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Soft radial glow in center and corners */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-amber-500/10 rounded-full blur-[140px]" />
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
        {/* Industrial grid lines overlay */}
        <div 
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(#f59e0b 1px, transparent 1px), linear-gradient(90deg, #f59e0b 1px, transparent 1px)`,
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      {/* 2. Top Header Bar (Desktop & Tablet) */}
      <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#040814]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-bold text-slate-950 text-sm shadow-md shadow-amber-500/20">
            TM
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide text-white flex items-center gap-2">
              SRI THIRUMALA AGRO INDUSTRIES
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-400 bg-amber-500/10 rounded-full border border-amber-500/20">
                ENTERPRISE ERP
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Integrated Rice Mill Automation & Cloud Milling Infrastructure</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300 font-medium">Mill Line Operations:</span>
            <span className="text-emerald-400 font-bold">14 Stages Active</span>
          </div>
          <button
            onClick={onGetStarted}
            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Launch System
          </button>
        </div>
      </header>

      {/* 3. Ticker: Continuous Line of Rice Mill Stages (Top & Bottom for all devices) */}
      <div className="absolute top-14 left-0 right-0 z-20 overflow-hidden py-1.5 bg-black/40 border-y border-white/5 backdrop-blur-sm pointer-events-none">
        <div className="flex whitespace-nowrap animate-[marquee_40s_linear_infinite] gap-8 text-[11px] font-medium text-slate-400 tracking-wider">
          {ALL_STAGES.concat(ALL_STAGES).map((stg, i) => (
            <span key={i} className="inline-flex items-center gap-2">
              <span className="text-amber-400 font-bold">{stg.step}:</span>
              <span className="text-slate-200">{stg.name}</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-400 text-[10px]">{stg.desc}</span>
              <span className="text-amber-500/60 font-bold text-xs ml-3">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. MAIN LAYOUT: Flanked by Line-by-Line Stages on Desktop, Center Stage Card Always in Middle */}
      <main className="relative z-20 w-full max-w-[1480px] min-h-screen flex items-center justify-between px-4 sm:px-6 lg:px-8 pt-20 pb-10">

        {/* LEFT FLANK: Rice Mill Processing Stages 01 to 07 (Desktop & Large Screens) */}
        <section aria-label="Rice Mill Stages 1 to 7" className="hidden xl:flex flex-col gap-2.5 w-[340px] shrink-0">
          <div className="flex items-center justify-between pb-1.5 border-b border-amber-500/20 mb-1">
            <span className="text-[11px] font-bold tracking-widest text-amber-400 uppercase flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Inward & Preparation Stages (01-07)
            </span>
            <span className="text-[10px] font-mono text-slate-400">FLOW A</span>
          </div>

          {MILL_STAGES_LEFT.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.id}
                className="group relative flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-amber-500/40 backdrop-blur-md transition-all duration-300 shadow-lg shadow-black/40 hover:-translate-x-1"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-[10px] font-mono font-bold tracking-wider text-amber-400/90">
                      {stage.step}
                    </span>
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-400" />
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                    {stage.name}
                  </h3>
                  <p className="text-[10.5px] text-slate-400 line-clamp-1 leading-tight mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* CENTER STAGE: The Exact Reference Mobile Landing Page Card */}
        {/* Strictly Centered on Desktop, Tablet & Mobile */}
        <section aria-label="Landing Page Portal" className="flex-1 flex flex-col items-center justify-center py-4">
          <div className="relative group w-full max-w-[390px] sm:max-w-[420px] h-[84vh] max-h-[820px] aspect-[449/1024] rounded-[36px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.9),0_0_35px_rgba(245,158,11,0.22)] border-2 border-amber-500/40 ring-1 ring-white/10 bg-black flex flex-col justify-between items-center transition-all duration-300 hover:shadow-[0_0_90px_rgba(0,0,0,0.95),0_0_45px_rgba(245,158,11,0.35)]">
            
            {/* The Exact Reference Screenshot as the Canvas */}
            <img
              src="/landing-page.jpg?v=2"
              alt="Rice Mill Management Platform - Welcome Screen"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />

            {/* Subtle Top Phone Speaker / Camera Notch decoration */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 z-20 pointer-events-none flex items-center justify-center">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Interactive "Get Started" Click Target over the exact button coordinates */}
            {/* Coordinates on 449x1024: left: 13.5%, top: 64.2%, width: 73%, height: 6.2% */}
            <button
              onClick={onGetStarted}
              aria-label="Get Started - Rice Mill Management System"
              className="absolute z-30 cursor-pointer rounded-full transition-all duration-200 hover:ring-4 hover:ring-amber-400/60 hover:bg-white/10 active:scale-95 group/btn"
              style={{
                left: '13.5%',
                top: '64.2%',
                width: '73%',
                height: '6.2%'
              }}
              title="Click to Get Started"
            >
              <span className="sr-only">Get Started</span>
              {/* Subtle hover pulse indicator */}
              <div className="absolute inset-0 rounded-full opacity-0 group-hover/btn:opacity-100 bg-amber-400/10 transition-opacity pointer-events-none" />
            </button>

            {/* Global tap listener on lower area for effortless mobile touch */}
            <div
              onClick={onGetStarted}
              className="absolute bottom-0 left-0 right-0 h-[38%] z-10 cursor-pointer"
              title="Tap to Get Started"
            />

            {/* Bottom Home Indicator Bar */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-white/40 z-20 pointer-events-none" />
          </div>

          {/* Device helper caption below center card */}
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Click <strong className="text-amber-400">"Get Started"</strong> on the card to launch Mill Management</span>
          </div>
        </section>

        {/* RIGHT FLANK: Rice Mill Processing Stages 08 to 14 (Desktop & Large Screens) */}
        <section aria-label="Rice Mill Stages 8 to 14" className="hidden xl:flex flex-col gap-2.5 w-[340px] shrink-0">
          <div className="flex items-center justify-between pb-1.5 border-b border-amber-500/20 mb-1">
            <span className="text-[11px] font-bold tracking-widest text-amber-400 uppercase flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Milling, Grading & Packaging (08-14)
            </span>
            <span className="text-[10px] font-mono text-slate-400">FLOW B</span>
          </div>

          {MILL_STAGES_RIGHT.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.id}
                className="group relative flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-amber-500/40 backdrop-blur-md transition-all duration-300 shadow-lg shadow-black/40 hover:translate-x-1"
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-[10px] font-mono font-bold tracking-wider text-cyan-400/90">
                      {stage.step}
                    </span>
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-400" />
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                    {stage.name}
                  </h3>
                  <p className="text-[10.5px] text-slate-400 line-clamp-1 leading-tight mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

      </main>

      {/* 5. Bottom Status Footer: Line-by-Line Stages Summary */}
      <footer className="absolute bottom-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-2 border-t border-white/5 bg-[#040814]/85 backdrop-blur-md text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Full Milling Sequence: <span className="text-slate-200 font-semibold">14 Stages Synchronized</span></span>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <span>Weighbridge</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Cleaning</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Parboiling</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Hulling</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Polishing</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Color Sorter</span>
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span>Bagging & Dispatch</span>
        </div>
        <div className="text-slate-500 font-mono text-[10px]">
          © 2024 Sri Thirumala Agro Industries
        </div>
      </footer>

      {/* Keyframe animation for marquee ticker */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default WelcomeScreen;
