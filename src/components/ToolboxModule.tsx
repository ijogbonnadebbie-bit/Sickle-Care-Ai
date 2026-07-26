import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Wrench,
  Calculator,
  CheckSquare,
  FileText,
  DollarSign,
  Printer,
  Sparkles,
  Award,
} from 'lucide-react';

export const ToolboxModule: React.FC = () => {
  const { userProfile, healthScore, waterIntakeLiters, labResults, medications } = useApp();

  // Calculator State
  const [weightKg, setWeightKg] = useState<number>(58);
  const [heightCm, setHeightCm] = useState<number>(165);
  const [tempC, setTempC] = useState<number>(31);

  // Calculated values
  const bmi = (weightKg / Math.pow(heightCm / 100, 2)).toFixed(1);
  const bsa = Math.sqrt((heightCm * weightKg) / 3600).toFixed(2); // Mosteller formula
  const calculatedFluidMl = Math.round(weightKg * 50 + (tempC > 30 ? 500 : 0));
  const hydroxyureaRecMg = Math.round(weightKg * 20); // ~20mg/kg standard starting dose

  // Checklist state
  const [hospitalBag, setHospitalBag] = useState([
    { item: 'Medical ID Card & QR Profile', checked: true },
    { item: 'Current Medications (Hydroxyurea, Folic Acid)', checked: true },
    { item: 'Warm fleece jacket / socks for cold AC wards', checked: false },
    { item: '2 Liters Bottled Water or Oral Rehydration Solution', checked: true },
    { item: 'Phone charger & Powerbank', checked: false },
    { item: 'Health Insurance Card & Hospital Registration ID', checked: true },
  ]);

  const toggleChecklistItem = (index: number) => {
    setHospitalBag((prev) =>
      prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-sky-600" /> Useful Tools, Calculators & Checklists
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            BMI, Body Surface Area (BSA), Hydroxyurea dosage calculator, hospital bag checklist & printable report.
          </p>
        </div>

        <button
          onClick={handlePrintReport}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" /> Print / Export Health Report
        </button>
      </div>

      {/* Clinical Calculators Grid */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Calculator className="w-4 h-4 text-sky-600" /> Clinical Dosage & Fluid Requirement Calculators
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Weight (kg)</label>
            <input
              type="number"
              value={weightKg}
              onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-900 dark:text-white mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Height (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(parseFloat(e.target.value) || 0)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-900 dark:text-white mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Ambient Temp (°C)</label>
            <input
              type="number"
              value={tempC}
              onChange={(e) => setTempC(parseFloat(e.target.value) || 0)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-900 dark:text-white mt-1"
            />
          </div>
        </div>

        {/* Results output */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Body Mass Index (BMI)</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{bmi} kg/m²</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Body Surface Area (BSA)</p>
            <p className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">{bsa} m²</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Fluid Goal</p>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {(calculatedFluidMl / 1000).toFixed(2)} Liters
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Hydroxyurea (~20mg/kg)</p>
            <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{hydroxyureaRecMg} mg/day</p>
          </div>
        </div>
      </div>

      {/* Hospital Bag Checklist */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-emerald-600" /> ER Crisis Hospital Bag Checklist
        </h3>

        <div className="space-y-2">
          {hospitalBag.map((item, idx) => (
            <div
              key={idx}
              onClick={() => toggleChecklistItem(idx)}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                item.checked
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-slate-800 dark:text-slate-200'
                  : 'bg-slate-50 dark:bg-slate-700/40 border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => {}}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
              <span className={item.checked ? 'line-through text-slate-400' : ''}>{item.item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Report Printable Area */}
      <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-3 print:block">
        <div className="flex items-center justify-between border-b pb-2 border-slate-300 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            SickleCare AI - Monthly Patient Summary Report
          </h3>
          <span className="text-xs text-slate-500">Date: {new Date().toLocaleDateString()}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
          <p><strong>Patient Name:</strong> {userProfile.name}</p>
          <p><strong>Genotype / Blood Group:</strong> {userProfile.genotype} ({userProfile.bloodGroup})</p>
          <p><strong>Overall Health Score:</strong> {healthScore} / 100</p>
          <p><strong>Today's Hydration:</strong> {waterIntakeLiters} L / 3.5 L</p>
          <p><strong>Recent Haemoglobin:</strong> {labResults[0]?.haemoglobin || 8.2} g/dL</p>
          <p><strong>Hospital:</strong> {userProfile.primaryHospital}</p>
        </div>
      </div>
    </div>
  );
};
