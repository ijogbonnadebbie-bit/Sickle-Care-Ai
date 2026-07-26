import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertTriangle,
  Hospital,
  MessageSquare,
  Sliders,
  Wifi,
  WifiOff,
  ShieldAlert,
  CalendarCheck2,
  Building2,
} from 'lucide-react';

interface Props {
  onOpenCustomizer: () => void;
}

export const GreetingEmergencyWidget: React.FC<Props> = ({ onOpenCustomizer }) => {
  const {
    userProfile,
    triggerEmergencySOS,
    isEmergencyActive,
    cancelEmergencySOS,
    setActiveTab,
    switchRole,
    isRealtimeConnected,
  } = useApp();

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div id="widget-greeting-emergency" className="rounded-[28px] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-teal-50/70 p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] transition-all dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 md:p-6">
      <div className="flex flex-col gap-5">
        
        {/* Top Header Row: Status Bar & Customizer */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-800 shadow-sm dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500 shrink-0"></span>
              <span>{userProfile.genotype} WARRIOR COMMAND CENTER</span>
              <span className="text-[10px] bg-emerald-200/60 dark:bg-emerald-900/80 px-1.5 py-0.5 rounded text-emerald-900 dark:text-emerald-200 font-extrabold ml-1">
                ACTIVE
              </span>
            </span>

            {isRealtimeConnected ? (
              <span className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300" title="Connected to Supabase Realtime DB">
                <Wifi className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span>Supabase Sync</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300" title="Running in Local Offline Storage mode">
                <WifiOff className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>Offline Mode</span>
              </span>
            )}
          </div>

          {/* Customize Layout button */}
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="self-end sm:self-auto rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
            title="Rearrange or toggle dashboard widgets"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>

        {/* Greeting Heading */}
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl -mt-1">
          {getGreetingTime()}, {userProfile.name.split(' ')[0]} 🇳🇬
        </h1>

        {/* Middle Row: Primary Hospital & Quick Shortcuts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          
          {/* Primary Hospital Banner */}
          <div className="lg:col-span-6 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/80 dark:bg-slate-800/80 dark:border-slate-700/80 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Primary Health Center</span>
                <span className="font-extrabold text-slate-900 dark:text-white text-xs truncate block">
                  {userProfile.primaryHospital}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                switchRole('hospital_admin');
                setActiveTab('hospital-portal');
              }}
              className="shrink-0 text-[11px] font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 underline cursor-pointer hover:scale-105 transition-transform"
            >
              Change
            </button>
          </div>

          {/* Quick Nav Buttons */}
          <div className="lg:col-span-6 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                switchRole('hospital_admin');
                setActiveTab('hospital-portal');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer active:scale-95 shadow-sm"
            >
              <Hospital className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Hospitals</span>
            </button>

            <button
              type="button"
              onClick={() => {
                switchRole('doctor');
                setActiveTab('doctor-portal');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer active:scale-95 shadow-sm"
            >
              <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Doctor Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('checkin')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 hover:bg-emerald-200 dark:hover:bg-emerald-900 px-3 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 transition-all whitespace-nowrap cursor-pointer active:scale-95 shadow-sm"
            >
              <CalendarCheck2 className="w-4 h-4 shrink-0" />
              <span>Check-in</span>
            </button>
          </div>

        </div>

        {/* Dedicated Full-Width Emergency SOS Bar */}
        <div>
          {isEmergencyActive ? (
            <button
              type="button"
              onClick={cancelEmergencySOS}
              className="w-full inline-flex min-w-fit flex-wrap items-center justify-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-[11px] font-black leading-snug text-white shadow-lg shadow-amber-500/20 transition hover:bg-amber-600 active:scale-[0.99] cursor-pointer sm:text-sm"
            >
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span className="text-center">EMERGENCY SOS ACTIVE • CANCEL BEACON</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={triggerEmergencySOS}
              className="w-full inline-flex min-w-fit flex-wrap items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-[11px] font-black leading-snug text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-700 active:scale-[0.99] cursor-pointer sm:text-sm"
            >
              <AlertTriangle className="w-5 h-5 animate-pulse text-white shrink-0" />
              <span className="text-center">EMERGENCY CRISIS SOS BEACON</span>
            </button>
          )}
        </div>

      </div>

      {/* Emergency Active Banner */}
      {isEmergencyActive && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping shrink-0"></span>
            <p className="font-semibold">
              Emergency SOS Active! Medical ID & Live GPS location shared with emergency contacts & LUTH ER.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('emergency')}
            className="underline font-bold text-rose-700 dark:text-rose-300 ml-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View ER Badge
          </button>
        </div>
      )}
    </div>
  );
};