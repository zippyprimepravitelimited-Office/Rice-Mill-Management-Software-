import React from 'react';
import {
  LayoutDashboard,
  Users,
  Building2,
  Wheat,
  Scale,
  CheckCircle2,
  Boxes,
  Warehouse,
  Factory,
  Repeat,
  Receipt,
  Truck,
  Wallet,
  FileBarChart2,
  UserCog,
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
      case 'Building2':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Building2 {...props} />
          </div>
        );
      case 'Wheat':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Wheat {...props} />
          </div>
        );
      case 'Scale':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Scale {...props} />
          </div>
        );
      case 'CheckCircle2':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
            <CheckCircle2 {...props} />
          </div>
        );
      case 'Boxes':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Boxes {...props} />
          </div>
        );
      case 'Warehouse':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-slate-700 to-slate-500 flex items-center justify-center shadow-lg shadow-slate-500/30">
            <Warehouse {...props} />
          </div>
        );
      case 'Factory':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-rose-600 to-orange-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
            <Factory {...props} />
          </div>
        );
      case 'Repeat':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-sky-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
            <Repeat {...props} />
          </div>
        );
      case 'Receipt':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-green-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
            <Receipt {...props} />
          </div>
        );
      case 'Truck':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-700 to-sky-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Truck {...props} />
          </div>
        );
      case 'Wallet':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <Wallet {...props} />
          </div>
        );
      case 'FileBarChart2':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <FileBarChart2 {...props} />
          </div>
        );
      case 'UserCog':
        return (
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-pink-600 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <UserCog {...props} />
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

              {/* Status Badge */}
              {mod.status === 'ACTIVE' ? (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-emerald-500 text-[8px] font-bold text-white shadow-sm">
                  Active
                </span>
              ) : (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-slate-800 border border-slate-600 text-[8px] font-bold text-slate-300 shadow-sm">
                  Plan
                </span>
              )}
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
