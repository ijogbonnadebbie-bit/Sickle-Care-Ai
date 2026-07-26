import React from 'react';
import { useApp } from '../../context/AppContext';
import { TestTube, TrendingUp, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LabTrendsWidget: React.FC = () => {
  const { labResults, userProfile, setActiveTab } = useApp();
  const latestLab = labResults[0] || {
    haemoglobin: 8.2,
    reticulocytesPct: 6.5,
    wbc: 11.2,
    platelets: 380,
    fetalHaemoglobinPct: 14.5,
    date: '2026-07-20',
  };

  return (
    <div id="widget-lab-trends" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400">
            <TestTube className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Laboratory Trend Summary</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Baseline Hb: {userProfile.baselineHb || '8.0'} g/dL</p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('analytics')}
          className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
        >
          Lab Reports <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Primary Hb Metric Display */}
      <div className="p-3.5 rounded-xl bg-cyan-50/60 dark:bg-cyan-950/30 border border-cyan-100 dark:border-cyan-900/50 my-1 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-cyan-800 dark:text-cyan-300 uppercase tracking-wide block">
            Haemoglobin (Hb) Count
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{latestLab.haemoglobin}</span>
            <span className="text-xs font-bold text-slate-500">g/dL</span>
          </div>
        </div>

        <div className="text-right">
          {latestLab.haemoglobin >= 8.0 ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> Normal Baseline
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-900/80 text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-3.5 h-3.5" /> Below Baseline
            </span>
          )}
          <span className="text-[10px] text-slate-400 block mt-1">Date: {latestLab.date}</span>
        </div>
      </div>

      {/* Grid of Other Lab Biomarkers */}
      <div className="grid grid-cols-3 gap-2 mt-2">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
          <span className="text-[10px] font-semibold text-slate-400 block">Reticulocytes</span>
          <span className="text-sm font-black text-slate-800 dark:text-slate-200">{latestLab.reticulocytesPct || '6.5'}%</span>
          <span className="text-[9px] text-emerald-600 font-bold block">Active Marrow</span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
          <span className="text-[10px] font-semibold text-slate-400 block">WBC Count</span>
          <span className="text-sm font-black text-slate-800 dark:text-slate-200">{latestLab.wbc || '11.2'}k</span>
          <span className="text-[9px] text-slate-500 font-semibold block">No Infection</span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
          <span className="text-[10px] font-semibold text-slate-400 block">Foetal Hb (HbF)</span>
          <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">14.5%</span>
          <span className="text-[9px] text-indigo-500 font-bold block">Protected ✓</span>
        </div>
      </div>
    </div>
  );
};
