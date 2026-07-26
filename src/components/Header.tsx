import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { NotificationCenterModal } from './NotificationCenterModal';
import {
  HeartPulse,
  Bell,
  Sun,
  Moon,
  AlertTriangle,
  UserCheck,
  ShieldAlert,
  ChevronDown,
  X,
  Droplet,
  ExternalLink,
  Check,
  Pill,
  Activity,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Header: React.FC = () => {
  const {
    userProfile,
    switchRole,
    isEmergencyActive,
    triggerEmergencySOS,
    cancelEmergencySOS,
    darkMode,
    toggleDarkMode,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    dismissNotification,
    setActiveTab,
  } = useApp();
  const { user, signOut } = useAuth();

  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);

  const isAuthenticated = Boolean(user);

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      setActiveTab('auth');
    }
  };

  const rolesList: { role: Role; label: string; desc: string }[] = [
    { role: 'patient', label: 'Adult Warrior', desc: 'Personal health, pain & med tracker' },
    { role: 'parent', label: 'Parent Mode', desc: 'Track child growth, pain diary & school plan' },
    { role: 'caregiver', label: 'Caregiver', desc: 'Monitor meds, appointments & alerts' },
    { role: 'doctor', label: 'Haematologist / Doctor', desc: 'Patient roster, lab trends & visit reports' },
    { role: 'hospital_admin', label: 'Hospital Admin', desc: 'Emergency triage & bed / blood bank' },
    { role: 'ngo', label: 'NGO / Foundation', desc: 'Awareness drives & donor campaigns' },
    { role: 'researcher', label: 'Researcher', desc: 'Anonymized SCD data & clinical trials' },
    { role: 'admin', label: 'System Admin', desc: 'Platform management & content moderation' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 px-4 py-3 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 no-scrollbar">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 via-cyan-600 to-slate-900 text-white shadow-lg shadow-teal-600/20">
              <HeartPulse className="h-5 w-5 text-teal-100" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  Sickle<span className="text-teal-600 dark:text-teal-400">Care</span> <span className="font-semibold text-slate-500">AI</span>
                </h1>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.2em] text-teal-700 dark:border-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                  NG 🇳🇬
                </span>
              </div>
              <p className="mt-0.5 hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 lg:block">
                Premium digital healthcare companion for sickle cell care
              </p>
            </div>
          </div>

          {/* Center/Right Controls */}
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 shrink-0">
            {/* Care continuity badge */}
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300 xl:flex">
              <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>Care continuity</span>
            </div>

            {/* EMERGENCY CRISIS SOS BEACON Button */}
            {isEmergencyActive ? (
              <button
                onClick={cancelEmergencySOS}
                className="inline-flex min-w-fit max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-2 text-[10px] font-black leading-tight text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 active:scale-95 sm:text-xs"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span className="text-center">EMERGENCY CRISIS SOS ACTIVE • CANCEL</span>
              </button>
            ) : (
              <button
                onClick={triggerEmergencySOS}
                className="inline-flex min-w-fit max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full bg-rose-500 px-3.5 py-2 text-[10px] font-black leading-tight text-white shadow-md transition hover:bg-rose-600 active:scale-95 sm:text-xs"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse" />
                <span className="text-center">EMERGENCY CRISIS SOS BEACON</span>
              </button>
            )}

            {/* Role Switcher Pill */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <UserCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="capitalize max-w-[90px] sm:max-w-none truncate font-semibold">
                  {userProfile.role.replace('_', ' ')}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showRoleDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Select Portal View
                    </p>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {rolesList.map((item) => (
                      <button
                        key={item.role}
                        onClick={() => {
                          switchRole(item.role);
                          setShowRoleDropdown(false);

                          if (item.role === 'doctor') {
                            setActiveTab('doctor-portal');
                          } else if (item.role === 'hospital_admin') {
                            setActiveTab('hospital-portal');
                          } else if (item.role === 'parent' || item.role === 'caregiver') {
                            setActiveTab('portals');
                          } else if (item.role === 'patient') {
                            setActiveTab('dashboard');
                          } else if (item.role === 'ngo' || item.role === 'researcher' || item.role === 'admin') {
                            setActiveTab('analytics');
                          }
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex flex-col gap-0.5 hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-colors ${
                          userProfile.role === item.role
                            ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {item.label}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Popover & Bell */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowNotifPopover(!showNotifPopover)}
                className="relative rounded-full border border-slate-200 bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 ? (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                    {unreadNotificationsCount}
                  </span>
                ) : notifications.length > 0 ? (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-teal-500" />
                ) : null}
              </button>

              {showNotifPopover && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        Alerts & Alarms
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      {unreadNotificationsCount > 0 && (
                        <span className="text-[10px] bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full font-extrabold">
                          {unreadNotificationsCount} unread
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setShowNotifPopover(false);
                          setIsNotifModalOpen(true);
                        }}
                        className="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5 ml-1"
                      >
                        <span>Full Center</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 max-h-72 overflow-y-auto space-y-2 pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">
                        No active notifications
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-2.5 text-xs rounded-xl border flex items-start gap-2.5 transition-all ${
                            !notif.read
                              ? 'bg-sky-50/70 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800'
                              : 'bg-slate-50/60 dark:bg-slate-700/40 border-slate-100 dark:border-slate-700'
                          }`}
                        >
                          <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5">
                            {notif.type === 'medication' ? (
                              <Pill className="w-3.5 h-3.5 text-purple-500" />
                            ) : notif.type === 'emergency' ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                            ) : (
                              <Activity className="w-3.5 h-3.5 text-teal-500" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="font-extrabold text-slate-900 dark:text-white truncate">
                                {notif.title}
                              </p>
                              <span className="text-[9px] text-slate-400 shrink-0 font-medium">
                                {notif.timestamp}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                              {notif.message}
                            </p>

                            {notif.actionTab && (
                              <button
                                onClick={() => {
                                  if (!notif.read) markNotificationAsRead(notif.id);
                                  setActiveTab(notif.actionTab!);
                                  setShowNotifPopover(false);
                                }}
                                className="mt-1.5 text-[10px] font-black text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                              >
                                <span>{notif.actionLabel || 'Action'} →</span>
                              </button>
                            )}
                          </div>

                          <div className="flex flex-col items-center gap-1">
                            {!notif.read && (
                              <button
                                onClick={() => markNotificationAsRead(notif.id)}
                                className="text-sky-600 hover:text-sky-700 dark:text-sky-400 p-0.5"
                                title="Mark read"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => dismissNotification(notif.id)}
                              className="text-slate-400 hover:text-rose-500 p-0.5"
                              title="Dismiss"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setShowNotifPopover(false);
                        setIsNotifModalOpen(true);
                      }}
                      className="w-full py-1.5 text-center text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 hover:bg-teal-100 rounded-xl transition-colors"
                    >
                      View All {notifications.length} Notifications & Settings
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="shrink-0 rounded-full border border-slate-200 bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Logout Button */}
            <button
              onClick={() => void handleSignOut()}
              className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
              title="Log out safely"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>

            {/* User Genotype Tag */}
            {isAuthenticated ? (
              <button
                onClick={() => setActiveTab('auth')}
                className="hidden md:flex shrink-0 items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700 hover:opacity-80 transition-opacity cursor-pointer text-left"
                title="Manage Supabase Account & Auth"
              >
                <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 flex items-center justify-center text-xs font-bold text-rose-700 dark:text-rose-300">
                  {userProfile.genotype}
                </div>
                <div className="text-left text-[11px]">
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[100px]">
                    {userProfile.name?.split(' ')[0] || 'Guest'}
                  </p>
                  <p className="text-slate-400 flex items-center gap-0.5">
                    <Droplet className="w-2.5 h-2.5 text-rose-500 fill-rose-500" /> {userProfile.bloodGroup}
                  </p>
                </div>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Full Notification Center Modal */}
      <NotificationCenterModal
        isOpen={isNotifModalOpen}
        onClose={() => setIsNotifModalOpen(false)}
      />
    </>
  );
};