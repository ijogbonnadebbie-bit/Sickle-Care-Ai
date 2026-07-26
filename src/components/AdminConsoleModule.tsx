import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchAdminConsoleDataFromSupabase,
  saveSystemSettingToSupabase,
  saveFeatureFlagToSupabase,
  saveContentVersionToSupabase,
  saveOrganisationProfileToSupabase,
} from '../lib/supabaseService';
import type {
  AdminAuditEntry,
  AdminBackupJob,
  AdminConsoleData,
  AdminConsoleOverview,
  AdminConsentRecord,
  AdminContentVersion,
  AdminErrorLog,
  AdminFeatureFlag,
  AdminPerformanceMetric,
  AdminSecurityEvent,
  AdminSystemSetting,
  OrganisationProfile,
} from '../types';
import {
  Activity,
  AlertTriangle,
  BellRing,
  BookOpen,
  Building2,
  ClipboardList,
  Database,
  FileText,
  KeyRound,
  Lock,
  Monitor,
  RefreshCw,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

const createEmptyAdminData = (): AdminConsoleData => ({
  overview: {
    totalUsers: 0,
    activeUsers: 0,
    newRegistrations: 0,
    verifiedDoctors: 0,
    hospitals: 0,
    caregivers: 0,
    communityActivity: 0,
    healthAnalytics: 0,
    researchActivity: 0,
    notificationDelivery: 0,
    platformHealth: 98,
    storageUsage: 0,
    apiUsage: 0,
    recentErrors: 0,
    securityAlerts: 0,
    auditActivity: 0,
  },
  users: [],
  roles: [],
  permissions: [],
  organisations: [],
  content: [],
  featureFlags: [],
  settings: [],
  auditLogs: [],
  securityEvents: [],
  apiKeys: [],
  backupJobs: [],
  errors: [],
  performance: [],
  consents: [],
});

const tabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'users', label: 'Users' },
  { key: 'content', label: 'Content' },
  { key: 'orgs', label: 'Organisations' },
  { key: 'security', label: 'Security' },
  { key: 'settings', label: 'Settings' },
] as const;

type AdminTab = (typeof tabs)[number]['key'];

const chipClass = 'rounded-full border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

