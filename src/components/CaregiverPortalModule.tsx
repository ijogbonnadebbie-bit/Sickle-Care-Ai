import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchCaregiverDataFromSupabase,
  saveCaregiverProfileToSupabase,
  saveCaregiverPermissionToSupabase,
  saveCaregiverTaskToSupabase,
  saveCaregiverNotificationToSupabase,
  saveCaregiverMessageToSupabase,
  saveCaregiverReportToSupabase,
  savePatientCaregiverLinkToSupabase,
  saveCaregiverAuditLogToSupabase,
} from '../lib/supabaseService';
import type {
  CaregiverProfile,
  CaregiverPermissionSet,
  CaregiverTask,
  CaregiverNotificationItem,
  CaregiverMessage,
  CaregiverReport,
  PatientCaregiverLink,
  FamilyGroup,
} from '../types';
import {
  HeartHandshake,
  ShieldCheck,
  ClipboardList,
  Droplets,
  UtensilsCrossed,
  Activity,
  CalendarClock,
  BellRing,
  MessageSquareText,
  Sparkles,
  PlusCircle,
  Users,
  BadgeCheck,
  FileText,
  Lock,
} from 'lucide-react';

const initialProfile = {
  name: 'Grace Adeleke',
  relationship: 'Mother',
  email: 'grace@example.ng',
  phone: '+2348029876543',
  verificationStatus: 'verified' as const,
  emergencyContactStatus: 'active' as const,
  role: 'Primary Caregiver',
};

