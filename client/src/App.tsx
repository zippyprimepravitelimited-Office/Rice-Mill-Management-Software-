import React, { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { PostLoginMillSetup } from './components/PostLoginMillSetup';
import { OnboardingModal } from './components/OnboardingModal';
import { Header } from './components/Header';
import { ModuleLauncher } from './components/ModuleLauncher';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { ModulePlaceholderModal } from './components/ModulePlaceholderModal';
import { FarmersSuppliersModule } from './components/modules/FarmersSuppliersModule';
import { CustomersModule } from './components/modules/CustomersModule';
import { WeighbridgeModule } from './components/modules/WeighbridgeModule';
import { PaddyPurchaseModule } from './components/modules/PaddyPurchaseModule';
import { QualityLabModule } from './components/modules/QualityLabModule';
import { ParboilingDryingModule } from './components/modules/ParboilingDryingModule';
import { MillingWhiteningModule } from './components/modules/MillingWhiteningModule';
import { ColorSortingModule } from './components/modules/ColorSortingModule';
import { FinishedGoodsGodownsModule } from './components/modules/FinishedGoodsGodownsModule';
import { ByProductRecoveryModule } from './components/modules/ByProductRecoveryModule';
import { CustomMillingModule } from './components/modules/CustomMillingModule';
import { SalesDispatchModule } from './components/modules/SalesDispatchModule';
import { BardanaModule } from './components/modules/BardanaModule';
import { FinanceLedgerModule } from './components/modules/FinanceLedgerModule';
import { MachineryMaintenanceModule } from './components/modules/MachineryMaintenanceModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { api, getAuthToken, removeAuthToken } from './services/api';
import { User, Company, ModuleItem } from './types';
import { Loader2 } from 'lucide-react';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<'welcome' | 'login' | 'mill-setup' | 'authenticated'>('welcome');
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
        // If mill is already registered, take to authenticated dashboard, else to Register Rice Mill setup
        if (data.company?.name && localStorage.getItem('ricemill_has_registered_mill') === 'true') {
          setCurrentScreen('authenticated');
        } else {
          setCurrentScreen('mill-setup');
        }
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

  // Listen to browser Back button & device gesture safely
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

      // If user is inside authenticated dashboard:
      if (currentScreen === 'authenticated') {
        // If viewing an individual module, return to the module launcher grid
        if (event.state && event.state.view && event.state.view !== 'launcher') {
          setActiveView(event.state.view);
        } else {
          setActiveView('launcher');
        }
        // Strict Protection: Never exit authenticated dashboard on scroll/swipe gestures!
        window.history.pushState({ screen: 'authenticated', view: 'launcher' }, '');
        return;
      }

      // For pre-login navigation
      if (event.state && event.state.screen) {
        setCurrentScreen(event.state.screen);
      } else {
        if (currentScreen === 'mill-setup') {
          // Stay on setup; only exit if explicit button clicked
        } else if (currentScreen === 'login') {
          setCurrentScreen('welcome');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedModule, isOnboardingOpen, currentScreen, activeView]);

  // When login credentials succeed: Navigate to Post-Login Mill Setup / Registration Gate
  const handleLoginSuccess = async (authData: any) => {
    setCurrentUser(authData.user);
    setCurrentCompany(authData.company);
    try {
      const modRes = await api.getModules();
      setModules(modRes.modules);
    } catch (e) {
      console.error(e);
    }
    // Navigate to post-login mill setup (shows Registration form or Your Rice Mill Details preview):
    setCurrentScreen('mill-setup');
    window.history.pushState({ screen: 'mill-setup' }, '');
    setIsOnboardingOpen(false);
  };

  // When user clicks "Open Dashboard" from post-login mill setup
  const handleEnterDashboard = () => {
    setCurrentScreen('authenticated');
    setActiveView('launcher');
    window.history.pushState({ screen: 'authenticated', view: 'launcher' }, '');
  };

  // When user completes new mill registration on post-login screen
  const handleRegistrationSuccess = async (authData: any) => {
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
    window.history.pushState({ screen: 'authenticated', view: 'launcher' }, '');
  };

  const handleSelectModule = (mod: ModuleItem) => {
    setActiveView(mod.id);
    window.history.pushState({ screen: 'authenticated', view: mod.id }, '');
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
      {/* 1. Welcome Screen (NO Register buttons - Only Clean Mill Showcase & Sign In) */}
      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onGetStarted={() => {
            setCurrentScreen('login');
            window.history.pushState({ screen: 'login' }, '');
          }}
        />
      )}

      {/* 2. Login Screen (NO Register buttons - Only Username, Password & Sign In) */}
      {currentScreen === 'login' && (
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onBackToWelcome={() => {
            setCurrentScreen('welcome');
            window.history.pushState({ screen: 'welcome' }, '');
          }}
        />
      )}

      {/* 3. Post-Login Rice Mill Registration Screen (login page tharuvatha) */}
      {currentScreen === 'mill-setup' && currentUser && (
        <PostLoginMillSetup
          currentUser={currentUser}
          currentCompany={currentCompany}
          onRegistrationSuccess={handleRegistrationSuccess}
          onBackToLogin={handleLogout}
        />
      )}

      {/* 4. Authenticated Application Shell (Operations Dashboard & 14 Stages) */}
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
            {activeView === 'quality-lab' && (
              <QualityLabModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'parboiling' && (
              <ParboilingDryingModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'milling-process' && (
              <MillingWhiteningModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'color-sorting' && (
              <ColorSortingModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'inventory' && (
              <FinishedGoodsGodownsModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'by-products' && (
              <ByProductRecoveryModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'custom-milling' && (
              <CustomMillingModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'sales-dispatch' && (
              <SalesDispatchModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'bardana' && (
              <BardanaModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'finance-ledger' && (
              <FinanceLedgerModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'maintenance' && (
              <MachineryMaintenanceModule onBack={() => handleToggleView('launcher')} />
            )}
            {activeView === 'settings' && (
              <SettingsModule onBack={() => handleToggleView('launcher')} />
            )}
          </main>
        </>
      )}

      {/* Onboarding Modal (if triggered internally) */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onOnboardingSuccess={handleRegistrationSuccess}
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
