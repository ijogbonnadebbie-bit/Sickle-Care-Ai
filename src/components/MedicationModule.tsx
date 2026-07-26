import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Pill,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Building,
  Info,
  Sparkles,
  CalendarRange,
  Activity,
  Droplets,
  HeartPulse,
} from 'lucide-react';

export const MedicationModule: React.FC = () => {
  const { medications, toggleMedicationTaken, addMedication } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newFrequency, setNewFrequency] = useState('Once Daily');
  const [newCategory, setNewCategory] = useState<'Hydroxyurea' | 'Folic Acid' | 'Analgesic' | 'Antibiotic' | 'Vaccine' | 'Supplement' | 'Other'>('Hydroxyurea');
  const [newPurpose, setNewPurpose] = useState('');
  const [newPharmacy, setNewPharmacy] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const [drugA, setDrugA] = useState('Hydroxyurea');
  const [drugB, setDrugB] = useState('Ibuprofen');
  const [interactionResult, setInteractionResult] = useState<string | null>(null);

  const totalMeds = medications.length;
  const takenCount = medications.filter((m) => m.takenToday).length;
  const adherenceScore = totalMeds > 0 ? Math.round((takenCount / totalMeds) * 100) : 100;
  const lowStock = medications.filter((med) => med.pillsRemaining <= 7).length;
  const missedDoses = medications.filter((med) => (med.missedDoseCount || 0) > 0).length;
  const nextDose = medications.find((med) => !med.takenToday) || medications[0];
  const aiInsight = useMemo(() => {
    if (adherenceScore >= 90) return 'Excellent adherence. Keep the routine steady and continue protecting hydration and sleep.';
    if (adherenceScore >= 70) return 'Good progress. A few missed doses may be due to schedule conflicts—consider using caregiver reminders.';
    return 'Medication adherence is below target. Review the schedule and speak with your clinician about support options.';
  }, [adherenceScore]);

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName) return;
    addMedication({
      name: newMedName,
      dosage: newDosage || '1 tablet',
      frequency: newFrequency,
      category: newCategory,
      purpose: newPurpose || 'Prescribed care plan',
      timeOfDay: ['08:00'],
      takenToday: false,
      prescribedBy: 'Haematologist',
      pillsRemaining: 30,
      refillReminderDate: new Date().toISOString().split('T')[0],
      pharmacy: newPharmacy || 'Preferred pharmacy',
      notes: newNotes || 'Keep this medication in the daily adherence plan.',
      reminderTimes: ['08:00'],
      scheduleType: newFrequency,
      adherenceScore: 80,
      missedDoseCount: 0,
      sideEffects: [],
      isActive: true,
    });
    setNewMedName('');
    setNewDosage('');
    setNewPurpose('');
    setNewPharmacy('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleCheckInteraction = () => {
    const pair = `${drugA} + ${drugB}`.toLowerCase();
    if (pair.includes('hydroxyurea') && pair.includes('ibuprofen')) {
      setInteractionResult('⚠️ Moderate caution: hydroxyurea and high-dose NSAIDs may place extra strain on kidney function. Confirm with your pharmacist or clinician before regular use.');
    } else if (pair.includes('tramadol') && pair.includes('sedative')) {
      setInteractionResult('🚨 Severe alert: opioids and sedatives may cause breathing problems. Seek clinician guidance before combining them.');
    } else {
      setInteractionResult('✅ No major interaction was detected for routine therapeutic doses. This is educational only and should be confirmed with a pharmacist or doctor.');
    }
  };

  const nigerianPharmacies = [
    { name: 'Medplus Pharmacy - Ikeja GRA', address: '23 Isaac John St, Ikeja, Lagos', phone: '+234 1 270 3300' },
    { name: 'HealthPlus Pharmacy - Victoria Island', address: 'Ademola Adetokunbo St, VI, Lagos', phone: '+234 1 461 7212' },
    { name: 'Alpha Pharmacy & Stores - Ikeja', address: '162 Awolowo Way, Ikeja, Lagos', phone: '+234 803 300 1122' },
    { name: 'Maitama Community Pharmacy', address: 'Gana St, Maitama, Abuja', phone: '+234 9 872 3344' },
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
            <Pill className="w-5 h-5 text-sky-600" /> Medication Management & Adherence Centre
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Support safe medication routines for SCD care with adherence tracking, refill alerts, side-effect monitoring, and clinician-ready summaries.
          </p>
        </div>
        <button onClick={() => setShowAddModal(!showAddModal)} className="flex items-center gap-1.5 self-start rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-sky-700 sm:self-auto">
          <Plus className="w-4 h-4" /> Add Prescription
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-sky-950 p-5 text-white shadow-md">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/20 text-2xl font-extrabold text-sky-400">{adherenceScore}%</div>
                <div>
                  <h3 className="text-base font-bold text-white">Medication Adherence Score</h3>
                  <p className="text-xs text-sky-200">{takenCount} of {totalMeds} doses logged today.</p>
                </div>
              </div>
              <div className="max-w-sm rounded-xl bg-white/10 p-3 text-xs text-slate-300">
                <div className="flex items-center gap-2 font-semibold text-white"><Sparkles className="w-4 h-4" /> AI medication insight</div>
                <div className="mt-2">{aiInsight}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Clock className="w-4 h-4 text-sky-500" /> Next dose</div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{nextDose?.name || 'No medication scheduled'}</p>
              <p className="text-xs text-slate-500">{nextDose?.dosage || 'Add a prescription to build a routine.'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><AlertCircle className="w-4 h-4 text-amber-500" /> Missed doses</div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{missedDoses}</p>
              <p className="text-xs text-slate-500">Open reminders and caregiver alerts for follow-up.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Droplets className="w-4 h-4 text-cyan-500" /> Low stock</div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{lowStock}</p>
              <p className="text-xs text-slate-500">Prescriptions with 7 or fewer tablets left.</p>
            </div>
          </div>

          {showAddModal && (
            <form onSubmit={handleAddMedication} className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add a new prescription</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Medication Name</label>
                  <input type="text" required placeholder="Hydroxyurea" value={newMedName} onChange={(e) => setNewMedName(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Dosage</label>
                  <input type="text" placeholder="500mg" value={newDosage} onChange={(e) => setNewDosage(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Frequency</label>
                  <select value={newFrequency} onChange={(e) => setNewFrequency(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                    <option value="Once Daily">Once Daily</option>
                    <option value="Twice Daily">Twice Daily</option>
                    <option value="Three Times Daily">Three Times Daily</option>
                    <option value="As Needed (PRN)">As Needed (PRN)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Category</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as any)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                    <option value="Hydroxyurea">Hydroxyurea</option>
                    <option value="Folic Acid">Folic Acid</option>
                    <option value="Analgesic">Analgesic</option>
                    <option value="Antibiotic">Antibiotic</option>
                    <option value="Vaccine">Vaccine</option>
                    <option value="Supplement">Supplement</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Purpose</label>
                  <input type="text" placeholder="Disease prevention / pain control" value={newPurpose} onChange={(e) => setNewPurpose(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Pharmacy</label>
                  <input type="text" placeholder="Preferred pharmacy" value={newPharmacy} onChange={(e) => setNewPharmacy(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Notes</label>
                <textarea rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="Store reminders, food instructions, or special notes." />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">Cancel</button>
                <button type="submit" className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-bold text-white">Save Prescription</button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {medications.map((med) => (
              <div key={med.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3">
                  <button onClick={() => toggleMedicationTaken(med.id)} className={`mt-1 flex h-6 w-6 items-center justify-center rounded-lg border transition-colors ${med.takenToday ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-slate-50 dark:border-slate-600 dark:bg-slate-900'}`}>
                    {med.takenToday && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{med.name}</h4>
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">{med.category}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Dose: {med.dosage} • {med.frequency}</p>
                    {med.notes && <p className="mt-1 text-[11px] italic text-slate-400">{med.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="text-right">
                    <p className="text-slate-500">{med.pillsRemaining} tablets left</p>
                    <p className="text-[10px] text-slate-400">{med.prescribedBy}</p>
                  </div>
                  <button onClick={() => toggleMedicationTaken(med.id)} className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${med.takenToday ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-sky-600 text-white hover:bg-sky-700'}`}>
                    {med.takenToday ? 'Dose Taken' : 'Mark Taken'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Activity className="w-4 h-4 text-emerald-500" /> Medication timeline</div>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">Morning: Hydroxyurea • 8:00 AM</div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">Evening: Folic Acid • 8:30 PM</div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">Caregiver reminder: Missed doses are escalated after 2 hours</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><ShieldAlert className="w-4 h-4 text-amber-500" /> Educational interaction checker</div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">First medication</label>
                <input type="text" value={drugA} onChange={(e) => setDrugA(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Second medication</label>
                <input type="text" value={drugB} onChange={(e) => setDrugB(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              </div>
            </div>
            <button onClick={handleCheckInteraction} className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-600">Check interactions</button>
            {interactionResult && <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">{interactionResult}</div>}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><Building className="w-4 h-4 text-sky-600" /> Nigerian pharmacy directory</div>
            <div className="mt-3 grid gap-3">
              {nigerianPharmacies.map((pharm) => (
                <div key={pharm.name} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-700/40">
                  <p className="font-bold text-slate-900 dark:text-white">{pharm.name}</p>
                  <p className="mt-1 text-slate-500">{pharm.address}</p>
                  <p className="mt-1 font-semibold text-sky-600 dark:text-sky-400">{pharm.phone}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
