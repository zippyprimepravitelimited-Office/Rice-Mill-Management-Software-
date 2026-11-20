import React from 'react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-black overflow-hidden select-none">
      
      {/* Clean solid dark background - all clutter, stages, and extra text completely removed */}
      <div className="absolute inset-0 z-0 bg-black pointer-events-none" />

      {/* Main Home Page Container: Only the exact Home Page, Centered with Maximum Clarity */}
      <div className="relative z-10 w-full max-w-[440px] h-screen max-h-[960px] flex items-center justify-center overflow-hidden bg-black shadow-[0_0_80px_rgba(0,0,0,0.95)] sm:rounded-[32px] sm:border sm:border-white/10 sm:ring-1 sm:ring-amber-500/20">
        
        {/* Exact Reference Home Page Screenshot with 100% Clarity */}
        <img
          src="/landing-page.jpg?v=2"
          alt="Home Page - Rice Mill Management System"
          className="w-full h-full object-contain select-none pointer-events-none"
          style={{ imageRendering: 'auto' }}
        />

        {/* Interactive "Get Started" Button Target */}
        {/* Exact coordinates on 449x1024: left: 13.5%, top: 64.2%, width: 73%, height: 6.2% */}
        <button
          onClick={onGetStarted}
          aria-label="Get Started"
          className="absolute z-20 cursor-pointer rounded-full transition-all duration-200 hover:ring-4 hover:ring-amber-400/60 hover:bg-white/10 active:scale-95 group"
          style={{
            left: '13.5%',
            top: '64.2%',
            width: '73%',
            height: '6.2%'
          }}
          title="Click to Get Started"
        >
          <span className="sr-only">Get Started</span>
          {/* Subtle pulse / aura highlight on hover */}
          <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 bg-amber-400/15 transition-opacity pointer-events-none" />
        </button>

        {/* Additional fallback tap listener on button zone for effortless mobile touch */}
        <div
          onClick={onGetStarted}
          className="absolute z-10 cursor-pointer"
          style={{
            left: '10%',
            top: '63%',
            width: '80%',
            height: '9%'
          }}
          title="Get Started"
        />
      </div>
    </div>
  );
};

export default WelcomeScreen;
