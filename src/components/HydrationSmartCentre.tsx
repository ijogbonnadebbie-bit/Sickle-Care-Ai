import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { HydrationBeverageType, HydrationGoal, HydrationLog, HydrationReminder, HydrationWeatherSnapshot } from '../types';
import {
  Droplets,
  Sparkles,
  Thermometer,
  SunMedium,
  ShieldAlert,
  CheckCircle2,
  BellRing,
  Plus,
  CalendarClock,
  TrendingUp,
  Activity,
  HeartPulse,
  Waves,
  Mic,
  ScanLine,
  RefreshCcw,
} from 'lucide-react';
import {
  fetchHydrationLogsFromSupabase,
  fetchHydrationGoalsFromSupabase,
  fetchHydrationRemindersFromSupabase,
  fetchHydrationWeatherFromSupabase,
  saveHydrationLogToSupabase,
  saveHydrationGoalToSupabase,
  saveHydrationRemindersToSupabase,
  saveHydrationWeatherToSupabase,
} from '../lib/supabaseService';

const beverageOptions: Array<{ value: HydrationBeverageType; label: string; hint: string; accent: string }> = [
  { value: 'Water', label: 'Water', hint: 'Best choice for steady hydration', accent: 'from-sky-500 to-cyan-500' },
  { value: 'ORS (Oral Rehydration Solution)', label: 'ORS', hint: 'Helpful in heat, vomiting or diarrhoea', accent: 'from-emerald-500 to-lime-500' },
  { value: 'Coconut Water', label: 'Coconut Water', hint: 'Natural potassium support', accent: 'from-teal-500 to-emerald-500' },
  { value: 'Fruit Juice', label: 'Fruit Juice', hint: 'Can help but may be sugary', accent: 'from-orange-500 to-amber-500' },
  { value: 'Milk', label: 'Milk', hint: 'Useful when tolerated', accent: 'from-violet-500 to-fuchsia-500' },
  { value: 'Tea', label: 'Tea', hint: 'Gentle fluid with comfort benefits', accent: 'from-rose-500 to-pink-500' },
  { value: 'Coffee', label: 'Coffee', hint: 'Hydrating, but limit late intake', accent: 'from-stone-500 to-slate-500' },
  { value: 'Soft Drinks', label: 'Soft Drinks', hint: 'Low value for hydration', accent: 'from-slate-500 to-gray-500' },
  { value: 'Sports Drinks', label: 'Sports Drinks', hint: 'Useful after exercise', accent: 'from-indigo-500 to-blue-500' },
  { value: 'Other', label: 'Other', hint: 'Custom fluid entry', accent: 'from-slate-600 to-slate-700' },
];

const buildInitialReminders = (): HydrationReminder[] => [
  { id: 'rem-morning', label: 'Morning reminder', time: '07:00', enabled: true, repeat: true, completed: false, category: 'morning' },
  { id: 'rem-midday', label: 'Mid-morning sip', time: '10:00', enabled: true, repeat: true, completed: false, category: 'midday' },
  { id: 'rem-afternoon', label: 'Afternoon hydration', time: '14:00', enabled: true, repeat: true, completed: false, category: 'afternoon' },
  { id: 'rem-evening', label: 'Evening fluid check', time: '19:00', enabled: true, repeat: true, completed: false, category: 'evening' },
  { id: 'rem-night', label: 'Before bed', time: '21:30', enabled: true, repeat: false, completed: false, category: 'night' },
];

