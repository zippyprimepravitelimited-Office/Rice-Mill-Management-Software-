import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onGetStarted,
  onOpenOnboarding 
}) => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#02050e] overflow-hidden select-none px-2 sm:px-4 py-3 sm:py-6">
      
      {/* Clean, minimalist dark backdrop */}
      <div className="absolute inset-0 z-0 bg-radial from-[#08122c]/40 via-[#02050e] to-[#02050e] pointer-events-none" />

      {/* Main Home Page Frame: Centered on Desktop, Tablet & Mobile */}
      <div 
        className="relative z-10 w-full max-w-[430px] aspect-[1080/2460] max-h-[94vh] rounded-[36px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.95),0_0_40px_rgba(37,99,235,0.25)] border-2 border-blue-500/30 ring-1 ring-white/10 bg-black flex flex-col justify-between"
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 40px rgba(37, 99, 235, 0.2)'
        }}
      >
        
        {/* 1. Underlying Cleaned Full HD (1080 x 2460) Reference Photograph (Time, Charging icon & Yellow button removed) */}
        <img
          src="/landing-page-clean.jpg?v=5"
          alt="Rice Mill Management Platform"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            imageRendering: 'high-quality',
            filter: 'contrast(1.03) brightness(1.01)'
          }}
        />

        {/* 2. Top App Brand Badge (Time and charging options completely removed) */}
        <div 
          className="absolute left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-none"
          style={{ top: '3.5%', height: '8.5%', width: '22%' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-600 to-amber-500 p-[1.5px] shadow-xl shadow-blue-900/50 flex items-center justify-center">
            <div className="w-full h-full bg-[#0d1430] rounded-[14px] flex flex-col items-center justify-center p-1">
              <div className="flex items-center gap-0.5">
                <span className="text-white font-black text-sm tracking-tight leading-none">
                  STA
                </span>
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              </div>
              <span className="text-[6.5px] font-bold text-amber-300 tracking-widest uppercase mt-0.5">
                RICE MILL
              </span>
            </div>
          </div>
        </div>

        {/* 3. Headline Typography: Crisp vector heading */}
        <div 
          className="absolute left-0 right-0 z-20 flex flex-col items-center justify-center text-center px-4"
          style={{ top: '34.2%', height: '9.2%' }}
        >
          <div className="w-[90%] py-2.5 px-3 rounded-2xl bg-black/60 backdrop-blur-[4px] border border-white/10 shadow-lg flex flex-col items-center">
            <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight drop-shadow-md flex items-center gap-1.5 justify-center flex-wrap">
              <span>Welcome to</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 font-black">
                Rice Mill ERP
              </span>
            </h1>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-200 tracking-wide mt-0.5 drop-shadow">
              The Next-Gen Commercial Milling Platform
            </p>
          </div>
        </div>

        {/* 4. The Students Scene (Center) is 100% pristine and untouched */}

        {/* 5. Big "Get Started - Rice Mill Management System" Button (Replacing the previous yellow button) */}
        <div 
          className="absolute left-0 right-0 z-30 flex flex-col items-center justify-center px-4"
          style={{ top: '63.2%', height: '8.2%' }}
        >
          <button
            onClick={onGetStarted}
            aria-label="Get Started with Rice Mill Management System"
            className="w-[88%] max-w-[360px] h-full rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-extrabold shadow-[0_8px_32px_rgba(37,99,235,0.65)] hover:shadow-[0_12px_40px_rgba(37,99,235,0.85)] border border-blue-400/50 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center py-2 px-4 group"
            title="Click to Launch Rice Mill Management System"
          >
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-black tracking-wider uppercase">
                GET STARTED
              </span>
              <ArrowRight className="w-5 h-5 text-white stroke-[2.5] group-hover:translate-x-1 transition-transform" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-medium text-blue-100 tracking-wide opacity-90">
              Rice Mill Management System
            </span>
          </button>
        </div>

        {/* 6. Enterprise Mill Registration Sub-Option */}
        {onOpenOnboarding && (
          <div 
            className="absolute left-0 right-0 z-20 flex justify-center items-center text-center px-4"
            style={{ top: '72.8%' }}
          >
            <button
              onClick={onOpenOnboarding}
              className="text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer underline underline-offset-2 decoration-slate-400/60 hover:decoration-white bg-black/45 px-3 py-1 rounded-full backdrop-blur-xs border border-white/5"
            >
              Enterprise Mill Registration & Onboarding
            </button>
          </div>
        )}

        {/* 7. Bottom Copyright Notice */}
        <div 
          className="absolute bottom-3 left-0 right-0 z-20 flex flex-col items-center justify-center text-center pointer-events-none px-4"
        >
          <p className="text-[10px] text-slate-300/80 font-medium tracking-wider drop-shadow-sm">
            © 2024 Sri Thirumala Agro Industries. All rights reserved.
          </p>
          <div className="w-28 h-1 rounded-full bg-white/20 mt-2" />
        </div>

      </div>
    </div>
  );
};

export default WelcomeScreen;
