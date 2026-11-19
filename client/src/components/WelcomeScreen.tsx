import React from 'react';
import { Sparkles, Wifi, Battery } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted, onOpenOnboarding }) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-hidden select-none bg-black">
      {/* Background Image: Matching the Reference Photo of students collaborating */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transform scale-100 transition-transform duration-700"
        style={{
          backgroundImage: `url('/splash-bg.jpg'), url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80')`
        }}
      />

      {/* Atmospheric Vignette & Contrast Overlay matching Reference Page 1 */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/45 via-black/35 to-black/85 pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />

      {/* 1. Top Bar: Mobile Status Bar Simulation */}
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

      {/* 2. Top Center Brand Logo Badge (Matches Purple Aspiron.ai Squircle from Page 1) */}
      <div className="relative z-10 pt-4 sm:pt-6 flex flex-col items-center">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#3730a3] p-1.5 shadow-2xl shadow-purple-950/80 border border-purple-400/40 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
          <div className="flex flex-col items-center justify-center text-center">
            {/* Stylized Logo 'A' with 4-point sparkle */}
            <div className="relative flex items-center justify-center">
              <span className="text-white font-black text-3xl sm:text-4xl tracking-tighter leading-none italic font-serif">
                A
              </span>
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#fbbf24] absolute -top-1 -right-1 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-pulse" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-white tracking-tight -mt-0.5">
              Aspiron.ai
            </span>
            <span className="text-[6px] sm:text-[7px] text-purple-200 tracking-[0.25em] uppercase font-bold -mt-0.5">
              TECHNOLOGIES
            </span>
          </div>
        </div>
      </div>

      {/* 3. Center Section: Headline, Subtitle & Prominent "Get Started" Option */}
      <div className="relative z-10 w-full max-w-lg px-6 my-auto text-center flex flex-col items-center">
        {/* Welcome Headline (Exact match: "Welcome to Adhikrit") */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          Welcome to{' '}
          <span className="text-[#eab308] drop-shadow-[0_2px_12px_rgba(234,179,8,0.6)]">
            Adhikrit
          </span>
        </h1>

        {/* Subtitle (Exact match: "The Next-Gen Campus Platform") */}
        <p className="mt-3 text-base sm:text-lg md:text-xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          The <span className="text-[#eab308] font-bold">Next-Gen</span> Campus Platform
        </p>

        {/* Big Prominent "Get Started" Button ("get started option anni peddaga vundali") */}
        <div className="mt-8 sm:mt-10 w-full max-w-sm sm:max-w-md">
          <button
            onClick={onGetStarted}
            className="w-full py-4 sm:py-5 px-8 sm:px-12 rounded-[28px] sm:rounded-full bg-gradient-to-r from-[#eab308] via-[#f59e0b] to-[#d97706] hover:from-[#facc15] hover:to-[#ea580c] text-white font-extrabold text-lg sm:text-xl md:text-2xl tracking-wide shadow-[0_8px_32px_rgba(234,179,8,0.55)] hover:shadow-[0_12px_44px_rgba(234,179,8,0.75)] transform hover:-translate-y-0.5 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer border border-amber-300/40"
          >
            Get Started
          </button>

          {/* Quick Onboarding / Enterprise Link if available */}
          {onOpenOnboarding && (
            <button
              onClick={onOpenOnboarding}
              className="mt-3 text-[11px] sm:text-xs text-slate-300 hover:text-white font-medium underline underline-offset-4 tracking-wide transition-colors drop-shadow"
            >
              Enterprise Mill Registration & Onboarding
            </button>
          )}
        </div>
      </div>

      {/* 4. Bottom Footer: Copyright & Navigation Bar Indicator */}
      <div className="relative z-10 w-full text-center pb-3">
        <p className="text-xs sm:text-sm text-slate-300/80 font-medium tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          © 2024 Adhikrit. All rights reserved.
        </p>
        {/* Mobile Home Bar Pill Indicator */}
        <div className="w-32 sm:w-36 h-1 bg-white/50 rounded-full mx-auto mt-2" />
      </div>
    </div>
  );
};

export default WelcomeScreen;
