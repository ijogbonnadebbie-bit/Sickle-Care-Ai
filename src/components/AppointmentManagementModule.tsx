import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchAppointmentDataFromSupabase,
  saveAppointmentToSupabase,
  saveAppointmentNoteToSupabase,
  saveReferralToSupabase,
  saveCareTeamMemberToSupabase,
  saveFollowUpTaskToSupabase,
  saveAppointmentReminderToSupabase,
  saveAppointmentDocumentToSupabase,
  saveAppointmentReportToSupabase,
  saveAppointmentAuditLogToSupabase,
} from '../lib/supabaseService';
import type {
  AppointmentItem,
  AppointmentNote,
  AppointmentDocumentItem,
  ReferralItem,
  CareTeamMember,
  FollowUpTask,
  AppointmentReminder,
  AppointmentReport,
  AppointmentType,
  AppointmentStatus,
  AppointmentPriority,
} from '../types';
import {
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock3,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageSquareText,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Waves,
  Microscope,
  Pill,
  Sparkles,
  Ambulance,
  Bus,
} from 'lucide-react';

const appointmentTypes: AppointmentType[] = [
  'Routine Clinic Visit',
  'Emergency Visit',
  'Follow-up Visit',
  'Haematology Clinic',
  'Paediatric Clinic',
  'Family Medicine',
  'Laboratory',
  'Radiology',
  'Physiotherapy',
  'Nutrition Consultation',
  'Pharmacy Review',
  'Psychology',
  'Counselling',
  'Telemedicine',
  'Home Visit',
  'Other',
];

const initialForm = {
  title: '',
  doctorName: '',
  hospitalName: '',
  appointmentDate: new Date().toISOString().slice(0, 10),
  time: '09:00',
  category: 'Routine Clinic Visit' as AppointmentType,
  department: '',
  clinic: '',
  purpose: '',
  referralSource: 'Self',
  location: '',
  priority: 'medium' as AppointmentPriority,
  notes: '',
  status: 'upcoming' as AppointmentStatus,
};

