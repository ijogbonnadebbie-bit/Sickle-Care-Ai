import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { DailyCheckinEntry } from '../types';
import {
  Activity,
  BookOpen,
  Brain,
  CheckCircle2,
  CloudRain,
  Droplets,
  HeartPulse,
  MoonStar,
  Pill,
  Sparkles,
  SunMedium,
  Target,
  Thermometer,
  Upload,
  ActivitySquare,
  Zap,
} from 'lucide-react';

const healthChoices = ['Excellent', 'Good', 'Fair', 'Poor', 'Very Poor'];
const fatigueChoices = ['None', 'Mild', 'Moderate', 'Severe'];
const energyChoices = ['Very High', 'High', 'Normal', 'Low', 'Very Low'];
const moodChoices = ['Very Happy', 'Happy', 'Neutral', 'Sad', 'Very Sad', 'Anxious'];
const stressChoices = ['Low', 'Moderate', 'High'];
const appetiteChoices = ['Normal', 'Low', 'Very Low', 'High'];
const symptomChoices = ['Headache', 'Chest Pain', 'Joint Pain', 'Back Pain', 'Leg Pain', 'Arm Pain', 'Abdominal Pain', 'Swelling', 'Fever', 'Cough', 'Shortness of Breath', 'Dizziness', 'Weakness', 'Nausea', 'Vomiting', 'Diarrhoea', 'Constipation', 'Poor Appetite', 'Vision Problems', 'Urination Problems', 'Yellow Eyes', 'Yellow Skin', 'Cold Hands', 'Cold Feet', 'Other Symptoms'];
const painLocations = ['Head', 'Chest', 'Back', 'Abdomen', 'Left Arm', 'Right Arm', 'Legs', 'Joints'];
const mealsOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const moodStickers = ['😊', '🙂', '😐', '😔', '😟', '🫶'];

const initialForm = {
  overallHealth: 'Good',
  painLevel: 4,
  fatigue: 'Mild',
  energyLevel: 'Normal',
  mood: 'Neutral',
  sleepHours: 7,
  sleepInterruptions: 1,
  stressLevel: 'Moderate',
  hydrationRating: 3,
  appetite: 'Normal',
  exerciseCompleted: true,
  medicationTaken: true,
  bodyTemperature: 36.8,
  bloodPressure: '120/80',
  heartRate: 84,
  oxygenSaturation: 98,
  weight: 62,
  painType: 'Throbbing',
  painDuration: 'A few hours',
  painTrigger: 'Dehydration',
  hydrationFeeling: 'Fair',
  excessiveSweating: false,
  vomiting: false,
  diarrhea: false,
  fruitServings: 1,
  vegetableServings: 2,
  waterIntake: 2.5,
  proteinIntake: 'Adequate',
  mentalWellbeing: 'Stable',
  anxiousToday: false,
  depressedToday: false,
  lonelyToday: false,
  hopefulToday: true,
  painAffectedMood: false,
  journalNotes: '',
  moodSticker: '🙂',
  tags: ['daily check-in'],
};

const ScoreRing: React.FC<{ label: string; score: number; color: string }> = ({ label, score, color }) => {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <svg width="74" height="74" viewBox="0 0 80 80" className="-rotate-90">
          <circle cx="40" cy="40" r="30" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="8" fill="none" />
          <circle
            cx="40"
            cy="40"
            r="30"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-sm font-black text-slate-900 dark:text-white">{score}</span>
      </div>
      <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-center">{label}</p>
    </div>
  );
};

