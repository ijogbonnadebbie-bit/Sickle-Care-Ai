import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Moon, Smile, Battery, Dumbbell, Save } from 'lucide-react';

export const VitalsSleepMoodWidget: React.FC = () => {
  const { vitalsLogs, addVitalsLog } = useApp();
  const latest = vitalsLogs[0] || {
    sleepHours: 7.5,
    moodScore: 4,
    fatigueScore: 2,
    temperatureC: 36.6,
    oxygenSaturation: 98,
  };

  const [sleepHours, setSleepHours] = useState<number>(latest.sleepHours);
  const [selectedMood, setSelectedMood] = useState<number>(latest.moodScore || 4);
  const [energyLevel, setEnergyLevel] = useState<number>(10 - (latest.fatigueScore || 2));
  const [exerciseMins, setExerciseMins] = useState<number>(20);
  const [isSaved, setIsSaved] = useState(false);

  const moodEmojis = [
    { score: 1, label: 'Crisis Pain 😣', color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
    { score: 2, label: 'Low Energy 🥱', color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    { score: 3, label: 'Fair / Calm 😐', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
    { score: 4, label: 'Good & Positive 🙂', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    { score: 5, label: 'Thriving & Strong 😁', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  ];

  const handleSave = () => {
    addVitalsLog({
      temperatureC: latest.temperatureC,
      oxygenSaturation: latest.oxygenSaturation,
      sleepHours: sleepHours,
      moodScore: selectedMood,
      fatigueScore: 10 - energyLevel,
      notes: `Logged ${exerciseMins} min exercise`,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div id="widget-vitals-sleep-mood" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Sleep, Mood & Energy</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Wellness & Activity</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1 transition-all"
        >
          <Save className="w-3.5 h-3.5" />
          {isSaved ? 'Saved! ✓' : 'Save'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 my-2">
        {/* Sleep Score & Hours */}
        <div className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
          <div className="flex items-center justify-between text-xs text-purple-700 dark:text-purple-300 font-semibold mb-1">
            <span className="flex items-center gap-1"><Moon className="w-3.5 h-3.5" /> Sleep</span>
            <span className="text-[10px] bg-purple-200 dark:bg-purple-900 px-1.5 py-0.5 rounded">
              {sleepHours >= 7 ? 'Optimal Rest' : 'Low Sleep'}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <input
              type="number"
              step="0.5"
              min="2"
              max="14"
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value) || 7)}
              className="w-16 text-xl font-extrabold text-slate-900 dark:text-white bg-transparent outline-none border-b border-purple-300"
            />
            <span className="text-xs text-slate-500">hours</span>
          </div>
        </div>

        {/* Energy Level Gauge */}
        <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
          <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 font-semibold mb-1">
            <span className="flex items-center gap-1"><Battery className="w-3.5 h-3.5" /> Energy</span>
            <span className="text-[10px] font-bold">{energyLevel}/10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={energyLevel}
            onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer mt-2"
          />
        </div>
      </div>

      {/* Mood Selector Buttons */}
      <div className="mt-1">
        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 block flex items-center gap-1">
          <Smile className="w-3.5 h-3.5 text-purple-500" /> Current Mood Rating:
        </label>
        <div className="grid grid-cols-5 gap-1">
          {moodEmojis.map((m) => (
            <button
              key={m.score}
              onClick={() => setSelectedMood(m.score)}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all border ${
                selectedMood === m.score
                  ? 'ring-2 ring-purple-500 border-transparent shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="text-sm">{m.label.split(' ')[0]}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Exercise / Gentle Physical Activity */}
      <div className="mt-3 p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">Gentle Activity:</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setExerciseMins(Math.max(0, exerciseMins - 5))}
            className="w-5 h-5 bg-emerald-200 dark:bg-emerald-900 rounded font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center"
          >
            -
          </button>
          <span className="font-bold text-slate-900 dark:text-white px-1.5">{exerciseMins} min</span>
          <button
            onClick={() => setExerciseMins(exerciseMins + 5)}
            className="w-5 h-5 bg-emerald-200 dark:bg-emerald-900 rounded font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};
