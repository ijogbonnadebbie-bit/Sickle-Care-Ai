import React from 'react';
import { useApp } from '../../context/AppContext';
import { Pill, CheckSquare, Square, AlertCircle, ArrowRight } from 'lucide-react';

export const MedicationStatusWidget: React.FC = () => {
  const { medications, toggleMedicationTaken, setActiveTab } = useApp();

  const totalMeds = medications.length;
  const takenMeds = medications.filter((m) => m.takenToday).length;
  const progressPct = totalMeds ? Math.round((takenMeds / totalMeds) * 100) : 100;

  return (
    <div id="widget-medications" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Medication Status</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {takenMeds}/{totalMeds} Doses Taken Today ({progressPct}%)
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('meds')}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
        >
          Manage <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Daily Dose List */}
      <div className="space-y-2.5 my-1">
        {medications.map((med) => (
          <div
            key={med.id}
            onClick={() => toggleMedicationTaken(med.id)}
            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              med.takenToday
                ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-slate-800 dark:text-slate-200'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <button className="text-indigo-600 dark:text-indigo-400 focus:outline-none">
                {med.takenToday ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                )}
              </button>
              <div>
                <p className={`text-xs font-bold ${med.takenToday ? 'line-through text-slate-500 dark:text-slate-400' : ''}`}>
                  {med.name} ({med.dosage})
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {med.timing} • {med.frequency}
                </p>
              </div>
            </div>

            {med.pillsRemaining <= 5 && (
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded-md flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {med.pillsRemaining} left
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Medication Progress Bar */}
      <div className="mt-2">
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};
