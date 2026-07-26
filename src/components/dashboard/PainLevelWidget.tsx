import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Activity, AlertTriangle, Plus, ShieldCheck } from 'lucide-react';

export const PainLevelWidget: React.FC = () => {
  const { painHistory, addPainEntry, currentPainScore, setActiveTab } = useApp();
  const [showQuickLog, setShowQuickLog] = useState(false);
  const [quickScore, setQuickScore] = useState<number>(currentPainScore || 0);

  const latestEntry = painHistory[0];

  const handleSaveQuickPain = () => {
    addPainEntry({
      score: quickScore,
      locations: quickScore > 0 ? ['Lower Back', 'Knees'] : [],
      triggers: quickScore >= 4 ? ['Cold Rain Weather'] : [],
      symptoms: quickScore >= 4 ? ['Joint Aches'] : [],
      interventions: quickScore >= 4 ? ['Warm Water & Oral Analgesics'] : ['Rest'],
      notes: 'Logged from Dashboard Quick Control',
    });
    setShowQuickLog(false);
  };

  const getPainColor = (score: number) => {
    if (score === 0) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800';
    if (score <= 3) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800';
    if (score <= 6) return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800';
    return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 animate-pulse';
  };

  return (
    <div id="widget-pain-level" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Pain Level</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Vaso-Occlusive Pain Index</p>
          </div>
        </div>
        <button
          onClick={() => setShowQuickLog(!showQuickLog)}
          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Log Pain
        </button>
      </div>

      {!showQuickLog ? (
        <div className="my-2">
          <div className="flex items-center justify-between">
            <div className={`px-4 py-2 rounded-2xl border ${getPainColor(currentPainScore)} flex items-center gap-2`}>
              <span className="text-3xl font-black">{currentPainScore}</span>
              <div className="leading-tight">
                <span className="text-xs font-extrabold uppercase block">
                  {currentPainScore === 0 ? 'No Crisis Pain' : currentPainScore <= 3 ? 'Mild Discomfort' : currentPainScore <= 6 ? 'Moderate Crisis' : 'Severe Crisis Pain'}
                </span>
                <span className="text-[10px] opacity-80 block">Updated {latestEntry?.timestamp || 'Today'}</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('pain')}
              className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all"
            >
              Full Body Map
            </button>
          </div>

          {/* Pain Scale Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-semibold">
              <span>0 (None)</span>
              <span>5 (Moderate)</span>
              <span>10 (Severe)</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div className="h-full bg-emerald-400 w-3/10"></div>
              <div className="h-full bg-amber-400 w-3/10"></div>
              <div className="h-full bg-rose-500 w-4/10"></div>
            </div>
          </div>

          {/* Location Badges */}
          {latestEntry?.locations && latestEntry.locations.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 font-medium">Locations:</span>
              {latestEntry.locations.map((loc, idx) => (
                <span key={idx} className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {loc}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="my-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
            <span>Select Pain Level: {quickScore}/10</span>
            <button onClick={() => setShowQuickLog(false)} className="text-slate-400 hover:text-slate-600 text-xs">
              Cancel
            </button>
          </div>

          <input
            type="range"
            min="0"
            max="10"
            value={quickScore}
            onChange={(e) => setQuickScore(parseInt(e.target.value))}
            className="w-full accent-rose-600 cursor-pointer"
          />

          <div className="flex justify-between text-[10px] font-bold text-slate-500">
            <span>0 Pain</span>
            <span>5 Moderate</span>
            <span>10 Severe</span>
          </div>

          <button
            onClick={handleSaveQuickPain}
            className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-all"
          >
            Confirm & Save Pain Entry
          </button>
        </div>
      )}
    </div>
  );
};
