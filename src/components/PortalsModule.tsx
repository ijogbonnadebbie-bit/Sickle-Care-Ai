import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  UserCheck,
  Stethoscope,
  HeartHandshake,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

export const PortalsModule: React.FC = () => {
  const { userProfile, switchRole, labResults, medications } = useApp();

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-600" /> Stakeholder & Healthcare Role Portals
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tailored dashboard views for Parents, Caregivers, Doctors, Hospitals, NGOs, and Researchers.
          </p>
        </div>

        <span className="text-xs font-bold px-3 py-1 rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
          Active Role: {userProfile.role.toUpperCase()}
        </span>
      </div>

      {/* Role Quick Selector Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
        {[
          { role: 'patient', label: 'Patient' },
          { role: 'parent', label: 'Parent' },
          { role: 'caregiver', label: 'Caregiver' },
          { role: 'doctor', label: 'Doctor' },
          { role: 'hospital_admin', label: 'Hospital' },
          { role: 'ngo', label: 'NGO' },
          { role: 'researcher', label: 'Researcher' },
          { role: 'admin', label: 'Admin' },
        ].map((r) => (
          <button
            key={r.role}
            onClick={() => switchRole(r.role as any)}
            className={`py-2 px-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
              userProfile.role === r.role
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-sky-300'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Role View Content */}
      {userProfile.role === 'parent' || userProfile.role === 'caregiver' ? (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-emerald-600" /> Parent & Caregiver Monitoring Panel
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Child Growth & Weight</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">28.5 kg (50th percentile)</p>
              <p className="text-[10px] text-emerald-600 font-semibold">Height: 124 cm</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase">School Attendance</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">96% Days Attended</p>
              <p className="text-[10px] text-slate-400">2 absence days during harmattan</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Daily Hydroxyurea Reminder</p>
              <p className="text-lg font-bold text-emerald-600">Dose Confirmed 8:00 PM</p>
            </div>
          </div>
        </div>
      ) : userProfile.role === 'doctor' || userProfile.role === 'hospital_admin' ? (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-sky-600" /> Haematologist & Clinical Review Dashboard
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('doctor-portal')}
                className="rounded-full bg-sky-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-sky-700"
              >
                Open doctor portal
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('hospital-portal')}
                className="rounded-full bg-teal-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-teal-700"
              >
                Open hospital portal
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-900 dark:text-white">Assigned Patients</p>
              <p className="text-2xl font-extrabold text-sky-600 mt-1">42 Warriors</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-900 dark:text-white">Avg. Hydroxyurea Compliance</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">92%</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-900 dark:text-white">Pending ER Triage</p>
              <p className="text-2xl font-extrabold text-slate-400 mt-1">0 Critical</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600" /> NGO, Research & Platform Overview
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Access population-level anonymized metrics for research trials and blood donation drives across Lagos, Abuja, and Ibadan.
          </p>
        </div>
      )}
    </div>
  );
};
