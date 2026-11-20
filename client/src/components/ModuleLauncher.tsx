import React from 'react';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Scale,
  ShoppingBag,
  FlaskConical,
  Flame,
  Layers,
  Scan,
  Boxes,
  RefreshCw,
  Shuffle,
  Truck,
  PackageCheck,
  BookOpen,
  Wrench,
  Settings
} from 'lucide-react';
import { ModuleItem } from '../types';

interface ModuleLauncherProps {
  modules: ModuleItem[];
  onSelectModule: (module: ModuleItem) => void;
  onOpenDashboard: () => void;
}

export const ModuleLauncher: React.FC<ModuleLauncherProps> = ({
  modules,
  onSelectModule,
  onOpenDashboard
}) => {
  // Map module icon string to Lucide React component with vibrant themed background colors
  const getIconElement = (iconName: string, id: string) => {
    const props = { className: 'w-7 h-7 sm:w-8 sm:h-8 text-white' };

    switch (iconName) {
      case 'LayoutDashboard':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <LayoutDashboard {...props} />
          </div>
        );
      case 'Users':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Users {...props} />
          </div>
        );
      case 'Briefcase':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Briefcase {...props} />
          </div>
        );
      case 'Scale':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Scale {...props} />
          </div>
        );
      case 'ShoppingBag':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <ShoppingBag {...props} />
          </div>
        );
      case 'FlaskConical':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
            <FlaskConical {...props} />
          </div>
        );
      case 'Flame':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/30">
            <Flame {...props} />
          </div>
        );
      case 'Layers':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Layers {...props} />
          </div>
        );
      case 'Scan':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-sky-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Scan {...props} />
          </div>
        );
      case 'Boxes':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Boxes {...props} />
          </div>
        );
      case 'RefreshCw':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <RefreshCw {...props} />
          </div>
        );
      case 'Shuffle':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
            <Shuffle {...props} />
          </div>
        );
      case 'Truck':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Truck {...props} />
          </div>
        );
      case 'PackageCheck':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-yellow-600 to-amber-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <PackageCheck {...props} />
          </div>
        );
      case 'BookOpen':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-teal-700 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
            <BookOpen {...props} />
          </div>
        );
      case 'Wrench':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Wrench {...props} />
          </div>
        );
      case 'Settings':
      default:
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-slate-600 to-zinc-500 flex items-center justify-center shadow-lg shadow-slate-500/30">
            <Settings {...props} />
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4">
      {/* Cyan Centered Header Title (Matches Screenshot Page 3) */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#38bdf8] tracking-wide drop-shadow-[0_2px_10px_rgba(56,189,248,0.35)]">
          Dashboard
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Select a business module to launch operational workflows
        </p>
      </div>

      {/* 3-Column Module Grid (Matches Screenshot Page 3 layout) */}
      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
        {modules.map((mod) => (
          <div
            key={mod.id}
            onClick={() => {
              if (mod.id === 'dashboard') {
                onOpenDashboard();
              } else {
                onSelectModule(mod);
              }
            }}
            className="group flex flex-col items-center justify-start cursor-pointer transition-transform transform hover:-translate-y-1 active:translate-y-0 text-center"
          >
            {/* Glossy Icon Container */}
            <div className="relative p-1 rounded-2xl transition-all duration-300 group-hover:ring-2 group-hover:ring-blue-400/50">
              {getIconElement(mod.icon, mod.id)}

              {/* Status Badge: All modules are fully operational & active */}
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-emerald-500 text-[8px] font-bold text-white shadow-sm flex items-center gap-0.5">
                <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                Active
              </span>
            </div>

            {/* Title (Matches White Font in Page 3) */}
            <span className="mt-2 text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-blue-300 transition-colors leading-tight line-clamp-2 px-1">
              {mod.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
