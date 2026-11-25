import React, { useState } from 'react';
import {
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
  Settings,
  ArrowRight,
  Search,
  Sparkles,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { ModuleItem } from '../types';

interface ModuleLauncherProps {
  modules: ModuleItem[];
  onSelectModule: (module: ModuleItem) => void;
  onOpenDashboard: () => void;
}

// Fallback high-resolution royalty-free real-life images (Unsplash CDN) in case offline image fails
const MODULE_FALLBACK_IMAGES: Record<string, string> = {
  'farmers-suppliers': 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
  'customers': 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?auto=format&fit=crop&w=600&q=80',
  'weighbridge': 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80',
  'paddy-purchase': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  'quality-lab': 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=600&q=80',
  'parboiling': 'https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=600&q=80',
  'milling-process': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80',
  'color-sorting': 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=600&q=80',
  'inventory': 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  'by-products': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  'custom-milling': 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  'sales-dispatch': 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=600&q=80',
  'bardana': 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
  'finance-ledger': 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
  'maintenance': 'https://images.unsplash.com/photo-1581092446327-9b52bd1570c2?auto=format&fit=crop&w=600&q=80',
  'settings': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80'
};

const MODULE_TAGLINES: Record<string, string> = {
  'farmers-suppliers': 'Farmer KYC, Mandi agents, village mapping & direct bank ledger',
  'customers': 'Wholesale buyers, retail brokers, trade credit & party accounts',
  'weighbridge': 'Electronic gross/tare weigh scale & automated net quintal tickets',
  'paddy-purchase': 'Moisture deduction cuts, MSP rates, hamali & purchase receipts',
  'quality-lab': 'Grain length caliper, digital moisture test & HRY prediction report',
  'parboiling': 'Steam soaking vats, boiler pressure & LSU continuous drying columns',
  'milling-process': 'Pneumatic de-husking, emery whitening cones & water mist polishing',
  'color-sorting': 'High-speed CCD cameras, chute ejectors & 99.8% sortex purity',
  'inventory': 'Organized godown stacks, 25kg/50kg bag packing & QR traceability',
  'by-products': 'De-oiled rice bran (19% oil), boiler husk fuel & broken recovery',
  'custom-milling': 'Civil Supplies CMR agreements, 67% Raw / 68% Boiled outturn quota',
  'sales-dispatch': 'GST sales tax invoices, lorry gate pass & E-Way bill clearance',
  'bardana': 'HDPE & Jute B-Twill gunny bags inward, packing issue & returns',
  'finance-ledger': 'Mill day book, cash register, payment vouchers & expense ledger',
  'maintenance': 'Rubber roll 100-hr life monitoring, emery sieves & preventive logs',
  'settings': 'All-India state settings, 14-digit FSSAI, factory license & GSTIN'
};

export const ModuleLauncher: React.FC<ModuleLauncherProps> = ({
  modules,
  onSelectModule,
  onOpenDashboard
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const getSmallIcon = (iconName: string) => {
    const props = { className: 'w-4 h-4 text-cyan-300' };
    switch (iconName) {
      case 'Users': return <Users {...props} />;
      case 'Briefcase': return <Briefcase {...props} />;
      case 'Scale': return <Scale {...props} />;
      case 'ShoppingBag': return <ShoppingBag {...props} />;
      case 'FlaskConical': return <FlaskConical {...props} />;
      case 'Flame': return <Flame {...props} />;
      case 'Layers': return <Layers {...props} />;
      case 'Scan': return <Scan {...props} />;
      case 'Boxes': return <Boxes {...props} />;
      case 'RefreshCw': return <RefreshCw {...props} />;
      case 'Shuffle': return <Shuffle {...props} />;
      case 'Truck': return <Truck {...props} />;
      case 'PackageCheck': return <PackageCheck {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      case 'Settings':
      default: return <Settings {...props} />;
    }
  };

  const categories = ['ALL', 'PROCUREMENT', 'MILLING', 'INVENTORY', 'SALES', 'FINANCE', 'OPERATIONS'];

  const filteredModules = modules.filter((mod) => {
    const matchesSearch =
      mod.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mod.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mod.category?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory =
      selectedCategory === 'ALL' ||
      mod.category?.toUpperCase() === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full max-w-7xl mx-auto py-6 px-3 sm:px-6">
      {/* Top Banner & Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-2 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Real-Life Operational Workflows • All 16 Modules Active</span>
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-200 to-emerald-400 tracking-wide drop-shadow-[0_2px_12px_rgba(56,189,248,0.35)]">
          Rice Mill Operational Dashboard
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl mx-auto">
          Select any real-world operational facility or unit to launch live enterprise milling, procurement, laboratory, or dispatch workflows.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800 shadow-lg backdrop-blur-md">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search operational modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-950/80 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-slate-500 hidden sm:block mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat === 'ALL' ? 'All Units (16)' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Real-Life Visual Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {filteredModules.map((mod) => (
          <div
            key={mod.id}
            onClick={() => {
              if (mod.id === 'dashboard') {
                onOpenDashboard();
              } else {
                onSelectModule(mod);
              }
            }}
            className="group relative flex flex-col bg-slate-900/90 rounded-2xl overflow-hidden border border-slate-800 hover:border-cyan-400/80 shadow-md hover:shadow-2xl hover:shadow-cyan-500/20 transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer text-left"
          >
            {/* Real-Life Image Header with Ambient Gradient */}
            <div className="relative w-full h-36 sm:h-40 md:h-44 overflow-hidden bg-slate-950">
              <img
                src={`/modules/${mod.id}.jpg`}
                alt={mod.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = MODULE_FALLBACK_IMAGES[mod.id] || '/rice-hero.jpg';
                }}
              />
              
              {/* Subtle Vignette & Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-black/20" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-t-2xl" />

              {/* Category Pill with Icon */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 text-white shadow-lg">
                {getSmallIcon(mod.icon)}
                <span className="text-[10px] font-bold text-cyan-300 tracking-wide uppercase">
                  {mod.category || 'Operations'}
                </span>
              </div>

              {/* Status Badge: Active with Pulsing Dot */}
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-emerald-600/90 backdrop-blur-md text-[10px] font-bold text-white shadow-lg flex items-center gap-1 border border-emerald-400/50">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Active
              </div>
            </div>

            {/* Content Details Area */}
            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between bg-gradient-to-b from-slate-900 to-slate-950">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {mod.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {MODULE_TAGLINES[mod.id] || mod.description}
                </p>
              </div>

              {/* Bottom Interactive Launch Bar */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-[11px] font-medium text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Launch Module</span>
                </span>
                <div className="w-6 h-6 rounded-lg bg-slate-800 group-hover:bg-cyan-500/20 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 transform group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredModules.length === 0 && (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800 mt-4">
          <p className="text-sm text-slate-400">No matching operational units found for &quot;{searchTerm}&quot;</p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedCategory('ALL'); }}
            className="mt-2 text-xs text-cyan-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};
