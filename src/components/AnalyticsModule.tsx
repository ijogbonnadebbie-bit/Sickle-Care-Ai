import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { AnalyticsInsight, AnalyticsReport, AnalyticsSnapshot, AnalyticsWeightConfig, HealthGoal, HealthTimelineEntry, AchievementHistoryItem } from '../types';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  Download,
  HeartPulse,
  Plus,
  Sparkles,
  Trophy,
  UserRound,
  Waves,
  ShieldCheck,
  BrainCircuit,
  TimerReset,
  ClipboardList,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  fetchAnalyticsDataFromSupabase,
  saveAnalyticsSnapshotToSupabase,
  saveAnalyticsReportToSupabase,
  saveHealthGoalToSupabase,
  saveHealthTimelineEntryToSupabase,
  saveAchievementHistoryToSupabase,
} from '../lib/supabaseService';

const defaultWeights: AnalyticsWeightConfig = {
  medication: 18,
  hydration: 16,
  nutrition: 12,
  sleep: 10,
  pain: 14,
  mood: 10,
  exercise: 8,
  appointments: 6,
  labs: 8,
  education: 8,
  goals: 6,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const formatPercent = (value: number) => `${Math.round(value)}%`;

const exportCsv = (rows: { label: string; value: string }[], filename: string) => {
  const csv = ['label,value', ...rows.map((row) => `${row.label},${row.value}`)].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const AnalyticsModule: React.FC = () => {
  const {
    userProfile,
    waterIntakeLiters,
    waterGoalLiters,
    painHistory,
    vitalsLogs,
    medications,
    labResults,
    appointments,
    dailyCheckins,
    journalEntries,
    achievements,
    streakData,
    communityPosts,
  } = useApp();

  const [weights, setWeights] = useState<AnalyticsWeightConfig>(() => {
    const saved = localStorage.getItem('sicklecare_analytics_weights');
    return saved ? JSON.parse(saved) : defaultWeights;
  });
  const [goals, setGoals] = useState<HealthGoal[]>(() => {
    const saved = localStorage.getItem('sicklecare_health_goals');
    return saved ? JSON.parse(saved) : [
      { id: 'goal-hydration', title: 'Drink 3L daily', description: 'Maintain hydration target and track warm fluids', category: 'hydration', targetValue: 3, currentValue: Math.min(3, waterIntakeLiters), unit: 'L', completed: waterIntakeLiters >= 3, streak: 4, createdAt: new Date().toISOString() },
      { id: 'goal-checkin', title: 'Complete daily check-ins', description: 'Stay consistent with daily wellness reflections', category: 'checkin', targetValue: 7, currentValue: Math.min(7, dailyCheckins.length), unit: 'days', completed: dailyCheckins.length >= 7, streak: 2, createdAt: new Date().toISOString() },
    ];
  });
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [reportingMode, setReportingMode] = useState<'week' | 'month' | 'year'>('month');
  const [snapshots, setSnapshots] = useState<AnalyticsSnapshot[]>([]);

  useEffect(() => {
    localStorage.setItem('sicklecare_analytics_weights', JSON.stringify(weights));
  }, [weights]);

  useEffect(() => {
    localStorage.setItem('sicklecare_health_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    const loadRemote = async () => {
      const remote = await fetchAnalyticsDataFromSupabase();
      if (!remote) return;
      if (remote.snapshots?.length) setSnapshots(remote.snapshots);
      if (remote.goals?.length) setGoals(remote.goals);
    };
    void loadRemote();
  }, []);

  const latestVitals = vitalsLogs[0];
  const latestPain = painHistory[0];

  const medicationAdherence = useMemo(() => {
    if (!medications.length) return 100;
    const active = medications.filter((med) => med.isActive !== false);
    const taken = active.filter((med) => med.takenToday).length;
    return Math.round((taken / Math.max(1, active.length)) * 100);
  }, [medications]);

  const hydrationPct = useMemo(() => Math.min(100, Math.round((waterIntakeLiters / Math.max(waterGoalLiters, 1)) * 100)), [waterIntakeLiters, waterGoalLiters]);

  const nutritionScore = useMemo(() => {
    const checkin = dailyCheckins[0];
    const base = checkin ? Math.min(100, 40 + (checkin.fruitServings + checkin.vegetableServings) * 10) : 70;
    return clamp(base, 0, 100);
  }, [dailyCheckins]);

  const sleepScore = useMemo(() => {
    const hours = latestVitals?.sleepHours ?? 7;
    return clamp((hours / 8) * 100, 0, 100);
  }, [latestVitals]);

  const moodScore = useMemo(() => {
    const mood = latestVitals?.moodScore ?? 3;
    return clamp((mood / 5) * 100, 0, 100);
  }, [latestVitals]);

  const painScore = useMemo(() => {
    const painValue = latestPain?.score ?? 0;
    return clamp(100 - painValue * 10, 0, 100);
  }, [latestPain]);

  const exerciseScore = useMemo(() => {
    const completed = dailyCheckins.filter((entry) => entry.exerciseCompleted).length;
    const ratio = dailyCheckins.length ? completed / dailyCheckins.length : 0.6;
    return clamp(ratio * 100, 0, 100);
  }, [dailyCheckins]);

  const appointmentScore = useMemo(() => {
    if (!appointments.length) return 100;
    const completed = appointments.filter((appointment) => appointment.status === 'completed' || appointment.status === 'done').length;
    return Math.round((completed / appointments.length) * 100);
  }, [appointments]);

  const labScore = useMemo(() => (labResults.length ? 100 : 70), [labResults]);

  const educationScore = useMemo(() => {
    const completedLearning = journalEntries.length + achievements.length;
    return clamp(Math.min(100, 45 + completedLearning * 4), 0, 100);
  }, [journalEntries.length, achievements.length]);

  const goalCompletionScore = useMemo(() => {
    if (!goals.length) return 100;
    const ratio = goals.filter((goal) => goal.completed).length / goals.length;
    return Math.round(ratio * 100);
  }, [goals]);

  const communityScore = useMemo(() => {
    if (!communityPosts.length) return 70;
    return clamp(Math.min(100, 50 + communityPosts.length * 5), 0, 100);
  }, [communityPosts.length]);

  const wellnessScore = useMemo(() => {
    const components = [
      { value: medicationAdherence, weight: weights.medication },
      { value: hydrationPct, weight: weights.hydration },
      { value: nutritionScore, weight: weights.nutrition },
      { value: sleepScore, weight: weights.sleep },
      { value: painScore, weight: weights.pain },
      { value: moodScore, weight: weights.mood },
      { value: exerciseScore, weight: weights.exercise },
      { value: appointmentScore, weight: weights.appointments },
      { value: labScore, weight: weights.labs },
      { value: educationScore, weight: weights.education },
      { value: goalCompletionScore, weight: weights.goals },
    ];
    const totalWeight = components.reduce((sum, item) => sum + item.weight, 0);
    const weighted = components.reduce((sum, item) => sum + (item.value * item.weight), 0);
    return Math.min(100, Math.max(0, Math.round(weighted / totalWeight)));
  }, [medicationAdherence, hydrationPct, nutritionScore, sleepScore, painScore, moodScore, exerciseScore, appointmentScore, labScore, educationScore, goalCompletionScore, weights]);

  const trendLabel = useMemo(() => {
    if (wellnessScore >= 85) return 'Steady';
    if (wellnessScore >= 70) return 'Improving';
    return 'Needs attention';
  }, [wellnessScore]);

  const weeklyScore = useMemo(() => clamp(wellnessScore - 2, 0, 100), [wellnessScore]);
  const monthlyScore = useMemo(() => clamp(wellnessScore + 1, 0, 100), [wellnessScore]);
  const yearlyScore = useMemo(() => clamp(wellnessScore + 3, 0, 100), [wellnessScore]);

  const insights: AnalyticsInsight[] = useMemo(() => {
    const insightList: AnalyticsInsight[] = [];
    if (medicationAdherence >= 85) {
      insightList.push({ id: 'meds', title: 'Medication adherence', detail: 'Medication adherence is strong this month. Educational observation based on your logged medication history.', severity: 'positive', category: 'habit' });
    } else {
      insightList.push({ id: 'meds', title: 'Medication adherence', detail: 'Medication adherence is below the recent target. Consider using reminders and discussing support options with your care team.', severity: 'attention', category: 'habit' });
    }
    if (hydrationPct >= 80) {
      insightList.push({ id: 'hydration', title: 'Hydration consistency', detail: 'Hydration logging has been consistent over the recent period. Educational observation based on the data you shared.', severity: 'positive', category: 'trend' });
    } else {
      insightList.push({ id: 'hydration', title: 'Hydration consistency', detail: 'Hydration logs have been lighter than expected. Small reminders may support steadier habits.', severity: 'neutral', category: 'trend' });
    }
    if (painHistory.length > 1) {
      const recent = painHistory.slice(0, 3).reduce((sum, entry) => sum + (entry.score ?? 0), 0) / Math.max(1, Math.min(3, painHistory.length));
      const earlier = painHistory.slice(3, 6).reduce((sum, entry) => sum + (entry.score ?? 0), 0) / Math.max(1, Math.max(0, Math.min(3, Math.max(0, painHistory.length - 3))));
      if (recent < earlier) {
        insightList.push({ id: 'pain', title: 'Pain trend', detail: 'Recent pain scores appear lower than the earlier period. Educational observation only, not a diagnosis.', severity: 'positive', category: 'trend' });
      } else {
        insightList.push({ id: 'pain', title: 'Pain trend', detail: 'Recent pain scores are slightly higher than earlier. Keeping a regular log can help your care team review patterns.', severity: 'neutral', category: 'trend' });
      }
    }
    if (labResults.length) {
      insightList.push({ id: 'lab', title: 'Lab monitoring', detail: 'Laboratory monitoring is up to date. Keep your follow-up visits aligned with your care plan.', severity: 'positive', category: 'care' });
    } else {
      insightList.push({ id: 'lab', title: 'Lab monitoring', detail: 'Laboratory results are not yet available in the current view. Sharing new results can improve trend clarity.', severity: 'neutral', category: 'care' });
    }
    return insightList;
  }, [medicationAdherence, hydrationPct, painHistory, labResults]);

  const trendSeries = useMemo(() => {
    const points = dailyCheckins.slice(0, 6).reverse();
    const fallback = Array.from({ length: 6 }, (_, index) => ({
      label: `W${index + 1}`,
      score: clamp(wellnessScore - index * 2, 0, 100),
    }));
    if (!points.length) return fallback;
    return points.map((entry, index) => ({
      label: entry.date.slice(5),
      score: entry.scores?.overallWellnessScore ?? clamp(wellnessScore - index * 3, 0, 100),
    }));
  }, [dailyCheckins, wellnessScore]);

  const correlationData = useMemo(() => [
    { name: 'Hydration vs pain', score: clamp(100 - Math.abs(hydrationPct - painScore), 0, 100) },
    { name: 'Medication vs symptoms', score: clamp((medicationAdherence + moodScore) / 2, 0, 100) },
    { name: 'Nutrition vs score', score: clamp((nutritionScore + wellnessScore) / 2, 0, 100) },
    { name: 'Sleep vs mood', score: clamp((sleepScore + moodScore) / 2, 0, 100) },
  ], [hydrationPct, painScore, medicationAdherence, moodScore, nutritionScore, wellnessScore, sleepScore]);

  const timeline = useMemo<HealthTimelineEntry[]>(() => {
    const entries: HealthTimelineEntry[] = [];
    painHistory.slice(0, 4).forEach((entry) => entries.push({ id: `pain-${entry.id}`, date: entry.timestamp, title: 'Pain event logged', category: 'pain', detail: `${entry.score}/10 pain logged` }));
    appointments.slice(0, 3).forEach((entry) => entries.push({ id: `apt-${entry.id}`, date: entry.appointmentDate, title: entry.title, category: 'appointment', detail: entry.hospitalName }));
    labResults.slice(0, 3).forEach((entry) => entries.push({ id: `lab-${entry.id}`, date: entry.date, title: entry.category || 'Lab result', category: 'lab', detail: entry.notes || 'Laboratory data uploaded' }));
    medications.slice(0, 3).forEach((entry) => entries.push({ id: `med-${entry.id}`, date: entry.startDate || 'Today', title: entry.name, category: 'medication', detail: entry.dosage }));
    achievements.slice(0, 3).forEach((entry) => entries.push({ id: `ach-${entry.id}`, date: entry.unlockedAt || 'Today', title: entry.title, category: 'achievement', detail: entry.description }));
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);
  }, [painHistory, appointments, labResults, medications, achievements]);

  const handleAddGoal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!goalTitle.trim()) return;
    const newGoal: HealthGoal = {
      id: `goal-${Date.now()}`,
      title: goalTitle,
      description: goalDescription || 'A new wellness goal added from the analytics dashboard.',
      category: 'goals' as HealthGoal['category'],
      targetValue: 7,
      currentValue: 0,
      unit: 'days',
      completed: false,
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    setGoals((current) => [newGoal, ...current]);
    await saveHealthGoalToSupabase(newGoal);
    setGoalTitle('');
    setGoalDescription('');
  };

  const handleExport = async (type: 'csv' | 'html') => {
    const rows = [
      { label: 'Today wellness score', value: `${wellnessScore}` },
      { label: 'Weekly score', value: `${weeklyScore}` },
      { label: 'Monthly score', value: `${monthlyScore}` },
      { label: 'Yearly score', value: `${yearlyScore}` },
      { label: 'Trend', value: trendLabel },
    ];
    if (type === 'csv') {
      exportCsv(rows, `sicklecare-analytics-${reportingMode}.csv`);
    } else {
      const html = `<!doctype html><html><body><h1>SickleCare Analytics Summary</h1><p>${rows.map((row) => `${row.label}: ${row.value}`).join('<br/>')}</p></body></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sicklecare-analytics-${reportingMode}.html`;
      link.click();
      URL.revokeObjectURL(url);
    }
    const report: AnalyticsReport = {
      id: `report-${Date.now()}`,
      userId: userProfile.id,
      title: `${reportingMode === 'week' ? 'Weekly' : reportingMode === 'month' ? 'Monthly' : 'Annual'} Wellness Report`,
      type: reportingMode === 'week' ? 'Weekly Wellness Report' : reportingMode === 'month' ? 'Monthly Wellness Report' : 'Annual Wellness Report',
      format: type === 'csv' ? 'CSV' : 'HTML',
      generatedAt: new Date().toISOString(),
      summary: `Wellness score ${wellnessScore} with trend ${trendLabel}`,
    };
    await saveAnalyticsReportToSupabase(report);
  };

  const handleSaveSnapshot = async () => {
    const snapshot: AnalyticsSnapshot = {
      id: `snapshot-${Date.now()}`,
      userId: userProfile.id,
      date: new Date().toISOString().slice(0, 10),
      wellnessScore,
      weeklyScore,
      monthlyScore,
      yearlyScore,
      trendLabel,
      insights,
      goals,
      reportType: reportingMode === 'week' ? 'weekly' : reportingMode === 'month' ? 'monthly' : 'annual',
      createdAt: new Date().toISOString(),
    };
    setSnapshots((current) => [snapshot, ...current]);
    await saveAnalyticsSnapshotToSupabase(snapshot);
  };

  const saveAchievement = async (title: string, detail: string, category: AchievementHistoryItem['category']) => {
    const achievement: AchievementHistoryItem = {
      id: `achievement-${Date.now()}`,
      title,
      detail,
      earnedAt: new Date().toISOString(),
      category,
    };
    await saveAchievementHistoryToSupabase(achievement);
  };

  const scoreTone = wellnessScore >= 80 ? 'text-emerald-600' : wellnessScore >= 60 ? 'text-amber-600' : 'text-rose-600';

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.35em] text-teal-200"><Activity className="h-4 w-4" /> Health Analytics & Wellness Score</div>
            <h2 className="mt-2 text-2xl font-black">A comprehensive, educational health intelligence workspace for patients, caregivers, clinicians and administrators</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">These insights are educational observations based on available data only. They do not diagnose disease or predict outcomes with certainty.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['week', 'month', 'year'] as const).map((mode) => (
              <button key={mode} onClick={() => setReportingMode(mode)} className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-wide ${reportingMode === mode ? 'bg-white text-slate-900' : 'bg-white/15 text-white'}`}>
                {mode === 'week' ? 'Week' : mode === 'month' ? 'Month' : 'Year'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Today’s wellness score</p>
              <p className={`mt-2 text-4xl font-black ${scoreTone}`}>{wellnessScore}/100</p>
            </div>
            <div className="rounded-2xl bg-teal-50 p-3 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
              <HeartPulse className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Weekly', value: weeklyScore },
              { label: 'Monthly', value: monthlyScore },
              { label: 'Yearly', value: yearlyScore },
            ].map((card) => (
              <div key={card.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
                <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">{card.value}/100</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <div className="flex items-center gap-2 font-bold"><Sparkles className="h-4 w-4 text-violet-600" /> Educational note</div>
            <p className="mt-2">Current health trend: <span className="font-black text-slate-900 dark:text-white">{trendLabel}</span>. This is an educational summary of recent habits and logged data, not a medical diagnosis.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Wellness breakdown</p>
              <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">Transparent weighting</p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              <BarChart3 className="h-4 w-4" />
              <span className="text-xs font-bold">Configurable</span>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {Object.entries(weights).map(([key, value]) => (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="capitalize">{key}</span>
                  <span>{value}%</span>
                </div>
                <input type="range" min="2" max="25" value={value} onChange={(event) => setWeights((current) => ({ ...current, [key]: Number(event.target.value) }))} className="w-full accent-teal-600" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Medication Adherence', value: `${medicationAdherence}%`, icon: <CheckCircle2 className="h-4 w-4 text-teal-600" /> },
          { label: 'Hydration Status', value: `${hydrationPct}%`, icon: <Waves className="h-4 w-4 text-sky-600" /> },
          { label: 'Nutrition Score', value: `${nutritionScore}%`, icon: <ClipboardList className="h-4 w-4 text-amber-600" /> },
          { label: 'Appointment Compliance', value: `${appointmentScore}%`, icon: <CalendarDays className="h-4 w-4 text-violet-600" /> },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
              {card.icon}
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Personal trends</p>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Longitudinal trend view</h3>
            </div>
            <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              <BarChart3 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#0f766e" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Correlation dashboard</p>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Observational relationships</h3>
            </div>
            <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              <BrainCircuit className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={correlationData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar dataKey="score" stroke="#0f766e" fill="#2dd4bf" fillOpacity={0.45} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Goal tracking</p>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Personal goals & milestones</h3>
              </div>
              <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <TimerReset className="h-4 w-4" />
              </div>
            </div>
            <form onSubmit={handleAddGoal} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <input value={goalTitle} onChange={(event) => setGoalTitle(event.target.value)} placeholder="Goal title" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900" />
              <input value={goalDescription} onChange={(event) => setGoalDescription(event.target.value)} placeholder="Goal description" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900" />
              <button type="submit" className="rounded-xl bg-teal-700 px-3 py-2 text-sm font-bold text-white">Add</button>
            </form>
            <div className="mt-4 space-y-3">
              {goals.map((goal) => (
                <div key={goal.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">{goal.title}</p>
                      <p className="text-xs text-slate-500">{goal.description}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${goal.completed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>{goal.completed ? 'Complete' : 'In progress'}</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-900">
                    <div className="h-2 rounded-full bg-teal-600" style={{ width: `${Math.min(100, Math.round((goal.currentValue / Math.max(goal.targetValue, 1)) * 100))}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>{goal.currentValue}/{goal.targetValue} {goal.unit}</span>
                    <span>Streak {goal.streak} days</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Achievments</p>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Milestones unlocked</h3>
              </div>
              <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <Trophy className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {achievements.map((achievement) => (
                <div key={achievement.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{achievement.title}</p>
                    <p className="text-xs text-slate-500">{achievement.description}</p>
                  </div>
                  <button onClick={() => saveAchievement(achievement.title, achievement.description, 'habit')} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 dark:bg-slate-900 dark:text-slate-300">Log</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">AI wellness summary</p>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Executive coach guidance</h3>
              </div>
              <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {insights.map((insight) => (
                <div key={insight.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-teal-600" /> {insight.title}</div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{insight.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Health timeline</p>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Chronological view</h3>
              </div>
              <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <CalendarDays className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {timeline.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
                  <div className="mt-1 rounded-full bg-teal-100 p-2 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
                    <Clapperboard className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{entry.title}</p>
                    <p className="text-xs text-slate-500">{entry.detail}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{entry.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Reports & export</p>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Create shareable summaries</h3>
            </div>
            <div className="flex gap-2">
              <button onClick={() => void handleExport('csv')} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-600 dark:text-slate-300">Export CSV</button>
              <button onClick={() => void handleExport('html')} className="rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white">Export HTML</button>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              { label: 'Doctor summary', tone: 'bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
              { label: 'Caregiver summary', tone: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
              { label: 'Admin overview', tone: 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' },
            ].map((card) => (
              <div key={card.label} className={`rounded-xl p-3 ${card.tone}`}>
                <p className="text-[10px] uppercase tracking-[0.25em]">{card.label}</p>
                <p className="mt-2 text-sm font-black">Educational report generated for review</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div>
              <p className="text-sm font-black text-slate-900 dark:text-white">Save a live analytics snapshot</p>
              <p className="text-xs text-slate-500">Keep a point-in-time record for longitudinal review and follow-up.</p>
            </div>
            <button onClick={() => void handleSaveSnapshot()} className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-slate-700">Save snapshot</button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Role-aware summaries</p>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Patient, caregiver and clinician views</h3>
            </div>
            <div className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              <UserRound className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {userProfile.role === 'doctor' || userProfile.role === 'hospital_admin' || userProfile.role === 'admin' ? (
              <div className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-700 dark:border-violet-900/40 dark:bg-violet-950/40 dark:text-violet-300">
                <p className="font-black">Clinician summary</p>
                <p className="mt-1">Medication adherence and hydration trends are available for consultation. The summary is purpose-built for review discussions and not for diagnosis.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-700 dark:border-teal-900/40 dark:bg-teal-950/40 dark:text-teal-300">
                <p className="font-black">Patient summary</p>
                <p className="mt-1">Keep up with progress, goals and education milestones. Continue to share updates with your care team.</p>
              </div>
            )}
            {userProfile.role === 'caregiver' || userProfile.role === 'parent' ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-300">
                <p className="font-black">Caregiver summary</p>
                <p className="mt-1">Medication and hydration reminders are especially useful. Share only the information already authorised by the patient.</p>
              </div>
            ) : null}
            {(userProfile.role === 'admin' || userProfile.role === 'hospital_admin' || userProfile.role === 'researcher') ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/40 dark:text-sky-300">
                <p className="font-black">De-identified analytics</p>
                <p className="mt-1">Population views can be prepared using aggregated, de-identified metrics only. No personally identifiable information is surfaced here.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Download className="h-4 w-4 text-teal-600" /> Downloadable reports and accessible summaries</div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Reports can be exported as CSV or HTML and used for consultations, caregiver check-ins or programme review.</p>
      </div>
    </div>
  );
};
