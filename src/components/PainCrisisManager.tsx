import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertTriangle,
  Activity,
  Bandage,
  CalendarDays,
  Clock3,
  Droplets,
  HeartPulse,
  Hospital,
  MoonStar,
  Pill,
  Plus,
  ShieldAlert,
  Sparkles,
  SunMedium,
  Waves,
} from 'lucide-react';

const bodyLocations = [
  'Head',
  'Neck',
  'Chest',
  'Upper Back',
  'Lower Back',
  'Shoulders',
  'Upper Arms',
  'Forearms',
  'Hands',
  'Fingers',
  'Abdomen',
  'Hips',
  'Pelvis',
  'Thighs',
  'Knees',
  'Calves',
  'Ankles',
  'Feet',
  'Toes',
];

const painTypes = ['Sharp', 'Burning', 'Throbbing', 'Stabbing', 'Cramping', 'Aching', 'Pressure', 'Other'];
const painCharacteristics = ['Constant', 'Intermittent', 'Radiating', 'Moving Pain', 'Swelling', 'Tenderness', 'Warmth', 'Cold Sensitivity', 'Numbness', 'Tingling'];
const triggerOptions = ['Cold Weather', 'Rain', 'Heat', 'Poor Hydration', 'Exercise', 'Emotional Stress', 'Infection', 'Poor Sleep', 'Travel', 'Menstruation', 'Alcohol', 'Smoking', 'Missed Medication', 'Unknown'];
const symptomOptions = ['Chest Pain', 'Difficulty Breathing', 'Fever', 'Headache', 'Dizziness', 'Vomiting', 'Nausea', 'Weakness', 'Vision Problems', 'Speech Problems', 'Confusion', 'Persistent Erection', 'Blood in Urine', 'Cough', 'Leg Swelling', 'Yellow Eyes', 'Other'];
const homeManagementOptions = ['Water Intake', 'Medication Taken', 'Rest', 'Warm Compress', 'Breathing Exercises', 'Walking', 'Massage', 'Other Relief Methods'];

