import React, { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { Header } from './components/Header';
import { ModuleLauncher } from './components/ModuleLauncher';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { ModulePlaceholderModal } from './components/ModulePlaceholderModal';
import { FarmersSuppliersModule } from './components/modules/FarmersSuppliersModule';
import { CustomersModule } from './components/modules/CustomersModule';
import { WeighbridgeModule } from './components/modules/WeighbridgeModule';
import { PaddyPurchaseModule } from './components/modules/PaddyPurchaseModule';
import { api, getAuthToken, removeAuthToken } from './services/api';
import { User, Company, ModuleItem } from './types';
import { Loader2 } from 'lucide-react';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<'welcome' | 'login' | 'authenticated'>('welcome');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [activeView, setActiveView] = useState<string>('launcher');
  const [selectedModule, setSelectedModule] = useState<ModuleItem | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Restore session if token exists
  useEffect(() => {
    const initSession = async () => {
      const token = getAuthToken();
      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        const data = await api.getCurrentUser();
        setCurrentUser(data.user);
        setCurrentCompany(data.company);
        const modRes = await api.getModules();
        setModules(modRes.modules);
        setCurrentScreen('authenticated');
      } catch (err) {
        console.warn('Session expired or invalid, returning to welcome screen.');
        removeAuthToken();
        setCurrentScreen('welcome');
      } finally {
        setInitializing(false);
      }
    };

    initSession();
  }, []);

  // Listen to browser Back button & device gesture
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (selectedModule) {
        setSelectedModule(null);
        return;
      }
      if (isOnboardingOpen) {
        setIsOnboardingOpen(false);
        return;
      }
      if (event.state) {
        if (event.state.screen) setCurrentScreen(event.state.screen);
        if (event.state.view) setActiveView(event.state.view);
      } else {
        if (activeView !== 'launcher') {
          setActiveView('launcher');
        } else if (currentScreen === 'login') {
          setCurrentScreen('welcome');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedModule, isOnboardingOpen, currentScreen, activeView]);

  const handleLoginSuccess = async (authData: any) => {
    setCurrentUser(authData.user);
    setCurrentCompany(authData.company);
    try {
      const modRes = await api.getModules();
      setModules(modRes.modules);
    } catch (e) {
      console.error(e);
    }
    setCurrentScreen('authenticated');
    setActiveView('launcher');
    setIsOnboardingOpen(false);
    window.history.pushState({ screen: 'authenticated', view: 'launcher' }, '');
  };

  const handleSelectModule = (mod: ModuleItem) => {
    if (mod.id === 'dashboard') {
      setActiveView('dashboard');
      window.history.pushState({ screen: 'authenticated', view: 'dashboard' }, '');
    } else if (mod.id === 'farmers-suppliers') {
      setActiveView('farmers-suppliers');
      window.history.pushState({ screen: 'authenticated', view: 'farmers-suppliers' }, '');
    } else if (mod.id === 'customers') {
      setActiveView('customers');
      window.history.pushState({ screen: 'authenticated', view: 'customers' }, '');
    } else if (mod.id === 'weighbridge') {
      setActiveView('weighbridge');
      window.history.pushState({ screen: 'authenticated', view: 'weighbridge' }, '');
    } else if (mod.id === 'paddy-purchase') {
      setActiveView('paddy-purchase');
      window.history.pushState({ screen: 'authenticated', view: 'paddy-purchase' }, '');
    } else {
      setSelectedModule(mod);
      window.history.pushState({ screen: 'authenticated', view: activeView, modal: mod.id }, '');
    }
  };

  const handleToggleView = (view: string) => {
    setActiveView(view);
    window.history.pushState({ screen: 'authenticated', view }, '');
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      // Ignore network errors on logout
    }
    removeAuthToken();
    setCurrentUser(null);
    setCurrentCompany(null);
    setCurrentScreen('login');
    window.history.pushState({ screen: 'login' }, '');
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#050b1a] flex flex-col items-center justify-center text-slate-300">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-3" />
        <span className="text-sm font-semibold tracking-wider uppercase text-blue-300">
          Loading Rice Mill ERP...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050b1a] text-slate-100 flex flex-col relative selection:bg-blue-600 selection:text-white">
      {/* 1. Welcome Screen (Matches Reference Page 1) */}
      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onGetStarted={() => {
            setCurrentScreen('login');
            window.history.pushState({ screen: 'login' }, '');
          }}
          onOpenOnboarding={() => {
            setIsOnboardingOpen(true);
            window.history.pushState({ modal: 'onboarding' }, '');
          }}
        />
      )}

      {/* 2. Login Screen (Matches Reference Page 2) */}
      {currentScreen === 'login' && (
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onBackToWelcome={() => {
            setCurrentScreen('welcome');
            window.history.pushState({ screen: 'welcome' }, '');
          }}
          onOpenOnboarding={() => {
            setIsOnboardingOpen(true);
            window.history.pushState({ modal: 'onboarding' }, '');
          }}
        />
      )}

      {/* 3. Authenticated Application Shell (Matches Reference Page 3) */}
      {currentScreen === 'authenticated' && currentUser && currentCompany && (
        <>
          <Header
            user={currentUser}
            company={currentCompany}
            activeView={activeView}
            onToggleView={handleToggleView}
            onLogout={handleLogout}
          />

          <main className="flex-1 w-full relative z-10 pb-16">
            {activeView === 'launcher' && (
              <ModuleLauncher
                modules={modules}
                onSelectModule={handleSelectModule}
                onOpenDashboard={() => handleToggleView('dashboard')}
              />
            )}
            {activeView === 'dashboard' && (
              <ExecutiveDashboard
                onBackToGrid={() => handleToggleView('launcher')}
                onLaunchModule={(name) => {
                  const found = modules.find(
                    (m) =>
                      m.title.toLowerCase().includes(name.toLowerCase()) ||
                      m.id.toLowerCase().includes(name.toLowerCase())
                  );
                  if (found) {
                    handleSelectModule(found);
                  } else {
                    handleToggleView('launcher');
                  }
                }}
              />
            )}
            {activeView === 'farmers-suppliers' && (
              <FarmersSuppliersModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'customers' && (
              <CustomersModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'weighbridge' && (
              <WeighbridgeModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'paddy-purchase' && (
              <PaddyPurchaseModule onBack={() => handleToggleView('launcher')} />
            )}
          </main>
        </>
      )}

      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onOnboardingSuccess={handleLoginSuccess}
      />

      {/* Planned Module Modal (No fake functionality!) */}
      <ModulePlaceholderModal
        module={selectedModule}
        onClose={() => setSelectedModule(null)}
      />
    </div>
  );
}

export default App;
