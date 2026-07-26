import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  TrendingUp,
  Hospital,
  Plus,
  FlaskConical,
  Shield,
  BrainCircuit,
  CalendarClock,
  ClipboardList,
  Stethoscope,
  BellRing,
  Download,
  Search,
  Sparkles,
  Activity,
  Droplets,
  AlertTriangle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

const LAB_CATEGORY_OPTIONS = [
  'Complete Blood Count (CBC)',
  'Reticulocyte Count',
  'Peripheral Blood Film',
  'Haemoglobin Electrophoresis',
  'Liver Function Tests',
  'Kidney Function Tests',
  'Electrolytes',
  'Ferritin',
  'Iron Studies',
  'Vitamin B12',
  'Folate',
  'Vitamin D',
  'C-Reactive Protein',
  'ESR',
  'Blood Culture',
  'Urinalysis',
  'Urine Culture',
  'Chest X-ray Reports',
  'MRI Reports',
  'CT Scan Reports',
  'Ultrasound Reports',
  'ECG Reports',
  'Echocardiogram Reports',
  'Pulmonary Function Tests',
  'Other Laboratory Results',
] as const;

export const MedicalRecordsModule: React.FC = () => {
  const { userProfile, labResults, addLabResult, hospitalRecords } = useApp();

  const [showAddLabModal, setShowAddLabModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newHb, setNewHb] = useState<number>(8.2);
  const [newRetic, setNewRetic] = useState<number>(7.5);
  const [newWbc, setNewWbc] = useState<number>(9.5);
  const [newFerritin, setNewFerritin] = useState<number>(290);
  const [newCategory, setNewCategory] = useState<string>('Complete Blood Count (CBC)');
  const [newHospital, setNewHospital] = useState<string>(userProfile.primaryHospital);
  const [newDoctor, setNewDoctor] = useState<string>(userProfile.primaryDoctor);
  const [newNotes, setNewNotes] = useState<string>('');

  const chartData = useMemo(() => [...labResults].reverse().map((item) => ({
    date: item.date.slice(5),
    Haemoglobin: item.haemoglobin,
    Reticulocytes: item.reticulocytesPct,
    Ferritin: item.ferritinNgMl,
    WBC: item.wbc,
  })), [labResults]);

  const latestLab = labResults[0] || null;
  const trendSummary = useMemo(() => {
    if (labResults.length < 2) {
      return { label: 'Stable', note: 'Your laboratory monitoring has been consistent over the past review window.' };
    }
    const first = labResults[labResults.length - 1];
    const latest = labResults[0];
    const delta = (latest?.haemoglobin || 0) - (first?.haemoglobin || 0);
    if (delta > 0.3) {
      return { label: 'Improving', note: 'Haemoglobin has trended upward over recent reviews. Continue monitoring with your clinician.' };
    }
    if (delta < -0.3) {
      return { label: 'Changing', note: 'Haemoglobin trend has shifted. Share this information with your care team during visits.' };
    }
    return { label: 'Stable', note: 'Your recent laboratory trend appears steady. Keep your routine check-ins and medication schedule consistent.' };
  }, [labResults]);

  const filteredResults = useMemo(() => {
    return labResults.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const haystack = `${item.notes || ''} ${item.hospital || ''} ${item.doctor || ''}`.toLowerCase();
      const matchesQuery = haystack.includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [labResults, searchQuery, selectedCategory]);

  const handleSaveLab = (e: React.FormEvent) => {
    e.preventDefault();
    addLabResult({
      date: new Date().toISOString().split('T')[0],
      haemoglobin: newHb,
      reticulocytesPct: newRetic,
      wbc: newWbc,
      ferritinNgMl: newFerritin,
      platelets: 330,
      creatinineUmolL: 70,
      totalBilirubinUmolL: 35,
      directBilirubinUmolL: 10,
      crpMgL: 5,
      notes: newNotes || 'Routine haematology follow-up',
      category: newCategory as any,
      hospital: newHospital,
      laboratory: 'LUTH Haematology Laboratory',
      doctor: newDoctor,
      collectionDate: new Date().toISOString().split('T')[0],
      resultDate: new Date().toISOString().split('T')[0],
      referenceRange: 'Hb 8.0-10.0 g/dL',
      units: 'g/dL',
      status: 'Uploaded',
      aiSummary: 'Educational summary ready for your care team.',
    });
    setNewNotes('');
    setShowAddLabModal(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-gradient-to-r from-sky-950 via-slate-900 to-cyan-900 p-6 text-white shadow-xl dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-sky-200">
              <FlaskConical className="h-4 w-4" /> Laboratory Results Centre
            </div>
            <h2 className="mt-2 text-2xl font-black">Sickle Cell Laboratory Care Companion</h2>
            <p className="mt-2 max-w-2xl text-sm text-sky-100">A secure, educational space for laboratory history, trend review, reminders, and clinician-friendly summaries for people living with sickle cell disease in Nigeria.</p>
          </div>
          <button onClick={() => setShowAddLabModal(true)} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-white/20">
            <Plus className="h-4 w-4" /> Upload / Log Lab Result
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Latest Hb</p>
          <p className="mt-2 text-2xl font-black text-sky-700 dark:text-sky-300">{latestLab?.haemoglobin?.toFixed(1) || '8.2'} <span className="text-sm font-semibold">g/dL</span></p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Retic Count</p>
          <p className="mt-2 text-2xl font-black text-amber-700 dark:text-amber-300">{latestLab?.reticulocytesPct?.toFixed(1) || '7.5'}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Ferritin</p>
          <p className="mt-2 text-2xl font-black text-emerald-700 dark:text-emerald-300">{latestLab?.ferritinNgMl || '290'} ng/mL</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Trend</p>
          <p className="mt-2 text-xl font-black text-rose-700 dark:text-rose-300">{trendSummary.label}</p>
        </div>
      </div>

      {showAddLabModal && (
        <form onSubmit={handleSaveLab} className="rounded-2xl border border-sky-200 bg-sky-50 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">Record a new laboratory result</h3>
              <p className="text-xs text-slate-500">Educational, clinician-friendly entries only. This module does not diagnose disease.</p>
            </div>
            <button type="button" onClick={() => setShowAddLabModal(false)} className="text-xs font-bold text-slate-500">Close</button>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
            <div><label className="text-[11px] font-bold text-slate-600">Haemoglobin (g/dL)</label><input type="number" step="0.1" required value={newHb} onChange={(e) => setNewHb(parseFloat(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">Reticulocyte Count (%)</label><input type="number" step="0.1" value={newRetic} onChange={(e) => setNewRetic(parseFloat(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">WBC (x10^9/L)</label><input type="number" step="0.1" value={newWbc} onChange={(e) => setNewWbc(parseFloat(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">Ferritin (ng/mL)</label><input type="number" value={newFerritin} onChange={(e) => setNewFerritin(parseInt(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">Category</label><select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"><option value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</option>{LAB_CATEGORY_OPTIONS.filter((option) => option !== 'Complete Blood Count (CBC)').map((option) => <option key={option} value={option}>{option}</option>)}</select></div>
            <div><label className="text-[11px] font-bold text-slate-600">Hospital</label><input value={newHospital} onChange={(e) => setNewHospital(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">Doctor</label><input value={newDoctor} onChange={(e) => setNewDoctor(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] font-bold text-slate-600">Notes</label><input value={newNotes} onChange={(e) => setNewNotes(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" /></div>
          </div>
          <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setShowAddLabModal(false)} className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Cancel</button><button type="submit" className="rounded-xl bg-sky-700 px-3 py-2 text-xs font-bold text-white">Save result</button></div>
        </form>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div><h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> Laboratory trend charts</h3><p className="text-xs text-slate-500">Simple, high-contrast charts for monitoring over time.</p></div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Educational only</span>
            </div>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" opacity={0.2} /><XAxis dataKey="date" stroke="#94a3b8" fontSize={11} /><YAxis stroke="#94a3b8" fontSize={11} /><Tooltip contentStyle={{ backgroundColor: '#111827', color: '#fff', borderRadius: '12px', border: 'none' }} /><Line type="monotone" dataKey="Haemoglobin" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} /><Line type="monotone" dataKey="Ferritin" stroke="#059669" strokeWidth={2} strokeDasharray="5 5" /></LineChart></ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div><h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><BrainCircuit className="h-4 w-4 text-violet-600" /> AI laboratory summary</h3><p className="text-xs text-slate-500">Plain-language educational guidance.</p></div>
            </div>
            <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm text-violet-800 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
              <p className="font-semibold">Haemoglobin measures the amount of oxygen-carrying protein in your blood. In sickle cell disease, trends are often reviewed alongside pain episodes, hydration, medication adherence, and clinic visits.</p>
              <p className="mt-2">Questions to discuss with your healthcare professional: What does this result mean for my recent symptoms? What follow-up test is recommended next? Are there any recent changes in medication, hydration, or infection history?</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between"><div><h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><ClipboardList className="h-4 w-4 text-emerald-600" /> Upcoming laboratory requests</h3><p className="text-xs text-slate-500">Keep follow-ups and review appointments visible.</p></div><BellRing className="h-4 w-4 text-amber-500" /></div>
            <div className="mt-4 space-y-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Routine Full Blood Count and Ferritin review • Due in 2 weeks</div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Renal function profile • Planned after next clinic visit</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between"><div><h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Stethoscope className="h-4 w-4 text-sky-600" /> Doctor & caregiver view</h3><p className="text-xs text-slate-500">Shareable educational summaries and results history.</p></div><Shield className="h-4 w-4 text-slate-500" /></div>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">Doctor portal: upload requests, add comments and prepare summaries.</div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">Caregiver view: monitor historical results and reminder prompts for appointments.</div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Search className="h-4 w-4 text-sky-600" /> Lab history and filters</h3>
            <p className="text-xs text-slate-500">Chronological results with category and care-team context.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><Search className="h-4 w-4 text-slate-400" /><input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search hospital or doctor" className="bg-transparent text-sm outline-none" /></div>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option value="All">All categories</option>
              {LAB_CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filteredResults.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">No laboratory entries match the current filters yet. Add a result to start building your centre.</div>
          ) : filteredResults.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[10px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">{item.category || 'Laboratory Result'}</span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{item.status || 'Uploaded'}</span>
                  </div>
                  <h4 className="mt-2 text-sm font-black text-slate-900 dark:text-white">{item.hospital || userProfile.primaryHospital}</h4>
                  <p className="text-xs text-slate-500">{item.doctor || userProfile.primaryDoctor} • {item.date}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="rounded-full bg-white px-2.5 py-1 dark:bg-slate-800">Hb {item.haemoglobin.toFixed(1)} g/dL</span>
                  <span className="rounded-full bg-white px-2.5 py-1 dark:bg-slate-800">Retic {item.reticulocytesPct.toFixed(1)}%</span>
                  <span className="rounded-full bg-white px-2.5 py-1 dark:bg-slate-800">Ferritin {item.ferritinNgMl} ng/mL</span>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{item.notes || 'Educational review entry prepared for follow-up with your doctor.'}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Activity className="h-3.5 w-3.5" /> Trend summary ready</span>
                <span className="inline-flex items-center gap-1"><Download className="h-3.5 w-3.5" /> Export-ready summary</span>
                <span className="inline-flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" /> Reminder prompts available</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
