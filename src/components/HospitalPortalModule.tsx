import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartPulse,
  Hospital,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';

export const HospitalPortalModule: React.FC = () => {
  const {
    userProfile,
    appointments,
    labResults,
    painHistory,
    medications,
    hospitalRecords,
    setActiveTab,
  } = useApp();

  const stats = useMemo(() => {
    const criticalAlerts = painHistory.filter((entry) => entry.score >= 8 || entry.emergencyFlag).length;
    const pendingLabs = labResults.filter((lab) => lab.status === 'Pending Review' || lab.status === 'Draft').length;
    const upcomingVisits = appointments.filter((item) => item.status === 'upcoming').length;
    const adherence = medications.length
      ? Math.round((medications.filter((med) => med.takenToday).length / medications.length) * 100)
      : 92;

    return {
      criticalAlerts,
      pendingLabs,
      upcomingVisits,
      adherence,
    };
  }, [appointments, labResults, medications, painHistory]);

  const readinessItems = [
    { label: 'Emergency department', value: 'Ready for triage', tone: 'emerald' },
    { label: 'Blood bank network', value: 'Cross-match available', tone: 'amber' },
    { label: 'Haematology unit', value: 'On-call specialist', tone: 'sky' },
    { label: 'Referral coordination', value: 'Transfer pathway live', tone: 'violet' },
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-[28px] border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-xl dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Hospital className="h-5 w-5 text-teal-300" />
              <h2 className="text-xl font-black">Hospital Operations Portal</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              A clinical operations workspace for hospital teams managing emergency triage, patient flow, blood-bank readiness, referrals, and specialist coordination.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-100">
              {userProfile.primaryHospital || 'LUTH / Federal Hospital'}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('emergency')}
              className="rounded-full bg-rose-500 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white transition hover:bg-rose-600"
            >
              Open emergency centre
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Critical alerts</p>
            <p className="mt-1 text-lg font-black">{stats.criticalAlerts}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Pending labs</p>
            <p className="mt-1 text-lg font-black">{stats.pendingLabs}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Upcoming visits</p>
            <p className="mt-1 text-lg font-black">{stats.upcomingVisits}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Adherence</p>
            <p className="mt-1 text-lg font-black">{stats.adherence}%</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Hospital readiness snapshot</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {readinessItems.map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Active care escalations</span>
            </div>
            <div className="mt-4 space-y-3">
              {painHistory.slice(0, 3).map((entry) => (
                <div key={entry.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-slate-900 dark:text-white">Pain episode {entry.score}/10</p>
                      <p className="mt-1 text-xs text-slate-500">{entry.notes || 'Escalation tracked from the patient dashboard.'}</p>
                    </div>
                    <span className="rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold uppercase text-rose-700">
                      {entry.emergencyFlag ? 'Urgent' : 'Monitor'}
                    </span>
                  </div>
                </div>
              ))}
              {painHistory.length === 0 && (
                <p className="text-sm text-slate-500">No active escalations. Continue monitoring for changes in pain severity and labs.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <CalendarClock className="h-4 w-4 text-sky-600" />
              <span>Upcoming clinic operations</span>
            </div>
            <div className="mt-4 space-y-3">
              {appointments.slice(0, 4).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 dark:text-white">{item.title}</p>
                    <span className="rounded-full bg-teal-100 px-2 py-1 text-[10px] font-bold uppercase text-teal-700">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{item.hospitalName} • {item.appointmentDate} • {item.time}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <FlaskConical className="h-4 w-4 text-amber-600" />
              <span>Lab and blood coordination</span>
            </div>
            <div className="mt-4 space-y-3">
              {labResults.slice(0, 3).map((lab) => (
                <div key={lab.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{lab.category}</p>
                      <p className="mt-1 text-xs text-slate-500">{lab.status} • {lab.haemoglobin || 'Awaiting result'}</p>
                    </div>
                    <Droplets className="h-4 w-4 text-cyan-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <Users className="h-4 w-4 text-violet-600" />
              <span>Care team and referral notes</span>
            </div>
            <div className="mt-4 space-y-3">
              {hospitalRecords.slice(0, 3).map((record) => (
                <div key={record.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="font-bold text-slate-900 dark:text-white">{record.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{record.summary}</p>
                </div>
              ))}
              {hospitalRecords.length === 0 && (
                <p className="text-sm text-slate-500">No records yet. New hospital follow-up summaries will appear here automatically.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <Building2 className="h-4 w-4 text-teal-600" />
              Clinical operations command center
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              This portal is built to support hospital admins and clinical managers in coordinating specialists, blood supply, and emergency response.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('doctor-portal')}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              Open doctor portal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Review analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
