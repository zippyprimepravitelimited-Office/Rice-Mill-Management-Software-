import React from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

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
      
      {/* Clean, dark ambient backdrop - zero clutter */}
      <div className="absolute inset-0 z-0 bg-radial from-[#08122c]/40 via-[#02050e] to-[#02050e] pointer-events-none" />

      {/* Main Home Page Phone Frame: Perfectly Centered on Desktop, Tablet & Mobile */}
      <div 
        className="relative z-10 w-full max-w-[430px] aspect-[1080/2460] max-h-[94vh] rounded-[36px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.95),0_0_40px_rgba(245,158,11,0.22)] border-2 border-amber-500/35 ring-1 ring-white/10 bg-black flex flex-col justify-between"
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 40px rgba(245, 158, 11, 0.2)'
        }}
      >
        
        {/* 1. Underlying Pristine Full HD (1080 x 2460) Reference Photograph */}
        <img
          src="/landing-page-hd.jpg?v=4"
          alt="Rice Mill Management Platform"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            imageRendering: 'high-quality',
            filter: 'contrast(1.04) brightness(1.01)'
          }}
        />

        {/* 2. Top Status Bar Mask: Replaces phone status bar with crisp modern device header */}
        <div 
          className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 pt-2 pb-1 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none"
          style={{ height: '4.8%' }}
        >
          <span className="text-[11px] font-bold text-white tracking-wider font-mono">
            9:41
          </span>
          <div className="flex items-center gap-1.5 text-white">
            {/* Cellular signal */}
            <div className="flex items-end gap-0.5 h-2.5">
              <span className="w-0.5 h-1 bg-white rounded-full" />
              <span className="w-0.5 h-1.5 bg-white rounded-full" />
              <span className="w-0.5 h-2 bg-white rounded-full" />
              <span className="w-0.5 h-2.5 bg-white rounded-full" />
            </div>
            {/* 5G label */}
            <span className="text-[9px] font-bold tracking-tight">5G</span>
            {/* Battery icon */}
            <div className="w-4 h-2.5 rounded-sm border border-white p-0.5 flex items-center">
              <div className="h-full w-full bg-emerald-400 rounded-2xs" />
            </div>
          </div>
        </div>

        {/* 3. Top App Brand Badge: Replaces Aspiron.ai with crisp vector Rice Mill badge */}
        <div 
          className="absolute left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-none"
          style={{ top: '4.8%', height: '8.5%', width: '22%' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-amber-500 p-[1.5px] shadow-xl shadow-purple-900/50 flex items-center justify-center">
            <div className="w-full h-full bg-[#0d1430] rounded-[14px] flex flex-col items-center justify-center p-1">
              <div className="flex items-center gap-0.5">
                <span className="text-white font-black text-sm tracking-tight leading-none">
                  TM
                </span>
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              </div>
              <span className="text-[6.5px] font-bold text-amber-300 tracking-widest uppercase mt-0.5">
                AGRO ERP
              </span>
            </div>
          </div>
        </div>

        {/* 4. Headline Typography: Crisp vector heading replacing the blurry Adhikrit text */}
        <div 
          className="absolute left-0 right-0 z-20 flex flex-col items-center justify-center text-center px-4"
          style={{ top: '34.2%', height: '9.2%' }}
        >
          {/* Subtle translucent dark backdrop pill to ensure 100% crisp readability */}
          <div className="w-[90%] py-2 px-3 rounded-2xl bg-black/60 backdrop-blur-[4px] border border-white/10 shadow-lg flex flex-col items-center">
            <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight drop-shadow-md flex items-center gap-1.5 justify-center flex-wrap">
              <span>Welcome to</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 font-black">
                Rice Mill ERP
              </span>
            </h1>
            <p className="text-[11px] sm:text-xs font-semibold text-amber-200/90 tracking-wide mt-0.5 drop-shadow">
              The Next-Gen Commercial Milling Platform
            </p>
          </div>
        </div>

        {/* 5. The Students Scene (Center: 43% to 63%) is 100% pristine and completely untouched */}

        {/* 6. High-Definition "Get Started" Button (Replacing the rasterized button) */}
        <div 
          className="absolute left-0 right-0 z-30 flex flex-col items-center justify-center px-6"
          style={{ top: '63.8%', height: '7%' }}
        >
          <button
            onClick={onGetStarted}
            aria-label="Get Started with Rice Mill Management System"
            className="w-[84%] max-w-[340px] h-full rounded-full bg-gradient-to-r from-[#e5a00d] via-[#f59e0b] to-[#d97706] hover:from-[#f59e0b] hover:to-[#e5a00d] active:scale-95 text-slate-950 font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_25px_rgba(245,158,11,0.55)] hover:shadow-[0_8px_32px_rgba(245,158,11,0.75)] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 border border-amber-300/60"
            title="Click to Launch Rice Mill ERP"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 text-slate-950 stroke-[2.5]" />
          </button>
        </div>

        {/* 7. Enterprise Registration Sub-option (Under Get Started) */}
        {onOpenOnboarding && (
          <div 
            className="absolute left-0 right-0 z-20 flex justify-center items-center text-center px-4"
            style={{ top: '71.5%' }}
          >
            <button
              onClick={onOpenOnboarding}
              className="text-[11px] font-semibold text-amber-300/95 hover:text-white transition-colors cursor-pointer underline underline-offset-2 decoration-amber-400/60 hover:decoration-white bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs border border-white/5"
            >
              Enterprise Mill Registration & Onboarding
            </button>
          </div>
        )}

        {/* 8. Bottom Copyright Notice: Crisp vector text */}
        <div 
          className="absolute bottom-3 left-0 right-0 z-20 flex flex-col items-center justify-center text-center pointer-events-none px-4"
        >
          <p className="text-[10px] text-slate-300/80 font-medium tracking-wider drop-shadow-sm">
            © 2024 Sri Thirumala Agro Industries. All rights reserved.
          </p>
          {/* Subtle home indicator bar */}
          <div className="w-28 h-1 rounded-full bg-white/30 mt-2" />
        </div>

      </div>
    </div>
  );
};

export default WelcomeScreen;
