import React from 'react';
import { useApp } from '../../context/AppContext';
import { Clock, Droplet, Pill, Activity, TestTube, CheckCircle2 } from 'lucide-react';

export const ActivityTimelineWidget: React.FC = () => {
  const { waterIntakeLiters, painHistory, medications, labResults } = useApp();

  const activities = [
    {
      id: 'act-1',
      type: 'water',
      title: 'Water Intake Logged',
      description: `Current total: ${waterIntakeLiters.toFixed(2)}L water today`,
      time: '10 mins ago',
      icon: Droplet,
      iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    },
    {
      id: 'act-2',
      type: 'medication',
      title: 'Hydroxyurea Dosed',
      description: 'Taken 1000mg evening dose at LUTH prescription schedule',
      time: '1 hour ago',
      icon: Pill,
      iconBg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
    {
      id: 'act-3',
      type: 'pain',
      title: 'Pain Index Logged',
      description: `Pain Score: ${painHistory[0]?.score || 0}/10 logged`,
      time: '3 hours ago',
      icon: Activity,
      iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      id: 'act-4',
      type: 'lab',
      title: 'Lab Report Synced',
      description: `Haemoglobin: ${labResults[0]?.haemoglobin || 8.2} g/dL recorded`,
      time: 'Yesterday',
      icon: TestTube,
      iconBg: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400',
    },
  ];

  return (
    <div id="widget-activity-timeline" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Activity Timeline</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time Patient Action Log</p>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          Live Stream
        </span>
      </div>

      <div className="space-y-3 relative my-1 pl-2">
        <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>

        {activities.map((act) => {
          const IconComp = act.icon;
          return (
            <div key={act.id} className="flex items-start gap-3 relative z-10">
              <div className={`p-2 rounded-xl ${act.iconBg} shrink-0 shadow-xs`}>
                <IconComp className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">{act.title}</span>
                  <span className="text-[10px] text-slate-400">{act.time}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{act.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