export const PainCrisisManager: React.FC = () => {
  const { painHistory, addPainEntry, setActiveTab, addNotification, triggerEmergencySOS, userProfile } = useApp();
  const [painScore, setPainScore] = useState(6);
  const [severity, setSeverity] = useState<'None' | 'Mild' | 'Moderate' | 'Severe' | 'Extreme'>('Moderate');
  const [painType, setPainType] = useState('Throbbing');
  const [duration, setDuration] = useState('Several hours');
  const [frequency, setFrequency] = useState('Recurring');
  const [locations, setLocations] = useState<string[]>(['Lower Back']);
  const [characteristics, setCharacteristics] = useState<string[]>(['Constant']);
  const [triggers, setTriggers] = useState<string[]>(['Poor Hydration']);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [homeManagement, setHomeManagement] = useState<string[]>(['Water Intake', 'Rest']);
  const [notes, setNotes] = useState('');
  const [medicationName, setMedicationName] = useState('Paracetamol');
  const [medicationDose, setMedicationDose] = useState('1g');
  const [painBeforeMedication, setPainBeforeMedication] = useState(7);
  const [painAfterMedication, setPainAfterMedication] = useState(4);
  const [sideEffects, setSideEffects] = useState('');
  const [needAdditionalMedication, setNeedAdditionalMedication] = useState(false);
  const [timeUntilRelief, setTimeUntilRelief] = useState('2 hours');
  const [reliefScore, setReliefScore] = useState(6);
  const [hospitalName, setHospitalName] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [showEmergency, setShowEmergency] = useState(false);

  const emergencySymptoms = ['Chest Pain', 'Difficulty Breathing', 'Fever', 'Speech Problems', 'Confusion', 'Persistent Erection', 'Vision Problems'];
  const hasEmergencySymptoms = symptoms.some((item) => emergencySymptoms.includes(item));

  const analysis = useMemo(() => {
    let summary = 'Your pain log is building a useful trend map.';
    if (triggers.includes('Poor Hydration')) summary = 'Hydration is likely contributing. Keep warm fluids close at hand.';
    if (triggers.includes('Cold Weather') || triggers.includes('Rain')) summary = 'Cold exposure appears to be a likely trigger. Warmth and rest are important.';
    if (painScore >= 8) summary = 'This episode is intense. Consider urgent follow-up if symptoms continue or worsen.';
    return summary;
  }, [painScore, triggers]);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const emergencyFlag = hasEmergencySymptoms || painScore >= 8 || symptoms.includes('Chest Pain') || symptoms.includes('Difficulty Breathing');
    addPainEntry({
      score: painScore,
      severity,
      painType: painType as any,
      duration,
      frequency: frequency as any,
      locations,
      characteristics,
      triggers,
      symptoms,
      interventions: homeManagement,
      medicationName,
      medicationDose,
      medicationTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      painBeforeMedication,
      painAfterMedication,
      medicationEffectiveness: painBeforeMedication > painAfterMedication ? 'Helpful' : 'Mixed',
      sideEffects,
      needAdditionalMedication,
      homeManagement,
      reliefScore,
      timeUntilRelief,
      hospitalName,
      diagnosis,
      doctorNotes,
      emergencyFlag,
      notes,
    });
    if (emergencyFlag) {
      addNotification({
        title: '🚨 Emergency symptoms flagged',
        message: 'This may require urgent medical assessment. Contact emergency services or your healthcare provider immediately.',
        type: 'emergency',
        priority: 'urgent',
      });
      triggerEmergencySOS();
    }
    setShowEmergency(emergencyFlag);
  };

  return (
    <div className="space-y-5 pb-16">
      <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-600 via-amber-500 to-orange-500 p-5 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-100">
              <ShieldAlert className="w-4 h-4" /> Pain Crisis Manager
            </div>
            <h3 className="mt-2 text-2xl font-black">Quickly log a pain crisis and protect your next steps.</h3>
            <p className="mt-2 max-w-2xl text-sm text-rose-50/90">Built for Sickle Cell warriors in Nigeria, with emergency guidance, trend tracking, and caregiver-friendly summaries.</p>
          </div>
          <button
            onClick={() => setShowEmergency(true)}
            className="rounded-2xl bg-white/15 px-4 py-3 text-left text-sm font-semibold backdrop-blur-sm"
          >
            <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> I am having a Pain Crisis</div>
            <div className="mt-2 text-xs text-rose-100">One-handed, large controls, emergency-ready</div>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Pain assessment</p>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Record the crisis</h4>
            </div>
            {showEmergency && <div className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">Emergency workflow active</div>}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain score (0-10)</label>
              <input type="range" min="0" max="10" value={painScore} onChange={(e) => setPainScore(Number(e.target.value))} className="mt-3 w-full accent-rose-500" />
              <div className="mt-2 text-sm font-semibold text-rose-600">{painScore}/10</div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Severity</label>
              <select value={severity} onChange={(e) => setSeverity(e.target.value as any)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                {['None', 'Mild', 'Moderate', 'Severe', 'Extreme'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain type</label>
              <select value={painType} onChange={(e) => setPainType(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                {painTypes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Duration</label>
              <input value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Activity className="w-4 h-4 text-rose-500" /> Body pain map</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {bodyLocations.map((location) => {
                const active = locations.includes(location);
                return (
                  <button type="button" key={location} onClick={() => setLocations((prev) => prev.includes(location) ? prev.filter((item) => item !== location) : [...prev, location])} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-rose-500 bg-rose-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                    {location}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pain characteristics</label>
              <div className="mt-3 flex flex-wrap gap-2">
                {painCharacteristics.map((item) => {
                  const active = characteristics.includes(item);
                  return (
                    <button type="button" key={item} onClick={() => setCharacteristics((prev) => prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item])} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-amber-500 bg-amber-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Triggers</label>
              <div className="mt-3 flex flex-wrap gap-2">
                {triggerOptions.map((item) => {
                  const active = triggers.includes(item);
                  return (
                    <button type="button" key={item} onClick={() => setTriggers((prev) => prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item])} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Associated symptoms</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {symptomOptions.map((item) => {
                const active = symptoms.includes(item);
                return (
                  <button type="button" key={item} onClick={() => setSymptoms((prev) => prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item])} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-rose-500 bg-rose-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                    {item}
                  </button>
                );
              })}
            </div>
            {hasEmergencySymptoms && <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">This may require urgent medical assessment. Contact emergency services or your healthcare provider immediately.</div>}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Home management</label>
              <div className="mt-3 flex flex-wrap gap-2">
                {homeManagementOptions.map((item) => {
                  const active = homeManagement.includes(item);
                  return (
                    <button type="button" key={item} onClick={() => setHomeManagement((prev) => prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item])} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${active ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Medication response</label>
              <div className="mt-2 space-y-2">
                <input value={medicationName} onChange={(e) => setMedicationName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Medication" />
                <input value={medicationDose} onChange={(e) => setMedicationDose(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Dose" />
                <input type="number" value={painBeforeMedication} onChange={(e) => setPainBeforeMedication(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Pain before med" />
                <input type="number" value={painAfterMedication} onChange={(e) => setPainAfterMedication(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Pain after med" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Free-text notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Describe your episode, what happened, or what you want your doctor to know." />
          </div>

          <button type="submit" className="w-full rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700">
            Save pain crisis entry
          </button>
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Sparkles className="w-4 h-4 text-amber-500" /> AI analysis</div>
            <div className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">{analysis}</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">Track hydration and avoid cold exposure when the weather turns wet or chilly.</div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">Discuss recurring chest pain or worsening symptoms with your healthcare professional.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><CalendarDays className="w-4 h-4 text-cyan-500" /> Crisis timeline</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">Start • Symptoms • Medication • Relief • Recovery</div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">Latest crisis: {painHistory[0]?.timestamp || 'No entries yet'}</div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">Pain score trend: {painHistory.slice(0, 3).map((entry) => entry.score).join(' → ') || 'No data yet'}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Hospital className="w-4 h-4 text-emerald-500" /> Hospital & recovery</div>
            <div className="mt-3 grid gap-2">
              <input value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Hospital visited" />
              <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Diagnosis" />
              <textarea rows={2} value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="Doctor notes" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
