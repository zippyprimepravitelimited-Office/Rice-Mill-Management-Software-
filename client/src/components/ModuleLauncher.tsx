import React, { useState, useRef } from 'react';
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

  // Touch scroll-safety refs to prevent accidental clicks while scrolling on touchscreens
  const touchStartY = useRef<number>(0);
  const touchStartX = useRef<number>(0);
  const isScrollingRef = useRef<boolean>(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
    isScrollingRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const deltaY = Math.abs(e.touches[0].clientY - touchStartY.current);
    const deltaX = Math.abs(e.touches[0].clientX - touchStartX.current);
    // If movement is more than 6 pixels, user is scrolling, not tapping!
    if (deltaY > 6 || deltaX > 6) {
      isScrollingRef.current = true;
    }
  };

  const handleCardClick = (mod: ModuleItem) => {
    // If user was scrolling, ignore the click!
    if (isScrollingRef.current) {
      isScrollingRef.current = false;
      return;
    }

    if (mod.id === 'dashboard') {
      onOpenDashboard();
    } else {
      onSelectModule(mod);
    }
  };

  const getSmallIcon = (iconName: string) => {
    const props = { className: 'w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-300' };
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
    <div className="w-full max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 select-none">
      {/* Top Banner & Header */}
      <div className="text-center mb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-[11px] font-semibold mb-1.5 shadow-inner">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>Real-Life Operational Workflows • All 16 Modules Active</span>
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-200 to-emerald-400 tracking-wide drop-shadow-[0_2px_10px_rgba(56,189,248,0.3)]">
          Rice Mill Operational Dashboard
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-300 mt-1 max-w-xl mx-auto">
          Tap any facility or operational unit to launch live enterprise milling, procurement, laboratory, or dispatch workflows.
        </p>
      </div>

      {/* Filter and Search Bar - Compact & Non-Intrusive */}
      <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-slate-900/80 p-2 sm:p-2.5 rounded-xl border border-slate-800 shadow-md backdrop-blur-md">
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search operational units..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1 text-xs rounded-lg bg-slate-950/80 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          <Filter className="w-3 h-3 text-slate-500 hidden sm:block mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat === 'ALL' ? 'All (16)' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Real-Life Visual Cards Grid (2 cols on mobile, 3 on tablet, 4 on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
        {filteredModules.map((mod) => (
          <div
            key={mod.id}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onClick={() => handleCardClick(mod)}
            className="group relative flex flex-col bg-slate-900/90 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-800 hover:border-cyan-400/80 shadow-sm hover:shadow-xl hover:shadow-cyan-500/15 transition-all duration-200 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer text-left"
          >
            {/* Compact Real-Life Photo Container */}
            <div className="relative w-full h-24 sm:h-28 md:h-32 overflow-hidden bg-slate-950">
              <img
                src={`/modules/${mod.id}.jpg`}
                alt={mod.title}
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-out"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = MODULE_FALLBACK_IMAGES[mod.id] || '/rice-hero.jpg';
                }}
              />
              
              {/* Subtle Ambient Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-black/10" />

              {/* Category Pill with Icon */}
              <div className="absolute top-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md border border-white/10 text-white shadow">
                {getSmallIcon(mod.icon)}
                <span className="text-[8px] sm:text-[9px] font-bold text-cyan-300 tracking-wider uppercase">
                  {mod.category || 'Unit'}
                </span>
              </div>

              {/* Status Badge: Active */}
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-emerald-600/90 backdrop-blur-md text-[8px] sm:text-[9px] font-bold text-white shadow flex items-center gap-0.5 border border-emerald-400/40">
                <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                Active
              </div>
            </div>

            {/* Compact Content Body */}
            <div className="p-2 sm:p-2.5 flex-1 flex flex-col justify-between bg-gradient-to-b from-slate-900 to-slate-950">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1 leading-snug">
                  {mod.title}
                </h3>
                <p className="mt-0.5 text-[9px] sm:text-[10px] text-slate-400 line-clamp-1 leading-tight">
                  {MODULE_TAGLINES[mod.id] || mod.description}
                </p>
              </div>

              {/* Bottom Interactive Launch Row */}
              <div className="mt-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[9px] sm:text-[10px]">
                <span className="font-semibold text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-400" />
                  <span>Launch</span>
                </span>
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-slate-800 group-hover:bg-cyan-500/20 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400 group-hover:text-cyan-300 transform group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredModules.length === 0 && (
        <div className="text-center py-8 bg-slate-900/40 rounded-xl border border-slate-800 mt-3">
          <p className="text-xs text-slate-400">No matching operational units found for &quot;{searchTerm}&quot;</p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedCategory('ALL'); }}
            className="mt-1.5 text-xs text-cyan-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};
