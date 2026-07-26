import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Circle, CheckSquare, ListChecks } from 'lucide-react';

export const DailyChecklistWidget: React.FC = () => {
  const { dailyChecklist, toggleChecklistItem } = useApp();

  const totalTasks = dailyChecklist.length;
  const completedTasks = dailyChecklist.filter((c) => c.completed).length;
  const progressPct = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 100;

  return (
    <div id="widget-daily-checklist" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <ListChecks className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Daily Warrior Checklist</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedTasks} of {totalTasks} Tasks Completed ({progressPct}%)
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
          {progressPct === 100 ? 'All Done! 🎉' : `${progressPct}%`}
        </span>
      </div>

      {/* Task List */}
      <div className="space-y-2 my-1">
        {dailyChecklist.map((task) => (
          <div
            key={task.id}
            onClick={() => toggleChecklistItem(task.id)}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              task.completed
                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-slate-700 dark:text-slate-300'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <button className="focus:outline-none shrink-0">
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400" />
                )}
              </button>
              <div>
                <p className={`text-xs font-bold ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                  {task.taskTitle}
                </p>
                {task.timeSlot && (
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">{task.timeSlot}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-2">
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};
