import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Activity,
  Flame,
  Thermometer,
  Heart,
  Moon,
  Smile,
  AlertTriangle,
  History,
  Plus,
  Droplet,
  BookOpen,
  Check,
  AlertCircle,
} from 'lucide-react';

export const HealthTracker: React.FC = () => {
  const { painHistory, addPainEntry, vitalsLogs, addVitalsLog, currentPainScore, setActiveTab } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'pain' | 'vitals' | 'history'>('pain');

  // Pain Form State
  const [painScore, setPainScore] = useState<number>(5);
  const [selectedLocations, setSelectedLocations] = useState<string[]>(['lower_back']);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>(['Cold weather']);
  const [selectedInterventions, setSelectedInterventions] = useState<string[]>(['Warm fluid']);
  const [painNotes, setPainNotes] = useState<string>('');

  // Vitals Form State
  const [temp, setTemp] = useState<number>(36.8);
  const [bpSys, setBpSys] = useState<number>(115);
  const [bpDia, setBpDia] = useState<number>(75);
  const [pulse, setPulse] = useState<number>(80);
  const [spo2, setSpo2] = useState<number>(97);
  const [urineScale, setUrineScale] = useState<number>(2); // 1 to 8
  const [sleep, setSleep] = useState<number>(7);
  const [fatigue, setFatigue] = useState<number>(2);

  const bodyParts = [
    { id: 'head', label: 'Head & Skull' },
    { id: 'chest', label: 'Chest & Sternum' },
    { id: 'back', label: 'Upper / Lower Back' },
    { id: 'abdomen', label: 'Abdomen & Spleen' },
    { id: 'left_arm', label: 'Left Arm / Shoulder' },
    { id: 'right_arm', label: 'Right Arm / Shoulder' },
    { id: 'hips', label: 'Hips & Femur' },
    { id: 'knees', label: 'Knees & Joints' },
    { id: 'legs', label: 'Lower Legs / Tibia' },
    { id: 'feet', label: 'Ankles & Feet' },
  ];

  const commonTriggers = [
    'Cold weather / Heavy rain',
    'Dehydration',
    'Mental Stress',
    'Physical Exertion',
    'Fever / Infection',
    'High Altitude / Flying',
  ];

  const commonInterventions = [
    '1.5L Warm Water / Oral Hydration',
    'Oral Analgesics (Paracetamol / Ibuprofen)',
    'Prescribed Opioid Pain Relief',
    'Warm Compress / Heating Pad',
    'Deep Breathing / Rest',
    'Emergency Hospital ER Visit',
  ];

  const toggleLocation = (id: string) => {
    setSelectedLocations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTrigger = (item: string) => {
    setSelectedTriggers((prev) =>
      prev.includes(item) ? prev.filter((t) => t !== item) : [...prev, item]
    );
  };

  const toggleIntervention = (item: string) => {
    setSelectedInterventions((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSavePainLog = (e: React.FormEvent) => {
    e.preventDefault();
    addPainEntry({
      score: painScore,
      locations: selectedLocations,
      triggers: selectedTriggers,
      symptoms: ['Bone ache', 'Fatigue'],
      interventions: selectedInterventions,
      notes: painNotes,
    });
    setPainNotes('');
    setActiveSubTab('history');
  };

  const handleSaveVitalsLog = (e: React.FormEvent) => {
    e.preventDefault();
    addVitalsLog({
      temperatureC: temp,
      bloodPressureSys: bpSys,
      bloodPressureDia: bpDia,
      pulseBpm: pulse,
      oxygenSaturation: spo2,
      respiratoryRate: 16,
      urineColorScale: urineScale,
      weightKg: 58,
      sleepHours: sleep,
      moodScore: 4,
      fatigueScore: fatigue,
      stressLevel: 'Low',
    });
    setActiveSubTab('history');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-rose-500" /> Health & Pain Crisis Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track vaso-occlusive pain locations, triggers, daily vitals, and urine hydration scale.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('crisis')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer bg-rose-600 text-white shadow-xs"
          >
            <span className="flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> Crisis Manager</span>
          </button>
          <button
            onClick={() => setActiveSubTab('pain')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'pain'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Pain Map & Log
          </button>
          <button
            onClick={() => setActiveSubTab('vitals')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'vitals'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Daily Vitals
          </button>
          <button
            onClick={() => setActiveSubTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'history'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Log History
          </button>
        </div>
      </div>

      {/* Sub Tab 1: Pain Crisis Tracker */}
      {activeSubTab === 'pain' && (
        <form onSubmit={handleSavePainLog} className="space-y-6">
          {/* Pain Score Slider */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500" /> Pain Severity Score (Wong-Baker Scale)
              </label>
              <span
                className={`text-xl font-extrabold px-3 py-1 rounded-xl ${
                  painScore >= 7
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    : painScore >= 4
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                }`}
              >
                {painScore} / 10
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={painScore}
              onChange={(e) => setPainScore(parseInt(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer h-3 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />

            <div className="flex justify-between text-[11px] font-semibold text-slate-400">
              <span>0 (No Pain)</span>
              <span>3 (Mild)</span>
              <span>6 (Moderate)</span>
              <span>8 (Severe)</span>
              <span className="text-rose-600">10 (Unbearable)</span>
            </div>
          </div>

          {/* Body Pain Map Selection */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Anatomical Pain Locations (Select all affected areas)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {bodyParts.map((part) => {
                const isSelected = selectedLocations.includes(part.id);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => toggleLocation(part.id)}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-300'
                    }`}
                  >
                    <span>{part.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Triggers & Interventions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Triggers */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Potential Triggers
              </h3>
              <div className="space-y-1.5">
                {commonTriggers.map((trig) => (
                  <button
                    key={trig}
                    type="button"
                    onClick={() => toggleTrigger(trig)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                      selectedTriggers.includes(trig)
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-800 dark:text-amber-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-700/30 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{trig}</span>
                    {selectedTriggers.includes(trig) && <Check className="w-3.5 h-3.5 text-amber-600" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Interventions */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Action Taken / Interventions
              </h3>
              <div className="space-y-1.5">
                {commonInterventions.map((inter) => (
                  <button
                    key={inter}
                    type="button"
                    onClick={() => toggleIntervention(inter)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                      selectedInterventions.includes(inter)
                        ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 text-sky-800 dark:text-sky-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-700/30 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{inter}</span>
                    {selectedInterventions.includes(inter) && <Check className="w-3.5 h-3.5 text-sky-600" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Additional Notes / Environmental Context
            </label>
            <textarea
              rows={3}
              value={painNotes}
              onChange={(e) => setPainNotes(e.target.value)}
              placeholder="E.g., Walking in cold rain at Ikeja bus stop, took 1L warm water and 2 Paracetamol tablets..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
          >
            Save Pain Crisis Entry
          </button>
        </form>
      )}

      {/* Sub Tab 2: Vitals & Urine Hydration */}
      {activeSubTab === 'vitals' && (
        <form onSubmit={handleSaveVitalsLog} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Temp */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-rose-500" /> Temperature (°C)
              </label>
              <input
                type="number"
                step="0.1"
                value={temp}
                onChange={(e) => setTemp(parseFloat(e.target.value))}
                className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm"
              />
              <p className="text-[10px] text-slate-400">&gt;38.0°C is an infection alert for SCD</p>
            </div>

            {/* BP */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-sky-500" /> Blood Pressure (Sys / Dia)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={bpSys}
                  onChange={(e) => setBpSys(parseInt(e.target.value))}
                  placeholder="115"
                  className="w-1/2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm"
                />
                <input
                  type="number"
                  value={bpDia}
                  onChange={(e) => setBpDia(parseInt(e.target.value))}
                  placeholder="75"
                  className="w-1/2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm"
                />
              </div>
            </div>

            {/* SpO2 */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-500" /> Pulse Oximetry (SpO2 %)
              </label>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-sm"
              />
              <p className="text-[10px] text-slate-400">Target &gt; 95% baseline</p>
            </div>
          </div>

          {/* Urine Hydration Colour Indicator */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Droplet className="w-5 h-5 text-amber-500" /> Urine Colour Hydration Indicator Scale
              </label>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Level {urineScale} / 8
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Check your urine color during daily bathroom visits. Dark yellow or amber indicates severe dehydration risk.
            </p>

            {/* Visual Color Grid */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {[
                { scale: 1, color: 'bg-emerald-100', label: 'Optimal' },
                { scale: 2, color: 'bg-yellow-100', label: 'Good' },
                { scale: 3, color: 'bg-yellow-200', label: 'Fair' },
                { scale: 4, color: 'bg-yellow-300', label: 'Mild Dehyd.' },
                { scale: 5, color: 'bg-amber-400', label: 'Dehydrated' },
                { scale: 6, color: 'bg-amber-500', label: 'Very Dark' },
                { scale: 7, color: 'bg-amber-700 text-white', label: 'Severe' },
                { scale: 8, color: 'bg-amber-900 text-white', label: 'Critical' },
              ].map((item) => (
                <button
                  key={item.scale}
                  type="button"
                  onClick={() => setUrineScale(item.scale)}
                  className={`h-16 rounded-xl border flex flex-col items-center justify-center p-1 text-[10px] font-bold transition-all cursor-pointer ${item.color} ${
                    urineScale === item.scale ? 'ring-4 ring-sky-500 scale-105 shadow-md' : 'opacity-80'
                  }`}
                >
                  <span>Level {item.scale}</span>
                  <span className="text-[9px] font-normal truncate max-w-full">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
          >
            Save Daily Vitals
          </button>
        </form>
      )}

      {/* Sub Tab 3: History */}
      {activeSubTab === 'history' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" /> Recent Pain & Vital Logs
          </h3>

          <div className="space-y-3">
            {painHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        item.score >= 7
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      Pain Level: {item.score}/10
                    </span>
                    <span className="text-xs text-slate-400">{item.timestamp}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <p>
                    <strong className="text-slate-900 dark:text-white">Locations:</strong>{' '}
                    {item.locations.join(', ').replace(/_/g, ' ')}
                  </p>
                  <p>
                    <strong className="text-slate-900 dark:text-white">Triggers:</strong>{' '}
                    {item.triggers.join(', ')}
                  </p>
                  <p>
                    <strong className="text-slate-900 dark:text-white">Interventions:</strong>{' '}
                    {item.interventions.join(', ')}
                  </p>
                  {item.notes && <p className="italic text-slate-500">"{item.notes}"</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