export const DailyCheckinModule: React.FC = () => {
  const {
    userProfile,
    dailyCheckins,
    journalEntries,
    addDailyCheckin,
    addJournalEntry,
    waterIntakeLiters,
    waterGoalLiters,
    medications,
  } = useApp();

  const [activeView, setActiveView] = useState<'checkin' | 'journal'>('checkin');
  const [form, setForm] = useState(initialForm);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [painLocationsSelected, setPainLocationsSelected] = useState<string[]>([]);
  const [mealsSelected, setMealsSelected] = useState<string[]>(['Breakfast', 'Lunch']);
  const [journalTags, setJournalTags] = useState<string[]>(['mindset']);
  const [attachments, setAttachments] = useState<string[]>([]);

  const todayKey = new Date().toISOString().split('T')[0];
  const completedToday = dailyCheckins.some((entry) => entry.date === todayKey);
  const latestCheckin = dailyCheckins[0];

  const hydrationReminder = Math.max(0, Number((waterGoalLiters - waterIntakeLiters).toFixed(1)));
  const medicationReminder = medications[0]?.name || 'Hydroxyurea & Folic Acid';

  const summaryScores = useMemo(() => {
    const hydrationScore = Math.min(100, Math.round((form.hydrationRating / 5) * 100));
    const sleepScore = Math.min(100, Math.round((form.sleepHours / 9) * 100));
    const medicationScore = form.medicationTaken ? 95 : 55;
    const painScore = Math.max(10, 100 - (form.painLevel * 8));
    const mentalScore = Math.min(100, 100 - (form.anxiousToday ? 15 : 0) - (form.depressedToday ? 20 : 0) - (form.lonelyToday ? 15 : 0));
    const nutritionScore = Math.min(100, 70 + form.fruitServings * 6 + form.vegetableServings * 4 + (mealsSelected.length ? 8 : 0));
    const healthScore = Math.round((hydrationScore + sleepScore + medicationScore + painScore + mentalScore + nutritionScore) / 6);
    const overallWellness = Math.round((healthScore + hydrationScore + nutritionScore + sleepScore + medicationScore + painScore + mentalScore) / 7);

    return {
      healthScore,
      hydrationScore,
      nutritionScore,
      sleepScore,
      medicationScore,
      painScore,
      mentalWellnessScore: mentalScore,
      overallWellnessScore: overallWellness,
    };
  }, [form]);

  const recommendations = useMemo(() => {
    const items: string[] = [];
    if (form.painLevel >= 6) items.push('Rest today and keep warm fluids close by.');
    if (form.hydrationRating <= 2) items.push('Increase hydration with ORS or clean water throughout the day.');
    if (form.sleepHours < 6) items.push('Protect rest tonight and aim for a consistent sleep window.');
    if (form.anxiousToday || form.depressedToday) items.push('Share how you feel with your caregiver or haematologist if emotions stay heavy.');
    if (!form.medicationTaken) items.push('Take your prescribed medication on schedule unless your clinician advised otherwise.');
    if (items.length === 0) items.push('Keep the hydration streak going and monitor your pain triggers closely.');
    return items;
  }, [form]);

  const streakSummary = useMemo(() => {
    const daysWithCheckins = dailyCheckins.length;
    const currentStreak = dailyCheckins.length > 0 ? Math.min(30, dailyCheckins.length) : 0;
    const lastDate = dailyCheckins[0]?.date || todayKey;
    return { currentStreak, longestStreak: Math.max(currentStreak, 7), daysWithCheckins, lastDate };
  }, [dailyCheckins, todayKey]);

  const toggleSymptom = (value: string) => {
    setSymptoms((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const toggleMeal = (value: string) => {
    setMealsSelected((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const togglePainLocation = (value: string) => {
    setPainLocationsSelected((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const toggleTag = (value: string) => {
    setJournalTags((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const handleAttachmentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const names = Array.from(event.target.files).map((file: File) => file.name);
    setAttachments((prev) => [...prev, ...names]);
  };

  const handleSaveCheckin = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Omit<DailyCheckinEntry, 'id' | 'date'> = {
      ...form,
      symptoms,
      painLocation: painLocationsSelected,
      meals: mealsSelected,
      tags: journalTags,
      moodSticker: form.moodSticker,
      attachments,
      aiSummary: `Daily summary for ${userProfile.name.split(' ')[0]}: pain ${form.painLevel}/10, sleep ${form.sleepHours}h, hydration ${form.hydrationRating}/5.`,
      recommendations,
      scores: summaryScores,
    };

    addDailyCheckin(payload);
    addJournalEntry({
      id: `journal-${Date.now()}`,
      date: todayKey,
      content: form.journalNotes || `Daily check-in completed for ${new Date().toLocaleDateString('en-NG')}.`,
      moodSticker: form.moodSticker,
      tags: journalTags,
      favorite: false,
      attachments,
    });

    setForm(initialForm);
    setSymptoms([]);
    setPainLocationsSelected([]);
    setMealsSelected(['Breakfast', 'Lunch']);
    setAttachments([]);
    setJournalTags(['mindset']);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600 p-5 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-100">
              <Sparkles className="w-4 h-4" /> Daily Check-in for Sickle Cell Warriors
            </div>
            <h3 className="mt-2 text-2xl font-black tracking-tight">{new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening'}, {userProfile.name.split(' ')[0]}</h3>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/90">
              Capture today’s health status in under 3 minutes, review trends, and support safer daily decisions with warm, culturally relevant guidance.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CloudRain className="w-4 h-4" /> Nigeria weather cue
            </div>
            <p className="mt-1 text-sm text-emerald-100">Warm fluids and light layers are a smart move today.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Today’s plan</p>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Start your daily check-in</h4>
            </div>
            <div className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {completedToday ? 'Completed today' : 'Estimated 2–3 mins'}
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Droplets className="w-4 h-4 text-sky-500" /> Hydration reminder</div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{hydrationReminder > 0 ? `${hydrationReminder.toFixed(1)}L left to reach your goal.` : 'You reached your hydration goal. Great work.'}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Pill className="w-4 h-4 text-rose-500" /> Medication reminder</div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{medicationReminder}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><HeartPulse className="w-4 h-4 text-amber-500" /> Daily motivation</div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Small steady steps protect your energy and reduce crisis risk.</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => setActiveView('checkin')} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700">
              {completedToday ? 'Review check-in' : 'Start Daily Check-in'}
            </button>
            <button onClick={() => setActiveView('journal')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              Open wellness journal
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Target className="w-4 h-4 text-emerald-500" /> Streaks & momentum</div>
          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
              <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Current streak</p>
              <p className="text-2xl font-black text-emerald-800 dark:text-emerald-200">{streakSummary.currentStreak} days</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Weekly goal</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{Math.min(7, dailyCheckins.filter((entry) => entry.date >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]).length)}/7</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Last entry</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{streakSummary.lastDate}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSaveCheckin} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Daily check-in</p>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Structured health check</h4>
            </div>
            <div className="flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
              <button type="button" onClick={() => setActiveView('checkin')} className={`rounded-full px-3 py-1 text-sm font-semibold ${activeView === 'checkin' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                Check-in
              </button>
              <button type="button" onClick={() => setActiveView('journal')} className={`rounded-full px-3 py-1 text-sm font-semibold ${activeView === 'journal' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                Journal
              </button>
            </div>
          </div>

          {activeView === 'checkin' ? (
            <div className="space-y-5">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Overall health</label>
                  <select value={form.overallHealth} onChange={(e) => setForm((prev) => ({ ...prev, overallHealth: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    {healthChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                  </select>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain level</label>
                  <input type="range" min="0" max="10" value={form.painLevel} onChange={(e) => setForm((prev) => ({ ...prev, painLevel: Number(e.target.value) }))} className="mt-3 w-full accent-rose-500" />
                  <div className="mt-2 text-sm font-semibold text-rose-600">{form.painLevel}/10</div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Fatigue</label>
                  <select value={form.fatigue} onChange={(e) => setForm((prev) => ({ ...prev, fatigue: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    {fatigueChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                  </select>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Energy level</label>
                  <select value={form.energyLevel} onChange={(e) => setForm((prev) => ({ ...prev, energyLevel: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    {energyChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mood</label>
                  <select value={form.mood} onChange={(e) => setForm((prev) => ({ ...prev, mood: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    {moodChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                  </select>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Sleep quality</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <input type="number" min="0" max="12" value={form.sleepHours} onChange={(e) => setForm((prev) => ({ ...prev, sleepHours: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Hours" />
                    <input type="number" min="0" max="10" value={form.sleepInterruptions} onChange={(e) => setForm((prev) => ({ ...prev, sleepInterruptions: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Interruptions" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Symptoms checklist</label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {symptomChoices.map((symptom) => {
                    const active = symptoms.includes(symptom);
                    return (
                      <button type="button" key={symptom} onClick={() => toggleSymptom(symptom)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-teal-500 bg-teal-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain locations</label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {painLocations.map((location) => {
                      const active = painLocationsSelected.includes(location);
                      return (
                        <button type="button" key={location} onClick={() => togglePainLocation(location)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-rose-500 bg-rose-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                          {location}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain details</label>
                  <div className="mt-2 grid gap-2">
                    <select value={form.painType} onChange={(e) => setForm((prev) => ({ ...prev, painType: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                      {['Sharp', 'Burning', 'Throbbing', 'Stabbing', 'Cramping'].map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <input value={form.painDuration} onChange={(e) => setForm((prev) => ({ ...prev, painDuration: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Pain duration" />
                    <input value={form.painTrigger} onChange={(e) => setForm((prev) => ({ ...prev, painTrigger: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Trigger" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Hydration check</label>
                  <div className="mt-2 grid gap-2">
                    <select value={form.hydrationFeeling} onChange={(e) => setForm((prev) => ({ ...prev, hydrationFeeling: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                      {['Well hydrated', 'Fair', 'Dry', 'Very dry'].map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    <input type="number" min="0" max="5" value={form.hydrationRating} onChange={(e) => setForm((prev) => ({ ...prev, hydrationRating: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Hydration rating (1-5)" />
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.excessiveSweating} onChange={(e) => setForm((prev) => ({ ...prev, excessiveSweating: e.target.checked }))} /> Excessive sweating</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.vomiting} onChange={(e) => setForm((prev) => ({ ...prev, vomiting: e.target.checked }))} /> Vomiting</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.diarrhea} onChange={(e) => setForm((prev) => ({ ...prev, diarrhea: e.target.checked }))} /> Diarrhoea</label>
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nutrition check</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {mealsOptions.map((meal) => {
                      const active = mealsSelected.includes(meal);
                      return (
                        <button type="button" key={meal} onClick={() => toggleMeal(meal)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                          {meal}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <input type="number" min="0" max="5" value={form.fruitServings} onChange={(e) => setForm((prev) => ({ ...prev, fruitServings: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Fruit servings" />
                    <input type="number" min="0" max="5" value={form.vegetableServings} onChange={(e) => setForm((prev) => ({ ...prev, vegetableServings: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Veg servings" />
                  </div>
                  <input type="number" min="0" max="5" value={form.waterIntake} onChange={(e) => setForm((prev) => ({ ...prev, waterIntake: Number(e.target.value) }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Water intake (L)" />
                  <input value={form.proteinIntake} onChange={(e) => setForm((prev) => ({ ...prev, proteinIntake: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Protein intake" />
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mental wellbeing</label>
                  <div className="mt-2 grid gap-2">
                    <select value={form.mentalWellbeing} onChange={(e) => setForm((prev) => ({ ...prev, mentalWellbeing: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                      {['Stable', 'Anxious', 'Low mood', 'Overwhelmed'].map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.anxiousToday} onChange={(e) => setForm((prev) => ({ ...prev, anxiousToday: e.target.checked }))} /> Felt anxious today</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.depressedToday} onChange={(e) => setForm((prev) => ({ ...prev, depressedToday: e.target.checked }))} /> Felt depressed</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.lonelyToday} onChange={(e) => setForm((prev) => ({ ...prev, lonelyToday: e.target.checked }))} /> Felt lonely</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.hopefulToday} onChange={(e) => setForm((prev) => ({ ...prev, hopefulToday: e.target.checked }))} /> Felt hopeful</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" checked={form.painAffectedMood} onChange={(e) => setForm((prev) => ({ ...prev, painAffectedMood: e.target.checked }))} /> Pain affected my mood</label>
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Vitals snapshot</label>
                  <div className="mt-2 grid gap-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={form.bodyTemperature} onChange={(e) => setForm((prev) => ({ ...prev, bodyTemperature: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Temp °C" />
                      <input value={form.bloodPressure} onChange={(e) => setForm((prev) => ({ ...prev, bloodPressure: e.target.value }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="BP" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={form.heartRate} onChange={(e) => setForm((prev) => ({ ...prev, heartRate: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Heart rate" />
                      <input type="number" value={form.oxygenSaturation} onChange={(e) => setForm((prev) => ({ ...prev, oxygenSaturation: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="SpO₂" />
                    </div>
                    <input type="number" value={form.weight} onChange={(e) => setForm((prev) => ({ ...prev, weight: Number(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Weight (optional)" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><BookOpen className="w-4 h-4 text-teal-500" /> Journal note</div>
                <textarea value={form.journalNotes} onChange={(e) => setForm((prev) => ({ ...prev, journalNotes: e.target.value }))} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Add a quick note for your caregiver or doctor. The note can highlight pain triggers, mood, or symptoms." />
                <div className="mt-3 flex flex-wrap gap-2">
                  {journalTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-300">#{tag}</span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['mindset', 'pain', 'hydration', 'meds', 'doctor'].map((tag) => (
                    <button type="button" key={tag} onClick={() => toggleTag(tag)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${journalTags.includes(tag) ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                      #{tag}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <Upload className="w-4 h-4" /> Attach files
                    <input type="file" multiple className="hidden" onChange={handleAttachmentChange} />
                  </label>
                  <select value={form.moodSticker} onChange={(e) => setForm((prev) => ({ ...prev, moodSticker: e.target.value }))} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                    {moodStickers.map((sticker) => <option key={sticker} value={sticker}>{sticker}</option>)}
                  </select>
                </div>
                {attachments.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{attachments.map((file) => <span key={file} className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{file}</span>)}</div>}
              </div>

              <button type="submit" className="w-full rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700">
                Save daily check-in & journal note
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Brain className="w-4 h-4 text-violet-500" /> Wellness journal</div>
                <textarea value={form.journalNotes} onChange={(e) => setForm((prev) => ({ ...prev, journalNotes: e.target.value }))} rows={5} className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Write freely about your body, feelings, and the little wins from today." />
                <div className="mt-3 flex flex-wrap gap-2">
                  {['hope', 'pain', 'caregiver', 'doctor', 'family'].map((tag) => (
                    <button type="button" key={tag} onClick={() => toggleTag(tag)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${journalTags.includes(tag) ? 'border-violet-500 bg-violet-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><ActivitySquare className="w-4 h-4 text-cyan-500" /> Recent entries</div>
                <div className="mt-3 space-y-2">
                  {journalEntries.slice(0, 3).map((entry) => (
                    <div key={entry.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{entry.date}</span>
                        <span className="text-xs text-slate-500">{entry.moodSticker}</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">{entry.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Activity className="w-4 h-4 text-teal-500" /> Daily score</div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
              <ScoreRing label="Health" score={summaryScores.healthScore} color="#0f766e" />
              <ScoreRing label="Hydration" score={summaryScores.hydrationScore} color="#0284c7" />
              <ScoreRing label="Sleep" score={summaryScores.sleepScore} color="#8b5cf6" />
              <ScoreRing label="Mental" score={summaryScores.mentalWellnessScore} color="#f59e0b" />
            </div>
            <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              Overall wellness score: {summaryScores.overallWellnessScore}/100
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Sparkles className="w-4 h-4 text-amber-500" /> AI analysis</div>
            <div className="mt-3 space-y-2">
              {recommendations.map((item) => (
                <div key={item} className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {item}
                </div>
              ))}
            </div>
          </div>

          {latestCheckin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><MoonStar className="w-4 h-4 text-sky-500" /> Latest check-in</div>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <span>Overall health</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{latestCheckin.overallHealth}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <span>Pain</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{latestCheckin.painLevel}/10</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <span>Hydration</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{latestCheckin.hydrationRating}/5</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
