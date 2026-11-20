import React, { useState, useEffect } from 'react';
import {
  Settings,
  ArrowLeft,
  Save,
  CheckCircle,
  Building2,
  ShieldCheck,
  Scale,
  Percent,
  MapPin,
  Lock,
  Globe,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { MillSettings } from '../../types';

interface SettingsModuleProps {
  onBack: () => void;
}

const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Punjab',
  'Haryana',
  'Uttar Pradesh',
  'West Bengal',
  'Odisha',
  'Chhattisgarh',
  'Bihar',
  'Karnataka',
  'Tamil Nadu',
  'Madhya Pradesh',
  'Maharashtra',
  'Gujarat',
  'Rajasthan',
  'Assam',
  'Jharkhand',
  'Kerala',
  'Uttarakhand',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Delhi',
  'Goa',
  'Tripura',
  'Meghalaya',
  'Manipur',
  'Nagaland',
  'Mizoram',
  'Arunachal Pradesh',
  'Sikkim',
  'Puducherry',
  'Chandigarh'
];

export const SettingsModule: React.FC<SettingsModuleProps> = ({ onBack }) => {
  const [settings, setSettings] = useState<MillSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getSettings();
      setSettings(res.settings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSuccessMsg('');
    try {
      await api.updateSettings(settings);
      setSuccessMsg('Mill Settings & All-India Configuration successfully updated!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center text-slate-400 gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="text-xs font-semibold">Loading Mill System Configuration...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0a1435]/90 p-4 rounded-2xl border border-blue-500/30">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-slate-400" />
              <h2 className="text-lg font-black text-white tracking-wide">
                System & Multi-Tenant Settings (సిస్టమ్ & మిల్లు సెట్టింగ్స్)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Pan-India mill license, state tax rates, weighbridge RS232 indicator setup & anti-piracy lock
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Single-Tenant License Bound</span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-lg">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: All-India Mill Identification */}
        <div className="p-6 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Building2 className="w-4 h-4 text-blue-400" />
            <span>Mill Enterprise Identity (మిల్లు వివరాలు & లొకేషన్)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Rice Mill Enterprise Name *</label>
              <input
                type="text"
                required
                value={settings.company_name}
                onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mill Short Code *</label>
              <input
                type="text"
                required
                value={settings.short_code}
                onChange={(e) => setSettings({ ...settings, short_code: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                State (అన్ని రాష్ట్రాలు - All Over India) *
              </label>
              <select
                value={settings.state}
                onChange={(e) => setSettings({ ...settings, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">District (జిల్లా) *</label>
              <input
                type="text"
                required
                value={settings.district}
                onChange={(e) => setSettings({ ...settings, district: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Plant Premises Address *</label>
            <input
              type="text"
              required
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white"
            />
          </div>
        </div>

        {/* Section 2: Statutory Licenses */}
        <div className="p-6 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Statutory Licenses & Tax Numbers (లైసెన్సులు & జీఎస్టీ)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                FSSAI License (14 Digits) *
              </label>
              <input
                type="text"
                maxLength={14}
                required
                value={settings.fssai_license}
                onChange={(e) => setSettings({ ...settings, fssai_license: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Factory / Commercial Mill Reg. License No. *
              </label>
              <input
                type="text"
                required
                value={settings.factory_license}
                onChange={(e) => setSettings({ ...settings, factory_license: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">GSTIN Number (15 Digits)</label>
              <input
                type="text"
                maxLength={15}
                value={settings.gstin}
                onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Income Tax PAN No</label>
              <input
                type="text"
                maxLength={10}
                value={settings.pan_no}
                onChange={(e) => setSettings({ ...settings, pan_no: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white uppercase font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Weighbridge & Mandi Operational Rates */}
        <div className="p-6 rounded-2xl bg-[#0d1b42]/80 border border-blue-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <span>Digital Weighbridge & Market Parameters</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Weighbridge Interface Port</label>
              <input
                type="text"
                value={settings.weighbridge_com_port}
                onChange={(e) => setSettings({ ...settings, weighbridge_com_port: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Standard Moisture Limit (%)</label>
              <input
                type="number"
                step="0.1"
                value={settings.standard_moisture_limit_pct}
                onChange={(e) => setSettings({ ...settings, standard_moisture_limit_pct: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Default Mandi MSP Rate (₹/Qtl)</label>
              <input
                type="number"
                value={settings.default_msp_rate_per_qtl}
                onChange={(e) => setSettings({ ...settings, default_msp_rate_per_qtl: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mandi Market Cess (%)</label>
              <input
                type="number"
                step="0.1"
                value={settings.mandi_cess_pct}
                onChange={(e) => setSettings({ ...settings, mandi_cess_pct: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#070e24] border border-slate-700 text-xs text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-blue-900/40 flex items-center gap-2 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save All-India Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
