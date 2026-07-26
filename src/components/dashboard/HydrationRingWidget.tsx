import React from 'react';
import { useApp } from '../../context/AppContext';
import { Droplet, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';

export const HydrationRingWidget: React.FC = () => {
  const { waterIntakeLiters, waterGoalLiters, addWaterIntake, resetWaterIntake } = useApp();

  const currentMl = Math.round(waterIntakeLiters * 1000);
  const goalMl = Math.round(waterGoalLiters * 1000);
  const percentage = Math.min(100, Math.round((waterIntakeLiters / waterGoalLiters) * 100));

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div id="widget-hydration-ring" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
            <Droplet className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Water Intake</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Hydration Progress Ring</p>
          </div>
        </div>
        <button
          onClick={resetWaterIntake}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          title="Reset daily water counter"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between my-3 px-2">
        {/* SVG Progress Ring */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-blue-100 dark:stroke-slate-800"
              strokeWidth="9"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-blue-500 dark:stroke-blue-400 transition-all duration-700 ease-out"
              strokeWidth="9"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight">{percentage}%</span>
            <span className="text-[10px] font-semibold uppercase text-slate-400 dark:text-slate-500">Target</span>
          </div>
        </div>

        {/* Liters Text Details */}
        <div className="flex flex-col justify-center space-y-1">
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {waterIntakeLiters.toFixed(2)}<span className="text-lg font-bold text-slate-400 dark:text-slate-500 ml-1">/ {waterGoalLiters}L</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            {percentage >= 100 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 3,500ml Goal Met! 🎉
              </span>
            ) : (
              <span>{(waterGoalLiters - waterIntakeLiters).toFixed(2)}L remaining today</span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Add Water Buttons */}
      <div className="grid grid-cols-3 gap-2 mt-1">
        <button
          onClick={() => addWaterIntake(0.25)}
          className="px-2.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 border border-blue-100 dark:border-blue-900/50"
        >
          <Plus className="w-3.5 h-3.5" /> +250ml
        </button>
        <button
          onClick={() => addWaterIntake(0.5)}
          className="px-2.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" /> +500ml
        </button>
        <button
          onClick={() => addWaterIntake(1.0)}
          className="px-2.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 border border-indigo-100 dark:border-indigo-900/50"
        >
          <Plus className="w-3.5 h-3.5" /> +1.0L
        </button>
      </div>
    </div>
  );
};