export const AdminConsoleModule: React.FC = () => {
  const { userProfile, setActiveTab } = useApp();
  const [activeTab, setActiveAdminTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [consoleData, setConsoleData] = useState<AdminConsoleData>(() => createEmptyAdminData());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchAdminConsoleDataFromSupabase();
      if (data) {
        setConsoleData(data);
      }
      setLoading(false);
    };

    void loadData();
  }, []);

  const canAccess = useMemo(() => ['admin', 'hospital_admin', 'doctor', 'researcher'].includes(userProfile.role), [userProfile.role]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return consoleData.users;
    return consoleData.users.filter((user) => [user.fullName, user.email, user.role, user.organisation].join(' ').toLowerCase().includes(q));
  }, [consoleData.users, searchQuery]);

  const filteredContent = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return consoleData.content;
    return consoleData.content.filter((item) => [item.title, item.type, item.author, item.summary].join(' ').toLowerCase().includes(q));
  }, [consoleData.content, searchQuery]);

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return consoleData.organisations;
    return consoleData.organisations.filter((org) => [org.name, org.type, org.city, org.country].join(' ').toLowerCase().includes(q));
  }, [consoleData.organisations, searchQuery]);

  const renderMetricCard = (label: string, value: string | number, description: string, icon: React.ReactNode, accent: string) => (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{value}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        <div className={`rounded-2xl p-2 ${accent}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const updateFlag = async (flag: AdminFeatureFlag) => {
    const nextFlag = { ...flag, enabled: !flag.enabled };
    await saveFeatureFlagToSupabase(nextFlag);
    setConsoleData((prev) => ({ ...prev, featureFlags: prev.featureFlags.map((item) => (item.id === flag.id ? nextFlag : item)) }));
  };

  const updateSetting = async (setting: AdminSystemSetting) => {
    const nextSetting = { ...setting, value: setting.value === 'on' ? 'off' : 'on', updatedAt: new Date().toISOString() };
    await saveSystemSettingToSupabase(nextSetting);
    setConsoleData((prev) => ({ ...prev, settings: prev.settings.map((item) => (item.id === setting.id ? nextSetting : item)) }));
  };

  const publishContent = async (item: AdminContentVersion) => {
    const nextItem = { ...item, status: item.status === 'published' ? 'archived' : 'published', publishedAt: new Date().toISOString() };
    await saveContentVersionToSupabase(nextItem);
    setConsoleData((prev) => ({ ...prev, content: prev.content.map((entry) => (entry.id === item.id ? nextItem : entry)) }));
  };

  const saveOrg = async (org: OrganisationProfile) => {
    const nextOrg = { ...org, verificationStatus: org.verificationStatus === 'verified' ? 'pending' : 'verified' };
    await saveOrganisationProfileToSupabase(nextOrg);
    setConsoleData((prev) => ({ ...prev, organisations: prev.organisations.map((entry) => (entry.id === org.id ? nextOrg : entry)) }));
  };

  if (!canAccess) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-teal-500" />
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Administration access is restricted</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Only authorised administrators can access this console.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/60 sm:p-5">
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-2xl bg-teal-100 p-2 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-teal-600">Administration Console</p>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">SickleCare AI platform operations centre</h2>
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">RBAC, content operations, security, backups, analytics, and governance all in one place.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={chipClass}>RBAC enabled</span>
          <span className={chipClass}>Supabase-backed</span>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="rounded-2xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
          >
            Back to dashboard
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-4">
        {renderMetricCard('Total users', consoleData.overview.totalUsers, 'Managed across care teams and operations', <Users className="h-5 w-5 text-teal-600" />, 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300')}
        {renderMetricCard('Active users', consoleData.overview.activeUsers, 'Current platform engagement', <Activity className="h-5 w-5 text-sky-600" />, 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300')}
        {renderMetricCard('Notification delivery', `${consoleData.overview.notificationDelivery}%`, 'Broadcast and targeted alerts', <BellRing className="h-5 w-5 text-amber-600" />, 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300')}
        {renderMetricCard('Platform health', `${consoleData.overview.platformHealth}%`, 'Core services and uptime', <Monitor className="h-5 w-5 text-emerald-600" />, 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300')}
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/95 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/95 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveAdminTab(tab.key)}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${activeTab === tab.key ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search console"
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-64"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400">
          Loading administration console data from Supabase…
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-4">
                <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Operational health</h3>
                    <span className={chipClass}>Live telemetry</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {renderMetricCard('Storage usage', `${consoleData.overview.storageUsage}%`, 'Capacity for reports and media', <Database className="h-5 w-5 text-purple-600" />, 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300')}
                    {renderMetricCard('API usage', `${consoleData.overview.apiUsage}`, 'Network and service footprint', <KeyRound className="h-5 w-5 text-indigo-600" />, 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300')}
                    {renderMetricCard('Recent errors', consoleData.overview.recentErrors, 'Alerting queue volume', <AlertTriangle className="h-5 w-5 text-rose-600" />, 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300')}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Recent security and audit activity</h3>
                    <span className={chipClass}>Immutable logging</span>
                  </div>
                  <div className="space-y-2">
                    {consoleData.securityEvents.slice(0, 4).map((event) => (
                      <div key={event.id} className="flex items-start justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{event.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{event.details}</p>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${event.severity === 'critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>{event.severity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Policies and governance</h3>
                  <div className="mt-3 space-y-2">
                    {consoleData.settings.slice(0, 4).map((setting) => (
                      <div key={setting.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{setting.key}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{setting.description}</p>
                        </div>
                        <span className="text-xs font-semibold text-teal-600">{setting.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Backup and recovery</h3>
                  <div className="mt-3 space-y-2">
                    {consoleData.backupJobs.slice(0, 3).map((job) => (
                      <div key={job.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{job.name}</p>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">{job.status}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Scheduled {job.scheduledAt}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div key={user.id} className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900 dark:text-white">{user.fullName}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${user.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'}`}>{user.status}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user.email} • {user.role}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Organisation: {user.organisation} • Verified: {user.verified ? 'yes' : 'pending'} • MFA: {user.mfaEnabled ? 'on' : 'off'}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Reset password</button>
                      <button className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Force logout</button>
                      <button className="rounded-full bg-teal-600 px-3 py-2 text-xs font-semibold text-white">Suspend</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'content' && (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredContent.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.25em] text-teal-600">{item.type}</p>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{item.title}</h3>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.status === 'published' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>{item.status}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{item.summary}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Author: {item.author} • Version {item.version}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => void publishContent(item)} className="rounded-full bg-teal-600 px-3 py-2 text-xs font-semibold text-white">Publish / archive</button>
                    <button className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Schedule</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'orgs' && (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredOrgs.map((org) => (
                <div key={org.id} className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.25em] text-teal-600">{org.type}</p>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{org.name}</h3>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${org.verificationStatus === 'verified' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'}`}>{org.verificationStatus}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{org.city}, {org.country} • {org.contactEmail}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Services: {org.services.join(', ')}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => void saveOrg(org)} className="rounded-full bg-teal-600 px-3 py-2 text-xs font-semibold text-white">Toggle verification</button>
                    <button className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">View details</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Security events</h3>
                <div className="mt-3 space-y-2">
                  {consoleData.securityEvents.map((event) => (
                    <div key={event.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{event.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{event.details}</p>
                        </div>
                        <div className="text-right">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${event.severity === 'critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>{event.severity}</span>
                          <p className="mt-1 text-[10px] text-slate-400">{event.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Audit log</h3>
                <div className="mt-3 space-y-2">
                  {consoleData.auditLogs.map((entry) => (
                    <div key={entry.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{entry.actor}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{entry.action}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">{entry.severity}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{entry.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Feature flags</h3>
                <div className="mt-3 space-y-2">
                  {consoleData.featureFlags.map((flag) => (
                    <div key={flag.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{flag.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{flag.description}</p>
                      </div>
                      <button onClick={() => void updateFlag(flag)} className={`rounded-full px-3 py-2 text-xs font-semibold ${flag.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
                        {flag.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">System settings</h3>
                <div className="mt-3 space-y-2">
                  {consoleData.settings.map((setting) => (
                    <div key={setting.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{setting.key}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{setting.description}</p>
                        </div>
                        <button onClick={() => void updateSetting(setting)} className="rounded-full bg-slate-900 px-3 py-2 text-[10px] font-bold text-white dark:bg-white dark:text-slate-900">
                          {setting.value}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