export const AppointmentManagementModule: React.FC = () => {
  const { appointments, addAppointment, userProfile, addNotification, addAuditLog, medications, painHistory, labResults, medicalProfile, dailyCheckins } = useApp();
  const [form, setForm] = useState(initialForm);
  const [notes, setNotes] = useState('');
  const [activeView, setActiveView] = useState<'dashboard' | 'calendar' | 'prep'>('dashboard');
  const [careTeam, setCareTeam] = useState<CareTeamMember[]>([]);
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpTask[]>([]);
  const [reminders, setReminders] = useState<AppointmentReminder[]>([]);
  const [documents, setDocuments] = useState<AppointmentDocumentItem[]>([]);
  const [reports, setReports] = useState<AppointmentReport[]>([]);
  const [appointmentNotes, setAppointmentNotes] = useState<AppointmentNote[]>([]);

  useEffect(() => {
    const loadRemote = async () => {
      const remote = await fetchAppointmentDataFromSupabase();
      if (remote) {
        const { appointments: remoteAppointments, careTeam: remoteCareTeam, referrals: remoteReferrals, followUps: remoteFollowUps, reminders: remoteReminders, notes: remoteNotes, documents: remoteDocuments, reports: remoteReports } = remote;
        if (remoteAppointments?.length) {
          const localIds = new Set(appointments.map((a) => a.id));
          remoteAppointments.filter((item: AppointmentItem) => !localIds.has(item.id)).forEach((item: AppointmentItem) => addAppointment(item));
        }
        if (remoteCareTeam?.length) setCareTeam(remoteCareTeam);
        if (remoteReferrals?.length) setReferrals(remoteReferrals);
        if (remoteFollowUps?.length) setFollowUps(remoteFollowUps);
        if (remoteReminders?.length) setReminders(remoteReminders);
        if (remoteNotes?.length) setAppointmentNotes(remoteNotes);
        if (remoteDocuments?.length) setDocuments(remoteDocuments);
        if (remoteReports?.length) setReports(remoteReports);
      }
    };
    void loadRemote();
  }, []);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      todays: appointments.filter((item) => item.appointmentDate === today).length,
      upcoming: appointments.filter((item) => item.status === 'upcoming').length,
      missed: appointments.filter((item) => item.status === 'missed').length,
      completed: appointments.filter((item) => item.status === 'completed').length,
      cancelled: appointments.filter((item) => item.status === 'cancelled').length,
      pendingReferrals: referrals.filter((item) => item.referralStatus === 'pending').length,
      pendingLabs: labResults.filter((lab) => lab.status === 'Pending Review' || lab.status === 'Draft').length,
      upcomingVaccinations: appointments.filter((item) => item.category === 'Haematology Clinic' || item.category === 'Routine Clinic Visit').length,
    };
  }, [appointments, labResults, referrals]);

  const aiSummary = useMemo(() => {
    const latestPain = painHistory[0]?.score ?? 0;
    const latestMedication = medications[0]?.name ?? 'routine medication';
    const hydration = dailyCheckins[0]?.waterIntake ? `${dailyCheckins[0].waterIntake}L` : 'review';
    return `Next care focus: ask about pain trend ${latestPain}/10, confirm ${latestMedication} adherence, and review hydration ${hydration} and recent labs before the visit.`;
  }, [dailyCheckins, medications, painHistory]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    const appointment: AppointmentItem = {
      ...form,
      id: `apt-${Date.now()}`,
      notes: form.notes,
      category: form.category,
      appointmentType: form.category,
      appointmentDate: form.appointmentDate,
      priority: form.priority,
      confirmationStatus: 'pending',
      recurrencePattern: 'none',
      reminderPreferences: ['1_day_before', '2_hours_before'],
      preVisitChecklist: ['Bring medications', 'Bring lab reports', 'Prepare questions'],
      painSummary: painHistory[0]?.notes || 'No recent pain summary',
      hydrationSummary: dailyCheckins[0]?.hydrationRating ? `${dailyCheckins[0].hydrationRating}/5` : 'Needs review',
      nutritionSummary: 'Review recent meals and hydration',
      labSummary: labResults[0]?.category || 'No recent lab results',
      symptomsSnapshot: medicalProfile.majorMedicalConditions?.length ? medicalProfile.majorMedicalConditions : ['No major symptoms recorded'],
      aiSummary,
      careTeam: ['Haematologist', 'Nurse'],
      isTelemedicine: form.category === 'Telemedicine',
      telemedicineWaitRoomReady: form.category === 'Telemedicine',
      telemedicineRecordingEnabled: false,
    };
    addAppointment(appointment);
    await saveAppointmentToSupabase(appointment);
    await saveAppointmentNoteToSupabase({ appointmentId: appointment.id, author: userProfile.name, role: userProfile.role, content: notes || 'Appointment drafted for care coordination', createdAt: new Date().toISOString() });
    await saveAppointmentReminderToSupabase({ appointmentId: appointment.id, reminderType: '1_day_before', scheduledFor: appointment.appointmentDate, sent: false, createdAt: new Date().toISOString() });
    addNotification({ title: 'Appointment drafted', message: 'Your care coordination record is ready for follow-up.', type: 'appointment', priority: 'medium' });
    addAuditLog('Appointment Created', `Added ${appointment.title}`);
    setForm(initialForm);
    setNotes('');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-950 via-slate-900 to-slate-800 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-sky-300" />
              <h2 className="text-xl font-black">Care Coordination Centre</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">Coordinate clinic visits, lab appointments, telemedicine, referrals, home care, and caregiver follow-up for Sickle Cell care in Nigeria.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveView('dashboard')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Dashboard</button>
            <button onClick={() => setActiveView('calendar')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Calendar</button>
            <button onClick={() => setActiveView('prep')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Prep</button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Today', value: stats.todays, icon: <CalendarClock className="h-4 w-4 text-sky-600" /> },
          { label: 'Upcoming', value: stats.upcoming, icon: <Clock3 className="h-4 w-4 text-emerald-600" /> },
          { label: 'Missed', value: stats.missed, icon: <CircleAlert className="h-4 w-4 text-amber-600" /> },
          { label: 'Completed', value: stats.completed, icon: <CheckCircle2 className="h-4 w-4 text-violet-600" /> },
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

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><PlusCircle className="h-4 w-4 text-sky-600" /> Schedule an appointment</div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <input required value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} placeholder="Appointment title" className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <input value={form.doctorName} onChange={(e) => setForm((prev) => ({ ...prev, doctorName: e.target.value }))} placeholder="Doctor" className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <input value={form.hospitalName} onChange={(e) => setForm((prev) => ({ ...prev, hospitalName: e.target.value }))} placeholder="Hospital" className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <input value={form.department} onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))} placeholder="Department" className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <input type="date" value={form.appointmentDate} onChange={(e) => setForm((prev) => ({ ...prev, appointmentDate: e.target.value }))} className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <input type="time" value={form.time} onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))} className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
                <select value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as AppointmentType }))} className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900">
                  {appointmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                <select value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value as AppointmentPriority }))} className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <textarea value={form.purpose} onChange={(e) => setForm((prev) => ({ ...prev, purpose: e.target.value }))} placeholder="Purpose of visit" rows={3} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add care coordination notes for the team" rows={3} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-600 dark:bg-slate-900" />
              <button type="submit" className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white">Save appointment</button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Sparkles className="h-4 w-4 text-violet-600" /> AI appointment summary</div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{aiSummary}</p>
            <div className="mt-4 grid gap-2 text-xs text-slate-500 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><p className="font-bold text-slate-900 dark:text-white">Questions to ask</p><p className="mt-1">Pain triggers, medication tolerance, hydration, recent labs</p></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><p className="font-bold text-slate-900 dark:text-white">Things to remember</p><p className="mt-1">Bring reports, medication list, and follow-up plan</p></div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ClipboardList className="h-4 w-4 text-emerald-600" /> Care team overview</div>
            <div className="mt-4 space-y-2">
              {careTeam.length ? careTeam.map((member) => <div key={member.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{member.name}</p><p className="text-xs text-slate-500">{member.role} • {member.phone}</p></div>) : <p className="text-sm text-slate-500">Authorised caregiver and clinical support team contacts will appear here.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><RefreshCw className="h-4 w-4 text-amber-600" /> Appointment timeline</div>
            <div className="mt-4 space-y-3">
              {appointments.slice(0, 5).map((appointment) => (
                <div key={appointment.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 dark:text-white">{appointment.title}</p>
                    <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[10px] font-bold uppercase text-sky-700">{appointment.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{appointment.appointmentDate} • {appointment.time} • {appointment.hospitalName}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Referrals & follow-up</div>
          <div className="mt-4 space-y-2">
            {referrals.length ? referrals.map((referral) => <div key={referral.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{referral.receivingSpecialist}</p><p className="text-xs text-slate-500">{referral.receivingHospital} • {referral.referralStatus}</p></div>) : <p className="text-sm text-slate-500">Referrals and follow-up tasks can be tracked here.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><HeartPulse className="h-4 w-4 text-rose-600" /> Pre-visit preparation</div>
          <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Checklist: bring medication list, lab reports, water bottle, and recent pain notes.</div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Questions: ask about triggers, new medication plan, and follow-up schedule.</div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Recent labs: {labResults[0]?.category || 'No recent labs'}.</div>
          </div>
        </div>
      </div>
    </div>
  );
};
