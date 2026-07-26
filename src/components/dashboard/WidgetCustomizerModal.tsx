import React from 'react';
import { useApp } from '../../context/AppContext';
import { DashboardWidgetId } from '../../types';
import { X, ArrowUp, ArrowDown, Eye, EyeOff, RotateCcw, Sliders } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const widgetNames: Record<DashboardWidgetId, string> = {
  greeting_emergency: 'Personalised Greeting & ER SOS Quick Bar',
  health_score: 'Health Score & Risk Assessment',
  hydration_ring: "Today's Water Intake & Progress Ring",
  pain_level: 'Pain Level Meter & Body Map',
  medications: 'Medication Status & Daily Doses',
  vitals_sleep_mood: 'Sleep, Mood & Energy Level',
  weather_public_health: 'Nigerian Weather Risk & NCDC Alerts',
  appointments_reminders: 'Clinic Appointments & Transfusion/Vaccine Reminders',
  lab_trends: 'Laboratory Trend Summary',
  daily_checklist: 'Daily Warrior Checklist',
  ai_summary_tips: 'AI Health Assessment & Today’s Tip',
  progress_charts: 'Weekly & Monthly Progress Charts',
  activity_timeline: 'Recent Activity Timeline',
  streaks_achievements: 'Streaks & Achievement Badges',
};

export const WidgetCustomizerModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { widgetOrder, hiddenWidgets, reorderWidgets, toggleWidgetVisibility, resetWidgetLayout } = useApp();

  if (!isOpen) return null;

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newOrder = [...widgetOrder];
    const temp = newOrder[index - 1];
    newOrder[index - 1] = newOrder[index];
    newOrder[index] = temp;
    reorderWidgets(newOrder);
  };

  const handleMoveDown = (index: number) => {
    if (index === widgetOrder.length - 1) return;
    const newOrder = [...widgetOrder];
    const temp = newOrder[index + 1];
    newOrder[index + 1] = newOrder[index];
    newOrder[index] = temp;
    reorderWidgets(newOrder);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Rearrange Dashboard</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Move widgets up/down or toggle visibility for custom view
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Widgets */}
        <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
          {widgetOrder.map((widgetId, index) => {
            const isHidden = hiddenWidgets.includes(widgetId);
            return (
              <div
                key={widgetId}
                className={`p-3 rounded-2xl border flex items-center justify-between text-xs transition-all ${
                  isHidden
                    ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-50'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center text-[10px]">
                    {index + 1}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {widgetNames[widgetId] || widgetId}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Up / Down Controls */}
                  <button
                    disabled={index === 0}
                    onClick={() => handleMoveUp(index)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20"
                    title="Move Widget Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    disabled={index === widgetOrder.length - 1}
                    onClick={() => handleMoveDown(index)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20"
                    title="Move Widget Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  {/* Toggle Visibility */}
                  <button
                    onClick={() => toggleWidgetVisibility(widgetId)}
                    className={`p-1.5 rounded-lg font-bold ${
                      isHidden
                        ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50'
                        : 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
                    }`}
                    title={isHidden ? 'Show Widget' : 'Hide Widget'}
                  >
                    {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <button
            onClick={resetWidgetLayout}
            className="px-3.5 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Default Layout
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20"
          >
            Done & Save Layout
          </button>
        </div>
      </div>
    </div>
  );
};