export const CaregiverPortalModule: React.FC = () => {
  const { userProfile, medications, labResults, appointments, painHistory, addNotification, addAuditLog } = useApp();
  const [profile, setProfile] = useState<CaregiverProfile>({ id: 'caregiver-001', createdAt: new Date().toISOString(), ...initialProfile });
  const [permissions, setPermissions] = useState<CaregiverPermissionSet[]>([]);
  const [tasks, setTasks] = useState<CaregiverTask[]>([]);
  const [notifications, setNotifications] = useState<CaregiverNotificationItem[]>([]);
  const [messages, setMessages] = useState<CaregiverMessage[]>([]);
  const [reports, setReports] = useState<CaregiverReport[]>([]);
  const [links, setLinks] = useState<PatientCaregiverLink[]>([]);
  const [groups, setGroups] = useState<FamilyGroup[]>([]);
  const [activeView, setActiveView] = useState<'dashboard' | 'tasks' | 'permissions'>('dashboard');
  const [taskTitle, setTaskTitle] = useState('');

  useEffect(() => {
    const loadRemote = async () => {
      const remote = await fetchCaregiverDataFromSupabase();
      if (!remote) return;
      const { profile: remoteProfile, permissions: remotePermissions, tasks: remoteTasks, notifications: remoteNotifications, messages: remoteMessages, reports: remoteReports, links: remoteLinks, groups: remoteGroups } = remote;
      if (remoteProfile) setProfile(remoteProfile);
      if (remotePermissions?.length) setPermissions(remotePermissions);
      if (remoteTasks?.length) setTasks(remoteTasks);
      if (remoteNotifications?.length) setNotifications(remoteNotifications);
      if (remoteMessages?.length) setMessages(remoteMessages);
      if (remoteReports?.length) setReports(remoteReports);
      if (remoteLinks?.length) setLinks(remoteLinks);
      if (remoteGroups?.length) setGroups(remoteGroups);
    };
    void loadRemote();
  }, []);

  const stats = useMemo(() => ({
    tasksPending: tasks.filter((task) => task.status !== 'completed').length,
    medicationAdherence: medications.length ? Math.round((medications.filter((m) => m.takenToday).length / medications.length) * 100) : 92,
    hydrationStatus: userProfile.name ? 'On track' : 'Review',
    appointmentsUpcoming: appointments.filter((item) => item.status === 'upcoming').length,
    unreadMessages: messages.filter((message) => !message.read).length,
    latestPain: painHistory[0]?.score ?? 0,
  }), [appointments, medications, messages, painHistory, userProfile.name]);

  const createTask = async () => {
    if (!taskTitle.trim()) return;
    const task: CaregiverTask = {
      id: `task-${Date.now()}`,
      patientId: userProfile.id,
      title: taskTitle,
      description: 'Shared care task created from the caregiver portal.',
      priority: 'high',
      status: 'pending',
      dueDate: new Date().toISOString().slice(0, 10),
      assignedTo: profile.name,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [task, ...prev]);
    await saveCaregiverTaskToSupabase(task);
    await saveCaregiverAuditLogToSupabase('Care task created', profile.name, profile.role, `Created ${task.title}`);
    setTaskTitle('');
    addNotification('Care task created and shared with the care team.');
  };

  const grantAccess = async () => {
    const permission: CaregiverPermissionSet = {
      id: `perm-${Date.now()}`,
      caregiverId: profile.id,
      patientId: userProfile.id,
      profile: true,
      medication: true,
      hydration: true,
      nutrition: true,
      painLogs: true,
      laboratoryResults: true,
      appointments: true,
      emergencyInformation: true,
      messages: true,
      documents: true,
      reports: true,
      aiSummaries: true,
      accessLevel: 'read_and_update',
      createdAt: new Date().toISOString(),
      revoked: false,
    };
    setPermissions((prev) => [permission, ...prev]);
    await saveCaregiverPermissionToSupabase(permission);
    addNotification('Permission set updated for the shared care plan.');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-800 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-emerald-300" />
              <h2 className="text-xl font-black">Caregiver & Family Portal</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">A consent-aware support workspace that helps families coordinate medication, hydration, nutrition, appointments, pain alerts, and emergency response for Sickle Cell care in Nigeria.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveView('dashboard')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Dashboard</button>
            <button onClick={() => setActiveView('tasks')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Tasks</button>
            <button onClick={() => setActiveView('permissions')} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">Permissions</button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Care tasks', value: stats.tasksPending, icon: <ClipboardList className="h-4 w-4 text-emerald-600" /> },
          { label: 'Medication adherence', value: `${stats.medicationAdherence}%`, icon: <Activity className="h-4 w-4 text-sky-600" /> },
          { label: 'Upcoming appointments', value: stats.appointmentsUpcoming, icon: <CalendarClock className="h-4 w-4 text-violet-600" /> },
          { label: 'Unread messages', value: stats.unreadMessages, icon: <MessageSquareText className="h-4 w-4 text-amber-600" /> },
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
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><BadgeCheck className="h-4 w-4 text-emerald-600" /> Caregiver profile</div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Name</p>
                <p className="mt-1 font-black text-slate-900 dark:text-white">{profile.name}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Relationship</p>
                <p className="mt-1 font-black text-slate-900 dark:text-white">{profile.relationship}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Phone</p>
                <p className="mt-1 font-black text-slate-900 dark:text-white">{profile.phone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Verification</p>
                <p className="mt-1 font-black text-slate-900 dark:text-white">{profile.verificationStatus}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Sparkles className="h-4 w-4 text-violet-600" /> AI caregiver summary</div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Today’s support focus: check adherence, keep hydration visible, prepare for the next appointment, and keep pain alerts actionable.</p>
            <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Medication reminder: review the next dose window and confirm adherence.</div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Hydration coaching: keep fluids visible and warm where needed.</div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Users className="h-4 w-4 text-sky-600" /> Patient links & family groups</div>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Primary patient: {userProfile.fullName || userProfile.name}</div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">Caregiver invitation: QR code, SMS, email, and invite link ready for approval.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><BellRing className="h-4 w-4 text-amber-600" /> Care notifications</div>
            <div className="mt-4 space-y-2">
              {notifications.length ? notifications.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.message}</p></div>) : <p className="text-sm text-slate-500">Notifications will appear here for reminders, tasks, and emergencies.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ClipboardList className="h-4 w-4 text-emerald-600" /> Shared care tasks</div>
          <div className="mt-4 space-y-2">
            <div className="flex gap-2">
              <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Create a shared task" className="flex-1 rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900" />
              <button onClick={createTask} className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Add</button>
            </div>
            {tasks.length ? tasks.map((task) => <div key={task.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.description} • {task.status}</p></div>) : <p className="text-sm text-slate-500">Create shared tasks such as medication support, meals, transport, or lab follow-up.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Lock className="h-4 w-4 text-sky-600" /> Consent & permissions</div>
          <div className="mt-4 space-y-2">
            <button onClick={grantAccess} className="rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white">Grant full shared-access permissions</button>
            {permissions.length ? permissions.map((permission) => <div key={permission.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">Access level: {permission.accessLevel}</p><p className="mt-1 text-xs text-slate-500">Profile • Medication • Hydration • Nutrition • Pain • Labs • Appointments</p></div>) : <p className="text-sm text-slate-500">Permissions are managed here with patient-controlled access and revocation.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
