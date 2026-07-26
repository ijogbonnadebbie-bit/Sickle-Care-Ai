import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Activity,
  Pill,
  Stethoscope,
  UtensilsCrossed,
  FileText,
  Bot,
  AlertTriangle,
  BookOpen,
  Users,
  Building2,
  Wrench,
  KeyRound,
  CalendarCheck2,
  AlertCircle,
  HeartHandshake,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, userProfile } = useApp();
  const { user, signOut } = useAuth();

  const isAuthenticated = Boolean(user);

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      setActiveTab('auth');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Home Dashboard', icon: LayoutDashboard },
    { id: 'auth', label: 'Supabase Auth & Account', icon: KeyRound, badge: 'Auth' },
    { id: 'health', label: 'Health & Pain Tracker', icon: Activity },
    { id: 'crisis', label: 'Pain Crisis Manager', icon: AlertCircle, badge: 'New' },
    { id: 'medication', label: 'Medications', icon: Pill },
    { id: 'nutrition', label: 'Nutrition & Water', icon: UtensilsCrossed },
    { id: 'checkin', label: 'Daily Check-in', icon: CalendarCheck2, badge: 'Daily' },
    { id: 'records', label: 'Medical Records & Labs', icon: FileText },
    { id: 'ai', label: 'AI Assistant', icon: Bot, badge: 'AI' },
    { id: 'analytics', label: 'Analytics & Wellness', icon: Activity, badge: 'New' },
    { id: 'emergency', label: 'Emergency & QR ID', icon: AlertTriangle, highlight: true },
    { id: 'education', label: 'Education & Research', icon: BookOpen },
    { id: 'community', label: 'Community & Blood', icon: Users },
    { id: 'portals', label: 'Role Portals', icon: Building2 },
    { id: 'caregiver-portal', label: 'Caregiver Portal', icon: HeartHandshake, badge: 'New' },
    { id: 'appointments', label: 'Care Coordination', icon: CalendarCheck2, badge: 'New' },
    { id: 'doctor-portal', label: 'Doctor Portal', icon: Stethoscope, badge: 'Clinician' },
    { id: 'hospital-portal', label: 'Hospital Portal', icon: Building2, badge: 'Ops' },
    { id: 'toolbox', label: 'Tools & Calculators', icon: Wrench },
  ];

  return (
    <>
      {/* Desktop Navigation Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200/80 bg-slate-50/80 p-3.5 backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-slate-900/80">
        <div className="mb-3 rounded-2xl border border-slate-200 bg-white/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-teal-100 p-2 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Navigation</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Care workspace</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-2.5 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? item.highlight
                      ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/20'
                      : 'bg-teal-700 text-white shadow-sm shadow-teal-700/20'
                    : 'text-slate-700 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-rose-500' : 'text-teal-600 dark:text-teal-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-white/20 text-white' : 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2">
          <button
            onClick={() => void handleSignOut()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out safely
          </button>

          {/* Bottom User Card in Sidebar */}
          {isAuthenticated ? (
            <button
              onClick={() => setActiveTab('auth')}
              className="w-full rounded-2xl border border-slate-200 bg-white p-2.5 text-left shadow-sm transition hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800 dark:hover:bg-slate-700/80"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Logged in as</p>
                <span className="text-[9px] font-bold text-teal-700 dark:text-teal-400">Manage →</span>
              </div>
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">{userProfile.name}</p>
              <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <span className="font-extrabold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1 py-0.2 rounded border border-rose-200 dark:border-rose-900">{userProfile.genotype}</span>
                <span>•</span>
                <span className="capitalize font-medium">{userProfile.role.replace('_', ' ')}</span>
              </div>
            </button>
          ) : null}
        </div>
      </aside>

      {/* Mobile Bottom Bar Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around gap-1 overflow-x-auto border-t border-slate-200 bg-white/95 px-2 py-1.5 shadow-[0_-10px_30px_-20px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'health', label: 'Health', icon: Activity },
          { id: 'crisis', label: 'Crisis', icon: AlertCircle },
          { id: 'medication', label: 'Meds', icon: Pill },
          { id: 'nutrition', label: 'Water', icon: UtensilsCrossed },
          { id: 'checkin', label: 'Check-in', icon: CalendarCheck2 },
          { id: 'ai', label: 'AI Helper', icon: Bot },
          { id: 'emergency', label: 'SOS', icon: AlertTriangle, highlight: true },
          { id: 'toolbox', label: 'Tools', icon: Wrench },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors shrink-0 cursor-pointer ${
                isActive
                  ? item.highlight
                    ? 'text-rose-600 font-bold'
                    : 'text-sky-600 dark:text-sky-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
