import React from 'react';
import { Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-hidden select-none bg-black">
      {/* 1. Background Image: Cleaned authentic photo of the same students/team with all original text erased */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transform scale-100 transition-transform duration-700"
        style={{
          backgroundImage: `url('/splash-bg.jpg')`
        }}
      />

      {/* Atmospheric Contrast Overlay: Subtle top, rich contrast behind center text & button */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/40 via-black/25 to-black/85 pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.65)_100%)] pointer-events-none" />

      {/* 2. Top Bar: Mobile Status Bar Simulation (Matches Reference Layout) */}
      <div className="relative z-10 w-full max-w-md px-6 pt-3 flex items-center justify-between text-white/90 text-xs font-semibold">
        <span className="font-sans text-sm tracking-tight font-bold drop-shadow">5:38</span>
        <div className="flex items-center gap-2 drop-shadow">
          <div className="flex items-center gap-0.5 text-[10px] font-bold">
            <span className="border border-white/70 px-0.5 py-[0.5px] rounded text-[8px] leading-none">Vo</span>
            <span className="border border-white/70 px-0.5 py-[0.5px] rounded text-[8px] leading-none">LTE</span>
          </div>
          <span className="text-[11px] font-bold tracking-tight">5G</span>
          <div className="flex items-center gap-1 border border-white/80 rounded px-1 py-0.2 text-[9px] font-bold">
            <span>20</span>
          </div>
        </div>
      </div>

      {/* 3. Top Center Brand Logo Badge (Matches Reference Purple Squircle Style) */}
      <div className="relative z-10 pt-4 sm:pt-6 flex flex-col items-center">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#3730a3] p-1.5 shadow-2xl shadow-purple-950/80 border border-purple-400/40 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
          <div className="flex flex-col items-center justify-center text-center">
            {/* Stylized RM Monogram with 4-point sparkle */}
            <div className="relative flex items-center justify-center">
              <span className="text-white font-black text-2xl sm:text-3xl tracking-tighter leading-none italic font-serif">
                RM
              </span>
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#fbbf24] absolute -top-1 -right-2 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-pulse" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-white tracking-tight mt-0.5">
              Rice Mill ERP
            </span>
            <span className="text-[6px] sm:text-[7px] text-purple-200 tracking-[0.25em] uppercase font-bold -mt-0.5">
              ENTERPRISE
            </span>
          </div>
        </div>
      </div>

      {/* 4. Center Section: User's Requested Big Bold Headline & Subtitle */}
      <div className="relative z-10 w-full max-w-xl px-6 my-auto text-center flex flex-col items-center">
        {/* Welcome Headline: Rice Mill Management System (BIG & BOLD) */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
          Welcome to{' '}
          <span className="text-[#eab308] drop-shadow-[0_2px_14px_rgba(234,179,8,0.7)] block sm:inline mt-1 sm:mt-0">
            Rice Mill Management System
          </span>
        </h1>

        {/* Subtitle: The Next-Gen Enterprise Platform for Your Software */}
        <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] max-w-lg">
          The <span className="text-[#eab308] font-bold">Next-Gen</span> Enterprise Platform for Your Software
        </p>

        {/* 5. Big Prominent "Get Started" Button ("peddhaga ravali ok na") */}
        <div className="mt-8 sm:mt-10 w-full max-w-sm sm:max-w-md">
          <button
            onClick={onGetStarted}
            className="w-full py-4 sm:py-5 px-8 sm:px-14 rounded-[28px] sm:rounded-full bg-gradient-to-r from-[#eab308] via-[#f59e0b] to-[#d97706] hover:from-[#facc15] hover:to-[#ea580c] text-white font-extrabold text-xl sm:text-2xl md:text-3xl tracking-wide shadow-[0_10px_35px_rgba(234,179,8,0.6)] hover:shadow-[0_14px_45px_rgba(234,179,8,0.8)] transform hover:-translate-y-0.5 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer border border-amber-300/40"
          >
            Get Started
          </button>
        </div>
      </div>

      {/* 6. Bottom Footer: Copyright & Navigation Bar Indicator */}
      <div className="relative z-10 w-full text-center pb-3">
        <p className="text-xs sm:text-sm text-slate-300/80 font-medium tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          © 2026 Rice Mill Management Software. All rights reserved.
        </p>
        {/* Mobile Home Bar Pill Indicator */}
        <div className="w-32 sm:w-36 h-1 bg-white/50 rounded-full mx-auto mt-2" />
      </div>
    </div>
  );
};

export default WelcomeScreen;
