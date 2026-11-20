import React from 'react';
import { X, Calendar, Layers, ShieldCheck, Database, FileText, ArrowLeft } from 'lucide-react';
import { ModuleItem } from '../types';

interface ModulePlaceholderModalProps {
  module: ModuleItem | null;
  onClose: () => void;
}

export const ModulePlaceholderModal: React.FC<ModulePlaceholderModalProps> = ({
  module,
  onClose
}) => {
  if (!module) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-[#0a1432] border border-blue-500/30 rounded-2xl shadow-2xl overflow-hidden p-6">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer"
            title="Go Back to Module Grid"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
            <span>Back</span>
          </button>
          
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-blue-400 text-xl font-bold shadow-inner">
            {module.title.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1">
              <Calendar className="w-3 h-3" />
              <span>{module.phase}</span>
            </div>
            <h3 className="text-lg font-bold text-white">{module.title}</h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed mb-5">
          {module.description}
        </p>

        {/* Architectural Details */}
        <div className="space-y-3 bg-[#0d1c47]/80 rounded-xl p-4 border border-[#1e3575]/80 text-xs">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">Tenant Isolation:</span>
              <p className="text-slate-400 text-[11px]">
                Enforced by <code className="text-blue-300 font-mono">tenant_id</code> via Express middleware and relational database constraints.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Database className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">Database Schema:</span>
              <p className="text-slate-400 text-[11px]">
                Pre-defined in <code className="text-amber-300 font-mono">database_schema.sql</code> and migrated in SQLite/MySQL.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <FileText className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200">Implementation Scope:</span>
              <p className="text-slate-400 text-[11px]">
                Forms, transactions, approval workflows, and printable slips will be activated in upcoming phases.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="py-2 px-4 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Modules</span>
          </button>
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/30 cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
