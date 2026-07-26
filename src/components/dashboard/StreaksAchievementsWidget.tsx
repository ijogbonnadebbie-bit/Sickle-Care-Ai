import React from 'react';
import { useApp } from '../../context/AppContext';
import { Flame, Award, ShieldCheck, Zap, Droplet } from 'lucide-react';

export const StreaksAchievementsWidget: React.FC = () => {
  const { streakData, achievements } = useApp();

  return (
    <div id="widget-streaks-achievements" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
            <Flame className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Streaks & Achievements</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Warrior Resilience Badges</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-orange-100 dark:bg-orange-950 px-2.5 py-1 rounded-full text-orange-700 dark:text-orange-300 font-extrabold text-xs">
          <Flame className="w-4 h-4 fill-current text-orange-500 animate-pulse" />
          <span>{streakData.currentStreakDays} Days Active</span>
        </div>
      </div>

      {/* Goal Completion Progress */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white my-1 shadow-sm">
        <div className="flex items-center justify-between text-xs font-bold mb-1">
          <span>Weekly Hydration & Med Goal</span>
          <span>{streakData.weeklyGoalCompleted}/{streakData.weeklyGoalTarget} Days Met</span>
        </div>
        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden mt-1.5">
          <div
            className="h-full bg-white rounded-full transition-all duration-500"
            style={{ width: `${(streakData.weeklyGoalCompleted / streakData.weeklyGoalTarget) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 gap-2 mt-2">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-xs transition-all ${
              ach.unlocked
                ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-slate-900 dark:text-white'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div
              className={`p-1.5 rounded-lg ${
                ach.unlocked
                  ? 'bg-amber-400 text-amber-950 font-bold'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
              }`}
            >
              <Award className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="font-bold block text-[11px]">{ach.title}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate max-w-[110px]">
                {ach.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
