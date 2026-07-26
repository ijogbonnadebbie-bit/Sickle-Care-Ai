import React from 'react';
import { useApp } from '../../context/AppContext';
import { Activity, ShieldCheck, AlertCircle, HeartPulse, Sparkles } from 'lucide-react';

export const HealthScoreWidget: React.FC = () => {
  const { healthScore, crisisRiskLevel, waterIntakeLiters, waterGoalLiters, currentPainScore, medications, vitalsLogs } = useApp();

  const getScoreColor = () => {
    if (healthScore >= 80) return { ring: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300' };
    if (healthScore >= 60) return { ring: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-400', badge: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300' };
    return { ring: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-400', badge: 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-300' };
  };

  const colors = getScoreColor();
  const circumference = 2 * Math.PI * 40; // radius = 40
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  const waterPct = Math.min(100, Math.round((waterIntakeLiters / waterGoalLiters) * 100));
  const medsTaken = medications.filter((m) => m.takenToday).length;
  const medsPct = medications.length ? Math.round((medsTaken / medications.length) * 100) : 100;
  const sleepHrs = vitalsLogs[0]?.sleepHours || 7.5;

  return (
    <div id="widget-health-score" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Health Score</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">AI Vaso-Occlusive Risk Assessment</p>
          </div>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${colors.badge} flex items-center gap-1`}>
          {crisisRiskLevel === 'LOW' && <ShieldCheck className="w-3.5 h-3.5" />}
          {crisisRiskLevel !== 'LOW' && <AlertCircle className="w-3.5 h-3.5" />}
          {crisisRiskLevel} RISK
        </span>
      </div>

      <div className="flex items-center justify-around my-2">
        {/* Animated Circle Gauge */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              className="stroke-slate-100 dark:stroke-slate-800"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              className={`${colors.ring} transition-all duration-1000 ease-out`}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{healthScore}</span>
            <span className="text-[10px] font-semibold uppercase text-slate-400 dark:text-slate-500">Out of 100</span>
          </div>
        </div>

        {/* Component Scores Breakdown */}
        <div className="space-y-2 text-xs w-1/2">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Hydration</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{waterPct}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${waterPct}%` }}></div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-slate-500 dark:text-slate-400">Pain Level</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{currentPainScore}/10</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-500 ${currentPainScore >= 5 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(currentPainScore / 10) * 100}%` }}></div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-slate-500 dark:text-slate-400">Meds Taken</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{medsPct}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${medsPct}%` }}></div>
          </div>
        </div>
      </div>

      <div className={`mt-2 p-2.5 rounded-xl ${colors.bg} text-xs ${colors.text} font-medium flex items-center gap-2`}>
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>
          {healthScore >= 80
            ? 'Optimal stability! Maintain warm hydration and steady Hydroxyurea dosing.'
            : healthScore >= 60
            ? 'Moderate risk zone. Sip +500ml water now and monitor joint temperature.'
            : 'Vaso-occlusive warning! Rest immediately, drink warm fluids & inform caregiver.'}
        </span>
      </div>
    </div>
  );
};
