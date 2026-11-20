import React from 'react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onOpenOnboarding?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#050811] overflow-hidden select-none">
      {/* Ambient background blur for large screens */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center filter blur-2xl opacity-40 scale-110"
        style={{ backgroundImage: `url('/landing-page.jpg?v=2')` }}
      />
      <div className="absolute inset-0 z-0 bg-black/60 pointer-events-none" />

      {/* Main Container: Exact 100% Match to the Reference Landing Page */}
      <div className="relative z-10 w-full max-w-[460px] h-screen max-h-[1024px] flex flex-col justify-between items-center shadow-2xl overflow-hidden bg-black">
        {/* The Exact Reference Screenshot Image as the Full Canvas */}
        <img
          src="/landing-page.jpg?v=2"
          alt="Welcome to Adhikrit"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Interactive "Get Started" Click Target over the exact button coordinates */}
        {/* Bounds: left: 14.25%, top: 64.84%, width: 71.49%, height: 5.27% */}
        <button
          onClick={onGetStarted}
          aria-label="Get Started"
          className="absolute z-20 cursor-pointer rounded-full transition-all duration-200 hover:ring-4 hover:ring-amber-400/50 hover:bg-white/10 active:scale-95"
          style={{
            left: '13.5%',
            top: '64.2%',
            width: '73%',
            height: '6.2%'
          }}
          title="Click to Get Started"
        >
          {/* Subtle accessible indicator on focus */}
          <span className="sr-only">Get Started</span>
        </button>

        {/* Global tap listener on lower area for effortless mobile touch */}
        <div
          onClick={onGetStarted}
          className="absolute bottom-0 left-0 right-0 h-[40%] z-10 cursor-pointer"
          style={{ pointerEvents: 'auto' }}
        />
      </div>
    </div>
  );
};

export default WelcomeScreen;
