import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NotificationType } from '../types';
import { buildNotificationDigest } from '../lib/notificationWorkflow';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Trash2,
  Volume2,
  VolumeX,
  Search,
  Filter,
  Pill,
  Droplet,
  Sun,
  AlertTriangle,
  Calendar,
  Activity,
  MessageSquare,
  Sliders,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock3,
  Zap,
  BrainCircuit,
  Pin,
} from 'lucide-react';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    notifications,
    unreadNotificationsCount,
    notificationSettings,
    updateNotificationSettings,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    dismissNotification,
    clearAllNotifications,
    requestBrowserPushPermission,
    triggerTestNotification,
    setActiveTab,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | NotificationType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  if (!isOpen) return null;

  const digest = buildNotificationDigest(notifications);

  // Filter logic
  const filteredNotifications = notifications.filter((notif) => {
    // Category/Unread filter
    if (activeFilter === 'unread' && notif.read) return false;
    if (activeFilter !== 'all' && activeFilter !== 'unread' && notif.type !== activeFilter) return false;

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        notif.title.toLowerCase().includes(q) ||
        notif.message.toLowerCase().includes(q) ||
        notif.type.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getCategoryIcon = (type: NotificationType) => {
    switch (type) {
      case 'medication':
        return <Pill className="w-4 h-4 text-purple-500" />;
      case 'hydration':
        return <Droplet className="w-4 h-4 text-sky-500" />;
      case 'weather':
        return <Sun className="w-4 h-4 text-amber-500" />;
      case 'emergency':
        return <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />;
      case 'appointment':
        return <Calendar className="w-4 h-4 text-teal-500" />;
      case 'lab':
        return <Activity className="w-4 h-4 text-indigo-500" />;
      case 'community':
        return <MessageSquare className="w-4 h-4 text-emerald-500" />;
      case 'education':
        return <Sparkles className="w-4 h-4 text-fuchsia-500" />;
      case 'ai':
        return <BrainCircuit className="w-4 h-4 text-violet-500" />;
      case 'automation':
        return <Zap className="w-4 h-4 text-cyan-500" />;
      case 'vaccine':
        return <ShieldCheck className="w-4 h-4 text-emerald-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return (
          <span className="px-1.5 py-0.5 text-[9px] font-black rounded bg-rose-500 text-white uppercase tracking-wider animate-pulse">
            URGENT
          </span>
        );
      case 'high':
        return (
          <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-amber-500 text-white uppercase tracking-wider">
            HIGH
          </span>
        );
      case 'medium':
        return (
          <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 uppercase tracking-wider">
            MEDIUM
          </span>
        );
      default:
        return (
          <span className="px-1.5 py-0.5 text-[9px] font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase tracking-wider">
            INFO
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400">
              <Bell className="w-6 h-6" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                  {unreadNotificationsCount}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Notification Center
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 uppercase">
                  Real-time Alerts
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage automated medication, hydration, weather & emergency warnings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                showSettings
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title="Notification Preferences & Sound Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Browser Push & Sound Action Banner */}
        <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-sky-950 p-3.5 px-5 text-white flex flex-wrap items-center justify-between gap-3 border-b border-teal-800/50">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0" />
            <div className="text-xs">
              <p className="font-extrabold text-teal-200">
                Web Push Alerts:{' '}
                <span className={notificationSettings.browserPushEnabled ? 'text-emerald-400' : 'text-amber-400'}>
                  {notificationSettings.browserPushEnabled ? 'ENABLED' : 'DISABLED'}
                </span>
              </p>
              <p className="text-[11px] text-slate-300">
                Get lockscreen alerts for Hydroxyurea dose alarms & crisis warnings.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!notificationSettings.browserPushEnabled && (
              <button
                onClick={requestBrowserPushPermission}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-md cursor-pointer transition-all active:scale-95"
              >
                Enable Desktop/Mobile Push
              </button>
            )}

            {/* Sound Toggle */}
            <button
              onClick={() => updateNotificationSettings({ soundEnabled: !notificationSettings.soundEnabled })}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer border border-white/10"
              title="Toggle Audio Beep on Alerts"
            >
              {notificationSettings.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sound ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Preferences Panel */}
        {showSettings && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 space-y-3 animate-in slide-in-from-top duration-200 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900 dark:text-white uppercase text-[11px] tracking-wider flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-teal-500" /> Alert Category Preferences
              </h4>
              <div className="rounded-full bg-teal-100 dark:bg-teal-950/70 px-2 py-1 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                {digest.unreadCount} unread
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">💊 Medication & Pill Alarms</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.medicationReminders}
                  onChange={(e) => updateNotificationSettings({ medicationReminders: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">💧 Daily Hydration Prompts</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.hydrationAlerts}
                  onChange={(e) => updateNotificationSettings({ hydrationAlerts: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">☀️ Weather & Heatwave Warnings</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.weatherCrisisWarnings}
                  onChange={(e) => updateNotificationSettings({ weatherCrisisWarnings: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">🏥 Lab & Refill Reminders</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.labRefillReminders}
                  onChange={(e) => updateNotificationSettings({ labRefillReminders: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">🧠 Smart AI Reminders</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.aiInsights}
                  onChange={(e) => updateNotificationSettings({ aiInsights: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <span className="font-medium text-slate-800 dark:text-slate-200">🌙 Quiet Hours</span>
                <input
                  type="checkbox"
                  checked={notificationSettings.quietHours.enabled}
                  onChange={(e) => updateNotificationSettings({ quietHours: { ...notificationSettings.quietHours, enabled: e.target.checked } })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
              </label>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Simulate an alert to test sound & browser triggers:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => triggerTestNotification('medication')}
                  className="px-2 py-1 text-[10px] font-bold rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:opacity-80"
                >
                  + Med Alert
                </button>
                <button
                  onClick={() => triggerTestNotification('weather')}
                  className="px-2 py-1 text-[10px] font-bold rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 hover:opacity-80"
                >
                  + Weather Alert
                </button>
                <button
                  onClick={() => triggerTestNotification('emergency')}
                  className="px-2 py-1 text-[10px] font-bold rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 hover:opacity-80"
                >
                  + SOS Alert
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="p-3 sm:p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search alerts (e.g. Hydroxyurea, Heatwave, LUTH)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {unreadNotificationsCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/80 hover:bg-teal-100 dark:hover:bg-teal-900 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer border border-teal-200 dark:border-teal-800 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Read All
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All ({notifications.length})
            </button>

            <button
              onClick={() => setActiveFilter('unread')}
              className={`px-3 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                activeFilter === 'unread'
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Unread ({unreadNotificationsCount})
            </button>

            <button
              onClick={() => setActiveFilter('medication')}
              className={`px-2.5 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'medication'
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
              }`}
            >
              💊 Meds
            </button>

            <button
              onClick={() => setActiveFilter('weather')}
              className={`px-2.5 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'weather'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}
            >
              ☀️ Weather
            </button>

            <button
              onClick={() => setActiveFilter('emergency')}
              className={`px-2.5 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'emergency'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              }`}
            >
              🚨 Emergency
            </button>

            <button
              onClick={() => setActiveFilter('lab')}
              className={`px-2.5 py-1 rounded-full font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'lab'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              }`}
            >
              🔬 Labs
            </button>
          </div>
        </div>

        {/* Notifications Main List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 max-h-[420px]">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Bell className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                No notifications found
              </p>
              <p className="text-xs text-slate-400">
                {searchQuery
                  ? 'Try clearing your search query.'
                  : 'You are all caught up! New automated health alerts will appear here.'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3 sm:p-3.5 rounded-2xl border transition-all flex items-start gap-3 relative group ${
                  !notif.read
                    ? 'bg-sky-50/60 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                {/* Category Icon Badge */}
                <div className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 shrink-0 mt-0.5">
                  {getCategoryIcon(notif.type)}
                  {notif.pinned && (
                    <span className="absolute -top-1 -right-1 rounded-full bg-amber-500 text-white p-0.5">
                      <Pin className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <h4
                        className={`text-xs sm:text-sm font-extrabold truncate ${
                          !notif.read
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {notif.title}
                      </h4>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {getPriorityBadge(notif.priority)}
                      <span className="text-[10px] text-slate-400 font-medium">
                        {notif.timestamp}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5">
                      <Clock3 className="w-3 h-3" /> {notif.scheduledFor || notif.timestamp}
                    </span>
                    {notif.channel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5">
                        <Bell className="w-3 h-3" /> {notif.channel}
                      </span>
                    )}
                    {notif.deliveryStatus && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5">
                        <ShieldCheck className="w-3 h-3" /> {notif.deliveryStatus}
                      </span>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-700/60 mt-2">
                    {notif.actionTab ? (
                      <button
                        onClick={() => {
                          if (!notif.read) markNotificationAsRead(notif.id);
                          setActiveTab(notif.actionTab!);
                          onClose();
                        }}
                        className="px-2.5 py-1 text-xs font-extrabold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>{notif.actionLabel || 'Open'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-1">
                      {!notif.read && (
                        <button
                          onClick={() => markNotificationAsRead(notif.id)}
                          className="px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg flex items-center gap-1 cursor-pointer"
                          title="Mark as Read"
                        >
                          <Check className="w-3 h-3 text-teal-500" />
                          <span>Mark Read</span>
                        </button>
                      )}

                      <button
                        onClick={() => dismissNotification(notif.id)}
                        className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                        title="Dismiss Alert"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between text-xs">
          <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
            Showing {filteredNotifications.length} of {notifications.length} alerts
          </p>

          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-extrabold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