export const HydrationSmartCentre: React.FC = () => {
  const { addNotification } = useApp();
  const [logs, setLogs] = useState<HydrationLog[]>([]);
  const [goal, setGoal] = useState<HydrationGoal>({ id: 'goal-1', targetMl: 3500, recommendedMl: 3500, reason: 'Baseline SCD hydration target for this week' });
  const [weather, setWeather] = useState<HydrationWeatherSnapshot>({ city: 'Lagos', temperatureC: 32, humidityPct: 70, uvIndex: 8, heatIndexC: 36, rainfallMm: 0, isDrySeason: false, hasHarmattanAlert: false, advice: 'Stay cool and keep fluids close at hand.' });
  const [reminders, setReminders] = useState<HydrationReminder[]>(buildInitialReminders());
  const [selectedBeverage, setSelectedBeverage] = useState<HydrationBeverageType>('Water');
  const [customAmount, setCustomAmount] = useState<number>(250);
  const [notes, setNotes] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);

  useEffect(() => {
    const hydrateFromSupabase = async () => {
      setIsSyncing(true);
      const [remoteLogs, remoteGoal, remoteReminders, remoteWeather] = await Promise.all([
        fetchHydrationLogsFromSupabase(),
        fetchHydrationGoalsFromSupabase(),
        fetchHydrationRemindersFromSupabase(),
        fetchHydrationWeatherFromSupabase(),
      ]);

      if (Array.isArray(remoteLogs) && remoteLogs.length > 0) {
        setLogs(remoteLogs.slice(0, 12));
      } else {
        const fallback = JSON.parse(localStorage.getItem('sicklecare_hydration_logs') || '[]');
        setLogs(fallback);
      }

      if (remoteGoal) setGoal(remoteGoal);
      if (Array.isArray(remoteReminders) && remoteReminders.length > 0) setReminders(remoteReminders);
      if (remoteWeather) setWeather(remoteWeather);
      setIsSyncing(false);
    };

    hydrateFromSupabase();
  }, []);

  const totalMl = useMemo(() => logs.reduce((sum, log) => sum + (log.amountMl || 0), 0), [logs]);
  const remainingMl = Math.max(0, goal.targetMl - totalMl);
  const percentage = Math.min(100, Math.round((totalMl / goal.targetMl) * 100));
  const score = Math.min(100, Math.round((percentage * 0.7) + (weather.temperatureC > 34 ? 8 : 0) + (weather.humidityPct < 40 ? 6 : 0)));
  const riskLevel = totalMl < goal.targetMl * 0.5 || weather.temperatureC > 34 || weather.humidityPct < 40 ? 'Very High' : totalMl < goal.targetMl * 0.75 ? 'High' : 'Low';
  const todayStreak = logs.length > 0 ? Math.min(7, Math.max(1, Math.round(totalMl / 1000))) : 0;

  const handleLog = async (amountMl: number, beverageType: HydrationBeverageType, note: string) => {
    const entry: HydrationLog = {
      id: `hydration-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      loggedAt: new Date().toISOString(),
      type: beverageType,
      amountMl,
      hydrationValueMl: amountMl,
      source: voiceMode ? 'voice' : 'manual',
      isOptimized: beverageType === 'Water' || beverageType === 'ORS (Oral Rehydration Solution)' || beverageType === 'Coconut Water',
      notes: note || `${beverageType} logged from the smart hydration centre`,
    };

    const nextLogs = [entry, ...logs].slice(0, 12);
    setLogs(nextLogs);
    addNotification(`Logged ${amountMl}ml of ${beverageType}. Keep your body fluids steady.`);
    await saveHydrationLogToSupabase(entry);
  };

  const handleGoalAdjust = async (targetMl: number) => {
    const nextGoal = { ...goal, targetMl, recommendedMl: targetMl, reason: 'Updated from hydration centre', overrideBy: 'Patient', overrideReason: 'Personalised for current heat and activity' };
    setGoal(nextGoal);
    await saveHydrationGoalToSupabase(nextGoal);
    addNotification(`Hydration goal updated to ${targetMl}ml for today.`);
  };

  const toggleReminder = async (id: string) => {
    const next = reminders.map((reminder) => reminder.id === id ? { ...reminder, completed: !reminder.completed, enabled: !reminder.completed ? true : reminder.enabled } : reminder);
    setReminders(next);
    await saveHydrationRemindersToSupabase(next);
  };

  const handleWeatherSync = async () => {
    const nextWeather: HydrationWeatherSnapshot = {
      ...weather,
      temperatureC: weather.temperatureC + 1,
      humidityPct: Math.max(20, weather.humidityPct - 2),
      advice: weather.temperatureC > 34 ? 'Today is hot in Lagos. Increase fluids and use ORS if you are sweating.' : 'Hydration is steady. Keep sipping and note your signs of fatigue.',
    };
    setWeather(nextWeather);
    await saveHydrationWeatherToSupabase(nextWeather);
    addNotification('Weather insight refreshed. Hydration advice updated.');
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-950 via-blue-900 to-cyan-800 p-6 text-white shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-100">
              <Droplets className="h-4 w-4" /> Smart Hydration Centre
            </div>
            <h3 className="mt-2 text-2xl font-black">Preventive hydration for Sickle Cell Disease in Nigeria</h3>
            <p className="mt-2 max-w-2xl text-sm text-sky-100">Stay ahead of dehydration risk with smart targets, weather-aware coaching, reminders, and simple logging designed for daily use.</p>
          </div>
          <button onClick={() => setVoiceMode((prev) => !prev)} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-sm font-semibold">
            <Mic className="h-4 w-4" /> {voiceMode ? 'Voice assist on' : 'Voice assist ready'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-100">Today&apos;s Water Goal</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="text-4xl font-black">{(totalMl / 1000).toFixed(1)}L</span>
                  <span className="text-sm text-sky-100">/ {(goal.targetMl / 1000).toFixed(1)}L</span>
                </div>
              </div>
              <div className="rounded-2xl bg-sky-400/20 px-3 py-2 text-right">
                <p className="text-[10px] uppercase tracking-[0.2em] text-sky-100">Hydration %</p>
                <p className="text-xl font-black">{percentage}%</p>
              </div>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-900/30">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300 transition-all" style={{ width: `${percentage}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-sky-100">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Remaining {remainingMl}ml</span>
              <span className="inline-flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> Score {score}/100</span>
              <span className="inline-flex items-center gap-1"><Activity className="h-3.5 w-3.5" /> Streak {todayStreak} days</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-slate-950/20 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-100">Weather & Risk</p>
                <p className="mt-1 text-xl font-black">{weather.city}</p>
              </div>
              <button onClick={handleWeatherSync} className="rounded-full border border-white/10 bg-white/10 p-2 text-sky-100">
                <RefreshCcw className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-sky-100">
              <Thermometer className="h-4 w-4 text-amber-300" /> {weather.temperatureC}°C • {weather.humidityPct}% humidity
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm text-sky-100">
              <SunMedium className="h-4 w-4 text-amber-300" /> UV {weather.uvIndex} • Heat index {weather.heatIndexC}°C
            </div>
            <div className="mt-3 rounded-xl border border-white/10 bg-white/10 p-3 text-sm text-sky-50">{weather.advice}</div>
            <div className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-sky-100">Risk: {riskLevel}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Quick water logging</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">One-tap logging for everyday use, even with one hand.</p>
              </div>
              <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">Tap to log</div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[100, 150, 200, 250, 300, 500, 750, 1000].map((ml) => (
                <button key={ml} onClick={() => handleLog(ml, selectedBeverage, `Logged ${ml}ml`)} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-slate-700 transition hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  +{ml} ml
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
              <select value={selectedBeverage} onChange={(e) => setSelectedBeverage(e.target.value as HydrationBeverageType)} className="rounded-2xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {beverageOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
              <div className="flex items-center gap-2">
                <input type="number" value={customAmount} min="50" max="2000" onChange={(e) => setCustomAmount(Number(e.target.value))} className="w-24 rounded-2xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800" />
                <button onClick={() => handleLog(customAmount, selectedBeverage, notes || 'Custom amount')} className="rounded-2xl bg-sky-600 px-3 py-2.5 text-sm font-semibold text-white">Log custom</button>
              </div>
            </div>

            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Add context like exercise, fever, vomiting or pain" className="mt-3 w-full rounded-2xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200" />
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1"><ScanLine className="h-4 w-4" /> Barcode scan ready</span>
              <span className="inline-flex items-center gap-1"><Mic className="h-4 w-4" /> Voice logging ready</span>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">AI hydration coaching</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">Personalised guidance that never replaces a clinician.</p>
              </div>
              <div className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">Coach ready</div>
            </div>
            <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
              <div className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4" /> <span>Your recent hydration has dipped for the last 2 days. Today’s weather is hot and your next reminder is due soon.</span></div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold dark:bg-slate-900/70">Warm fluids help</span>
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold dark:bg-slate-900/70">ORS helps if you are sweating</span>
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold dark:bg-slate-900/70">Keep medication timing steady</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Personalised goals</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">Adjust when weather, pain or exercise requires more fluid.</p>
              </div>
              <button onClick={() => handleGoalAdjust(goal.targetMl + 500)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">+500 ml</button>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-200">
                <span>Target</span>
                <span>{goal.targetMl} ml</span>
              </div>
              <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">{goal.reason}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[2500, 3000, 3500, 4000, 4500].map((ml) => <button key={ml} onClick={() => handleGoalAdjust(ml)} className={`rounded-full px-3 py-1 text-xs font-semibold ${goal.targetMl === ml ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>{ml} ml</button>)}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Reminders</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">Smart prompts for morning, heat and medication moments.</p>
              </div>
              <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Active</div>
            </div>
            <div className="mt-4 space-y-2">
              {reminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-800">
                  <div className="flex items-center gap-3">
                    <BellRing className="h-4 w-4 text-sky-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{reminder.label}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{reminder.time} • {reminder.category}</p>
                    </div>
                  </div>
                  <button onClick={() => toggleReminder(reminder.id)} className={`rounded-full px-3 py-1 text-xs font-semibold ${reminder.completed ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>{reminder.completed ? 'Done' : 'Mark done'}</button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">Today’s clinical guidance</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">A simple educational reminder for prevention and response.</p>
              </div>
              <ShieldAlert className="h-5 w-5 text-amber-500" />
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2"><HeartPulse className="mt-0.5 h-4 w-4 text-rose-500" /> <span>Use ORS or coconut water if you are sweating, vomiting or have diarrhoea.</span></div>
              <div className="flex items-start gap-2"><Waves className="mt-0.5 h-4 w-4 text-cyan-500" /> <span>Hydration helps support medication effectiveness and reduce crisis triggers.</span></div>
              <div className="flex items-start gap-2"><CalendarClock className="mt-0.5 h-4 w-4 text-emerald-500" /> <span>Share trends with caregivers or doctors when hydration drops for several days.</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
