import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  UserProfile,
  Role,
  Genotype,
  BloodGroup,
  PainEntry,
  VitalsLog,
  Medication,
  LabResult,
  HospitalRecord,
  Recipe,
  EducationalArticle,
  BreakthroughNews,
  CommunityPost,
  NigerianHospital,
  AppNotification,
  NotificationSettings,
  NotificationType,
  NotificationPriority,
  PublicHealthAnnouncement,
  AppointmentItem,
  PreventiveReminder,
  DailyChecklistItem,
  DailyCheckinEntry,
  DailyJournalEntry,
  AchievementItem,
  StreakData,
  DashboardWidgetId,
  MedicalProfile,
  MedicalDocument,
  TimelineEvent,
  CaregiverShare,
  AuditLogEntry,
  ProfileCompletenessBreakdown,
  DoctorNote,
} from '../types';
import {
  logWaterToSupabase,
  fetchPainCrisesFromSupabase,
  savePainLogToSupabase,
  saveVitalsLogToSupabase,
  updateChecklistInSupabase,
  saveWidgetPreferencesToSupabase,
  setupSupabaseRealtimeSubscriptions,
  isOnline,
  fetchLaboratoryResultsFromSupabase,
  saveLaboratoryResultToSupabase,
  fetchAppointmentDataFromSupabase,
} from '../lib/supabaseService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { shouldRespectQuietHours } from '../lib/notificationWorkflow';
import { useAuth } from './AuthContext';

interface AppContextType {
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  switchRole: (role: Role) => void;
  
  // Medical EHR & Profile State
  medicalProfile: MedicalProfile;
  updateMedicalProfile: (profile: Partial<MedicalProfile>) => void;
  medicalDocuments: MedicalDocument[];
  addMedicalDocument: (doc: Omit<MedicalDocument, 'id' | 'dateUploaded' | 'version' | 'isVerified'>) => void;
  deleteMedicalDocument: (id: string) => void;
  timelineEvents: TimelineEvent[];
  addTimelineEvent: (event: Omit<TimelineEvent, 'id'>) => void;
  caregiverShares: CaregiverShare[];
  addCaregiverShare: (share: Omit<CaregiverShare, 'id' | 'dateShared' | 'inviteCode' | 'status'>) => void;
  revokeCaregiverShare: (id: string) => void;
  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, details: string) => void;
  doctorNotes: DoctorNote[];
  addDoctorNote: (note: Omit<DoctorNote, 'id' | 'date'>) => void;
  profileCompleteness: ProfileCompletenessBreakdown;

  // Hydration state
  waterIntakeLiters: number;
  waterGoalLiters: number;
  addWaterIntake: (amountLiters: number) => void;
  resetWaterIntake: () => void;

  // Pain logs
  painHistory: PainEntry[];
  addPainEntry: (entry: Omit<PainEntry, 'id' | 'timestamp'>) => void;
  currentPainScore: number;

  // Vitals
  vitalsLogs: VitalsLog[];
  addVitalsLog: (log: Omit<VitalsLog, 'id' | 'timestamp'>) => void;

  // Medications
  medications: Medication[];
  toggleMedicationTaken: (id: string) => void;
  addMedication: (med: Omit<Medication, 'id'>) => void;

  // Lab Results
  labResults: LabResult[];
  addLabResult: (result: Omit<LabResult, 'id'>) => void;

  // Hospital Records
  hospitalRecords: HospitalRecord[];
  addHospitalRecord: (record: Omit<HospitalRecord, 'id'>) => void;

  // Appointments & Reminders
  appointments: AppointmentItem[];
  addAppointment: (appointment: Omit<AppointmentItem, 'id'>) => void;
  preventiveReminders: PreventiveReminder[];
  addPreventiveReminder: (reminder: Omit<PreventiveReminder, 'id'>) => void;

  // Daily Checklist
  dailyChecklist: DailyChecklistItem[];
  toggleChecklistItem: (id: string) => void;

  // Daily Check-ins & Journal
  dailyCheckins: DailyCheckinEntry[];
  journalEntries: DailyJournalEntry[];
  addDailyCheckin: (entry: Omit<DailyCheckinEntry, 'id' | 'date'>) => void;
  addJournalEntry: (entry: DailyJournalEntry) => void;

  // Announcements & Insights
  publicHealthAnnouncements: PublicHealthAnnouncement[];
  achievements: AchievementItem[];
  streakData: StreakData;

  // Dashboard Widget Ordering & Customization
  widgetOrder: DashboardWidgetId[];
  hiddenWidgets: DashboardWidgetId[];
  reorderWidgets: (newOrder: DashboardWidgetId[]) => void;
  toggleWidgetVisibility: (widgetId: DashboardWidgetId) => void;
  resetWidgetLayout: () => void;
  isRealtimeConnected: boolean;

  // Emergency SOS
  isEmergencyActive: boolean;
  triggerEmergencySOS: () => void;
  cancelEmergencySOS: () => void;

  // Dark Mode
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Calculated Health Score (0 - 100)
  healthScore: number;
  crisisRiskLevel: 'LOW' | 'MODERATE' | 'HIGH';

  // Content
  recipes: Recipe[];
  articles: EducationalArticle[];
  breakthroughs: BreakthroughNews[];
  communityPosts: CommunityPost[];
  addCommunityPost: (post: Omit<CommunityPost, 'id' | 'timestamp' | 'likesCount' | 'commentsCount'>) => void;
  hospitals: NigerianHospital[];

  // Active Tab navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Rich Notification System
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  notificationSettings: NotificationSettings;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  addNotification: (
    input: string | {
      title?: string;
      message: string;
      type?: NotificationType;
      priority?: NotificationPriority;
      actionTab?: string;
      actionLabel?: string;
      pinned?: boolean;
      channel?: 'in_app' | 'push' | 'sms' | 'email';
      source?: 'system' | 'automation' | 'ai';
      deliveryStatus?: 'pending' | 'sent' | 'delivered' | 'failed';
      scheduledFor?: string;
      metadata?: Record<string, string | number | boolean | undefined>;
    }
  ) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  requestBrowserPushPermission: () => Promise<boolean>;
  triggerTestNotification: (type?: NotificationType) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'sicklecare_ai_state_v2';

const createEmptyUserProfile = (): UserProfile => ({
  id: '',
  name: '',
  email: '',
  role: 'patient',
  genotype: 'SS',
  bloodGroup: 'O+',
  location: '',
  primaryHospital: '',
  primaryDoctor: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  emergencyContactRelation: '',
  age: 0,
} as UserProfile);

const createEmptyMedicalProfile = (): MedicalProfile => ({
  userId: '',
  genotype: 'SS',
  bloodGroup: 'O+',
  rhesusFactor: '+',
  baselineHbGdl: 0,
  usualOxygenSaturationPct: 0,
  usualBloodPressure: '',
  usualWeightKg: 0,
  usualHeightCm: 0,
  bmi: 0,
  primaryDiagnosis: '',
  ageAtDiagnosis: 0,
  haematologistName: '',
  primaryHospital: '',
  medicalConditions: [],
  foodAllergies: [],
  drugAllergies: [],
  latexAllergy: false,
  vaccinations: [],
  currentMedications: [],
  previousMedications: [],
  medicationIntolerances: [],
  bloodTransfusionHistory: { totalUnitsReceived: 0 },
  exchangeTransfusionHistory: { performed: false },
  stemCellTransplantHistory: { eligibleOrCompleted: false, status: 'None' },
  geneTherapyHistory: { status: 'None' },
  previousAdmissionsCount: 0,
  icuAdmissionsCount: 0,
  surgicalHistory: [],
  familyMedicalHistory: '',
  lifestyle: {
    smokingStatus: 'Never',
    alcoholUse: 'None',
    exerciseLevel: 'Sedentary',
    hydrationHabits: '',
    sleepHabitsHours: 0,
    dietaryPreferences: '',
  },
  painProfile: { frequencyPerYear: 0, commonTriggers: [], commonLocations: [] },
  knownComplications: {
    acuteChestSyndrome: false,
    stroke: false,
    legUlcers: false,
    kidneyDisease: false,
    gallstones: false,
    retinopathy: false,
    pulmonaryHypertension: false,
    priapism: false,
    avascularNecrosis: false,
    cardiacProblems: false,
    neurologicalComplications: false,
    otherConditions: [],
  },
} as MedicalProfile);

const createEmptyNotificationSettings = (): NotificationSettings => ({
  medicationReminders: true,
  hydrationAlerts: true,
  weatherCrisisWarnings: true,
  labRefillReminders: true,
  communityUpdates: true,
  educationUpdates: true,
  aiInsights: true,
  browserPushEnabled: false,
  soundEnabled: true,
  quietHours: { enabled: true, start: '22:00', end: '06:00' },
  enableSmartReminders: true,
  allowUrgentBypass: true,
  channels: ['in_app', 'push'],
  digestMode: 'daily',
});

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const resetAppState = () => {
    setUserProfile(createEmptyUserProfile());
    setMedicalProfile(createEmptyMedicalProfile());
    setMedicalDocuments([]);
    setTimelineEvents([]);
    setCaregiverShares([]);
    setAuditLogs([]);
    setDoctorNotes([]);
    setWaterIntakeLiters(0);
    setPainHistory([]);
    setVitalsLogs([]);
    setMedications([]);
    setLabResults([]);
    setHospitalRecords([]);
    setAppointments([]);
    setPreventiveReminders([]);
    setDailyChecklist([]);
    setDailyCheckins([]);
    setJournalEntries([]);
    setWidgetOrder([]);
    setHiddenWidgets([]);
    setCommunityPosts([]);
    setNotifications([]);
    setNotificationSettings(createEmptyNotificationSettings());
    setDarkMode(false);
    setActiveTab('dashboard');
    setIsEmergencyActive(false);
    setIsRealtimeConnected(isSupabaseConfigured && isOnline());
    setWaterGoalLiters(3.5);
  };

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_user`);
    return saved ? JSON.parse(saved) : createEmptyUserProfile();
  });

  const [medicalProfile, setMedicalProfile] = useState<MedicalProfile>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_medical_profile`);
    return saved ? JSON.parse(saved) : createEmptyMedicalProfile();
  });

  const [medicalDocuments, setMedicalDocuments] = useState<MedicalDocument[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_medical_documents`);
    return saved ? JSON.parse(saved) : [];
  });

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_timeline_events`);
    return saved ? JSON.parse(saved) : [];
  });

  const [caregiverShares, setCaregiverShares] = useState<CaregiverShare[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_caregiver_shares`);
    return saved ? JSON.parse(saved) : [];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_audit_logs`);
    return saved ? JSON.parse(saved) : [];
  });

  const [doctorNotes, setDoctorNotes] = useState<DoctorNote[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_doctor_notes`);
    return saved ? JSON.parse(saved) : [];
  });

  const [waterIntakeLiters, setWaterIntakeLiters] = useState<number>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_water`);
    return saved ? parseFloat(saved) : 0;
  });

  const [waterGoalLiters, setWaterGoalLiters] = useState<number>(3.5);

  const [painHistory, setPainHistory] = useState<PainEntry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_pain`);
    return saved ? JSON.parse(saved) : [];
  });

  const [vitalsLogs, setVitalsLogs] = useState<VitalsLog[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_vitals`);
    return saved ? JSON.parse(saved) : [];
  });

  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_meds`);
    return saved ? JSON.parse(saved) : [];
  });

  const [labResults, setLabResults] = useState<LabResult[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_labs`);
    return saved ? JSON.parse(saved) : [];
  });

  const [hospitalRecords, setHospitalRecords] = useState<HospitalRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_hospital`);
    return saved ? JSON.parse(saved) : [];
  });

  const [appointments, setAppointments] = useState<AppointmentItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_appointments`);
    return saved ? JSON.parse(saved) : [];
  });

  const [preventiveReminders, setPreventiveReminders] = useState<PreventiveReminder[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_preventive_reminders`);
    return saved ? JSON.parse(saved) : [];
  });

  const [dailyChecklist, setDailyChecklist] = useState<DailyChecklistItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_daily_checklist`);
    return saved ? JSON.parse(saved) : [];
  });

  const [dailyCheckins, setDailyCheckins] = useState<DailyCheckinEntry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_daily_checkins`);
    return saved ? JSON.parse(saved) : [];
  });

  const [journalEntries, setJournalEntries] = useState<DailyJournalEntry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_journal_entries`);
    return saved ? JSON.parse(saved) : [];
  });

  const [publicHealthAnnouncements] = useState<PublicHealthAnnouncement[]>([]);
  const [achievements] = useState<AchievementItem[]>([]);
  const [streakData] = useState<StreakData>({ currentStreakDays: 0, longestStreakDays: 0, lastLoggedDate: '', weeklyGoalTarget: 0, weeklyGoalCompleted: 0 });

  const [widgetOrder, setWidgetOrder] = useState<DashboardWidgetId[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_widget_order`);
    return saved ? JSON.parse(saved) : [];
  });

  const [hiddenWidgets, setHiddenWidgets] = useState<DashboardWidgetId[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_hidden_widgets`);
    return saved ? JSON.parse(saved) : [];
  });

  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_community`);
    return saved ? JSON.parse(saved) : [];
  });

  const [isEmergencyActive, setIsEmergencyActive] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_darkmode`);
    return saved ? JSON.parse(saved) : false;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean>(isSupabaseConfigured && isOnline());

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_notifications_v2`);
    return saved ? JSON.parse(saved) : [];
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_notif_settings`);
    return saved ? JSON.parse(saved) : createEmptyNotificationSettings();
  });

  useEffect(() => {
    const clearStoredAppState = () => {
      const keys = [
        `${STORAGE_KEY}_user`,
        `${STORAGE_KEY}_medical_profile`,
        `${STORAGE_KEY}_medical_documents`,
        `${STORAGE_KEY}_timeline_events`,
        `${STORAGE_KEY}_caregiver_shares`,
        `${STORAGE_KEY}_audit_logs`,
        `${STORAGE_KEY}_doctor_notes`,
        `${STORAGE_KEY}_water`,
        `${STORAGE_KEY}_pain`,
        `${STORAGE_KEY}_vitals`,
        `${STORAGE_KEY}_meds`,
        `${STORAGE_KEY}_labs`,
        `${STORAGE_KEY}_hospital`,
        `${STORAGE_KEY}_appointments`,
        `${STORAGE_KEY}_preventive_reminders`,
        `${STORAGE_KEY}_daily_checklist`,
        `${STORAGE_KEY}_daily_checkins`,
        `${STORAGE_KEY}_journal_entries`,
        `${STORAGE_KEY}_widget_order`,
        `${STORAGE_KEY}_hidden_widgets`,
        `${STORAGE_KEY}_community`,
        `${STORAGE_KEY}_notifications_v2`,
        `${STORAGE_KEY}_notif_settings`,
        `${STORAGE_KEY}_darkmode`,
      ];
      keys.forEach((key) => localStorage.removeItem(key));
      resetAppState();
    };

    window.addEventListener('sicklecare:clear-session', clearStoredAppState);
    return () => window.removeEventListener('sicklecare:clear-session', clearStoredAppState);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadRemoteData = async () => {
      if (!isSupabaseConfigured || !supabase || !user?.id) return;

      const [{ data: profileData }, { data: patientData }, remotePain, remoteLabs, appointmentData] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('patients').select('*').eq('id', user.id).maybeSingle(),
        fetchPainCrisesFromSupabase(),
        fetchLaboratoryResultsFromSupabase(),
        fetchAppointmentDataFromSupabase(),
      ]);

      if (!isMounted) return;

      if (profileData) {
        setUserProfile((prev) => ({
          ...prev,
          id: profileData.id || prev.id,
          name: profileData.name || prev.name,
          email: profileData.email || prev.email,
          role: (profileData.role || prev.role) as Role,
          genotype: (profileData.genotype || prev.genotype) as Genotype,
          bloodGroup: (profileData.blood_group || prev.bloodGroup) as BloodGroup,
          location: profileData.location || prev.location,
          primaryHospital: profileData.primary_hospital || prev.primaryHospital,
          avatarUrl: profileData.avatar_url || prev.avatarUrl,
        }));
      }

      if (patientData) {
        setMedicalProfile((prev) => ({
          ...prev,
          genotype: (patientData.genotype || prev.genotype) as Genotype,
          bloodGroup: (patientData.blood_group || prev.bloodGroup) as BloodGroup,
          primaryHospital: patientData.primary_hospital || prev.primaryHospital,
          primaryDiagnosis: patientData.primary_diagnosis || prev.primaryDiagnosis,
        }));
      }

      if (Array.isArray(remotePain) && remotePain.length > 0) {
        setPainHistory(remotePain);
      }

      if (Array.isArray(remoteLabs) && remoteLabs.length > 0) {
        setLabResults(remoteLabs);
      }

      if (appointmentData?.appointments?.length) {
        setAppointments(appointmentData.appointments);
      }
    };

    void loadRemoteData();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Persist State to LocalStorage (Offline Mode Support)
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(userProfile));
    localStorage.setItem(`${STORAGE_KEY}_medical_profile`, JSON.stringify(medicalProfile));
    localStorage.setItem(`${STORAGE_KEY}_medical_documents`, JSON.stringify(medicalDocuments));
    localStorage.setItem(`${STORAGE_KEY}_timeline_events`, JSON.stringify(timelineEvents));
    localStorage.setItem(`${STORAGE_KEY}_caregiver_shares`, JSON.stringify(caregiverShares));
    localStorage.setItem(`${STORAGE_KEY}_audit_logs`, JSON.stringify(auditLogs));
    localStorage.setItem(`${STORAGE_KEY}_doctor_notes`, JSON.stringify(doctorNotes));
    localStorage.setItem(`${STORAGE_KEY}_water`, waterIntakeLiters.toString());
    localStorage.setItem(`${STORAGE_KEY}_pain`, JSON.stringify(painHistory));
    localStorage.setItem(`${STORAGE_KEY}_vitals`, JSON.stringify(vitalsLogs));
    localStorage.setItem(`${STORAGE_KEY}_meds`, JSON.stringify(medications));
    localStorage.setItem(`${STORAGE_KEY}_labs`, JSON.stringify(labResults));
    localStorage.setItem(`${STORAGE_KEY}_appointments`, JSON.stringify(appointments));
    localStorage.setItem(`${STORAGE_KEY}_preventive_reminders`, JSON.stringify(preventiveReminders));
    localStorage.setItem(`${STORAGE_KEY}_daily_checklist`, JSON.stringify(dailyChecklist));
    localStorage.setItem(`${STORAGE_KEY}_daily_checkins`, JSON.stringify(dailyCheckins));
    localStorage.setItem(`${STORAGE_KEY}_journal_entries`, JSON.stringify(journalEntries));
    localStorage.setItem(`${STORAGE_KEY}_widget_order`, JSON.stringify(widgetOrder));
    localStorage.setItem(`${STORAGE_KEY}_hidden_widgets`, JSON.stringify(hiddenWidgets));
    localStorage.setItem(`${STORAGE_KEY}_notifications_v2`, JSON.stringify(notifications));
    localStorage.setItem(`${STORAGE_KEY}_notif_settings`, JSON.stringify(notificationSettings));
  }, [
    userProfile,
    medicalProfile,
    medicalDocuments,
    timelineEvents,
    caregiverShares,
    auditLogs,
    doctorNotes,
    waterIntakeLiters,
    painHistory,
    vitalsLogs,
    medications,
    labResults,
    appointments,
    preventiveReminders,
    dailyChecklist,
    dailyCheckins,
    journalEntries,
    widgetOrder,
    hiddenWidgets,
    notifications,
    notificationSettings,
  ]);

  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-NG', { dateStyle: 'short', timeStyle: 'short' }),
      action,
      actorName: userProfile.name || 'Patient',
      actorRole: userProfile.role || 'patient',
      ipOrDevice: 'SickleCare Web/Mobile App',
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const updateMedicalProfile = (updated: Partial<MedicalProfile>) => {
    setMedicalProfile((prev) => {
      const newProf = { ...prev, ...updated };
      return newProf;
    });
    addAuditLog('Medical Profile Updated', 'Updated clinical genotype, baseline vitals, or allergies.');
  };

  const addMedicalDocument = (doc: Omit<MedicalDocument, 'id' | 'dateUploaded' | 'version' | 'isVerified'>) => {
    const newDoc: MedicalDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      dateUploaded: new Date().toISOString().split('T')[0],
      version: 1,
      isVerified: true,
    };
    setMedicalDocuments((prev) => [newDoc, ...prev]);

    // Also create timeline event
    addTimelineEvent({
      date: newDoc.dateUploaded,
      year: new Date().getFullYear(),
      month: new Date().toLocaleString('default', { month: 'long' }),
      title: `Document Uploaded: ${newDoc.title}`,
      category: 'lab',
      hospital: newDoc.hospitalName || 'Health Center',
      description: `Uploaded digital record under ${newDoc.category}. Notes: ${newDoc.notes || 'None'}`,
      severity: 'Mild',
    });

    addAuditLog('Document Uploaded', `Uploaded ${newDoc.title} (${newDoc.category}).`);
  };

  const deleteMedicalDocument = (id: string) => {
    setMedicalDocuments((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('Document Deleted', `Removed medical record document ID ${id}.`);
  };

  const addTimelineEvent = (event: Omit<TimelineEvent, 'id'>) => {
    const newEv: TimelineEvent = {
      ...event,
      id: `tl-${Date.now()}`,
    };
    setTimelineEvents((prev) => [newEv, ...prev]);
  };

  const addCaregiverShare = (share: Omit<CaregiverShare, 'id' | 'dateShared' | 'inviteCode' | 'status'>) => {
    const code = `SICKLE-CARE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newShare: CaregiverShare = {
      ...share,
      id: `cg-${Date.now()}`,
      inviteCode: code,
      dateShared: new Date().toISOString().split('T')[0],
      status: 'active',
    };
    setCaregiverShares((prev) => [newShare, ...prev]);
    addAuditLog('Caregiver Access Created', `Granted ${share.permissionLevel} access to ${share.sharedWithName}. Code: ${code}`);
  };

  const revokeCaregiverShare = (id: string) => {
    setCaregiverShares((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'expired' } : c)));
    addAuditLog('Caregiver Access Revoked', `Revoked access for caregiver ID ${id}.`);
  };

  const addDoctorNote = (note: Omit<DoctorNote, 'id' | 'date'>) => {
    const newNote: DoctorNote = {
      ...note,
      id: `docnote-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setDoctorNotes((prev) => [newNote, ...prev]);

    // Create timeline event for consultation note
    addTimelineEvent({
      date: newNote.date,
      year: new Date().getFullYear(),
      month: new Date().toLocaleString('default', { month: 'long' }),
      title: `Doctor Consultation Note (${newNote.doctorName})`,
      category: 'clinic_visit',
      hospital: newNote.hospitalName,
      doctor: newNote.doctorName,
      description: newNote.consultationSummary,
      severity: 'Mild',
    });

    addAuditLog('Consultation Note Recorded', `Added clinical consultation note by ${newNote.doctorName}`);
  };

  const calculateCompleteness = (): ProfileCompletenessBreakdown => {
    let medicalPoints = 0;
    let emergencyPoints = 0;
    let medPoints = 0;
    let labPoints = 0;
    let insurancePoints = 0;
    const recommendations: string[] = [];

    // Medical Checklist (Max 100)
    if (medicalProfile.genotype) medicalPoints += 15;
    if (medicalProfile.bloodGroup) medicalPoints += 15;
    if (medicalProfile.baselineHbGdl) medicalPoints += 15;
    if (medicalProfile.haematologistName) medicalPoints += 15;
    if (medicalProfile.vaccinations.length >= 4) medicalPoints += 20;
    else recommendations.push('Log all required SCD vaccinations (PCV13, PPSV23, Meningococcal ACWY).');
    if (medicalProfile.drugAllergies.length > 0) medicalPoints += 20;
    else recommendations.push('Confirm drug allergies or mark as "No known drug allergies".');

    // Emergency Readiness (Max 100)
    if (userProfile.emergencyContactName && userProfile.emergencyContactPhone) emergencyPoints += 30;
    else recommendations.push('Add a primary Emergency Contact name and phone number.');
    if (userProfile.nextOfKinName && userProfile.nextOfKinPhone) emergencyPoints += 25;
    else recommendations.push('Specify Next of Kin details for hospital emergency verification.');
    if (userProfile.hospitalRegistrationNumber) emergencyPoints += 25;
    else recommendations.push('Add your primary Hospital Registration Number.');
    if (userProfile.homeAddress && userProfile.stateOfResidence) emergencyPoints += 20;
    else recommendations.push('Complete your home address and state of residence.');

    // Medication Completeness (Max 100)
    if (medications.length >= 2) medPoints += 50;
    else recommendations.push('Add all current daily medications (e.g. Hydroxyurea, Folic Acid, Proguanil).');
    const hydroxy = medications.find((m) => m.name.toLowerCase().includes('hydroxyurea'));
    if (hydroxy && hydroxy.dosage) medPoints += 50;
    else recommendations.push('Log your exact Hydroxyurea daily dosage (e.g. 1000mg).');

    // Laboratory Completeness (Max 100)
    if (labResults.length >= 1) labPoints += 50;
    else recommendations.push('Log your recent Full Blood Count or Haemoglobin lab test result.');
    if (medicalDocuments.filter((d) => d.category === 'Laboratory Report' || d.category === 'Blood Test Result').length >= 1) labPoints += 50;
    else recommendations.push('Upload a photo or PDF copy of your lab test report.');

    // Insurance Completeness (Max 100)
    if (userProfile.nhiaInsuranceNumber || userProfile.privateInsurancePolicyNumber) insurancePoints += 100;
    else recommendations.push('Add NHIA or Private HMO policy details to speed up emergency admissions.');

    const overall = Math.round(
      (medicalPoints + emergencyPoints + medPoints + labPoints + insurancePoints) / 5
    );

    return {
      overallPercentage: overall,
      medicalPercentage: Math.min(100, medicalPoints),
      emergencyPercentage: Math.min(100, emergencyPoints),
      medicationPercentage: Math.min(100, medPoints),
      laboratoryPercentage: Math.min(100, labPoints),
      insurancePercentage: Math.min(100, insurancePoints),
      recommendations,
    };
  };

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_darkmode`, JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Real-time Supabase Listeners Setup
  useEffect(() => {
    if (isSupabaseConfigured) {
      setIsRealtimeConnected(true);
      const cleanup = setupSupabaseRealtimeSubscriptions(
        (waterPayload) => {
          if (waterPayload.new?.amount_ml) {
            const addedLiters = waterPayload.new.amount_ml / 1000;
            setWaterIntakeLiters((prev) => Math.min(6.0, parseFloat((prev + addedLiters).toFixed(2))));
          }
        },
        (painPayload) => {
          if (painPayload.new) {
            const newPain: PainEntry = {
              id: painPayload.new.id || `pain-${Date.now()}`,
              timestamp: 'Just now',
              score: painPayload.new.score,
              locations: painPayload.new.locations || [],
              triggers: painPayload.new.triggers || [],
              symptoms: painPayload.new.symptoms || [],
              interventions: painPayload.new.interventions || [],
              notes: painPayload.new.notes,
            };
            setPainHistory((prev) => [newPain, ...prev]);
          }
        },
        undefined,
        (checklistPayload) => {
          if (checklistPayload.new) {
            setDailyChecklist((prev) =>
              prev.map((item) =>
                item.taskKey === checklistPayload.new.task_key
                  ? { ...item, completed: checklistPayload.new.completed }
                  : item
              )
            );
          }
        }
      );
      return () => cleanup();
    }
  }, []);

  const playNotificationSound = (priority: NotificationPriority = 'medium') => {
    if (!notificationSettings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = priority === 'urgent' ? 'sawtooth' : 'sine';
      const freq = priority === 'urgent' ? 880 : priority === 'high' ? 660 : 520;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (priority === 'urgent' ? 0.5 : 0.25));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (priority === 'urgent' ? 0.5 : 0.25));
    } catch {
      // Autoplay fallback
    }
  };

  const sendNativeNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: '/favicon.ico' });
      } catch (e) {
        console.warn('Native notification failed', e);
      }
    }
  };

  const addNotification = (
    input: string | {
      title?: string;
      message: string;
      type?: NotificationType;
      priority?: NotificationPriority;
      actionTab?: string;
      actionLabel?: string;
      pinned?: boolean;
      channel?: 'in_app' | 'push' | 'sms' | 'email';
      source?: 'system' | 'automation' | 'ai';
      deliveryStatus?: 'pending' | 'sent' | 'delivered' | 'failed';
      scheduledFor?: string;
      metadata?: Record<string, string | number | boolean | undefined>;
    }
  ) => {
    let newNotif: AppNotification;
    if (typeof input === 'string') {
      const isUrgent = input.includes('🚨') || input.includes('⚠️');
      const isHigh = input.includes('high') || input.includes('High');
      newNotif = {
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: isUrgent ? 'Emergency Alert' : isHigh ? 'Important Notice' : 'SickleCare Notification',
        message: input,
        timestamp: 'Just now',
        type: input.toLowerCase().includes('med') ? 'medication' :
              input.toLowerCase().includes('water') || input.toLowerCase().includes('hydrat') ? 'hydration' :
              input.toLowerCase().includes('sos') || input.toLowerCase().includes('emergency') ? 'emergency' :
              input.toLowerCase().includes('lab') ? 'lab' : 'system',
        read: false,
        priority: isUrgent ? 'urgent' : isHigh ? 'high' : 'medium',
        channel: notificationSettings.channels[0] || 'in_app',
        source: 'system',
        deliveryStatus: 'sent',
      };
    } else {
      newNotif = {
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: input.title || 'Health Alert',
        message: input.message,
        timestamp: 'Just now',
        type: input.type || 'system',
        read: false,
        priority: input.priority || 'medium',
        actionTab: input.actionTab,
        actionLabel: input.actionLabel,
        pinned: input.pinned,
        channel: input.channel || notificationSettings.channels[0] || 'in_app',
        source: input.source || 'system',
        deliveryStatus: input.deliveryStatus || 'sent',
        scheduledFor: input.scheduledFor,
        metadata: input.metadata,
      };
    }

    const shouldBlockByQuietHours = notificationSettings.quietHours.enabled && shouldRespectQuietHours({
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      quietHours: notificationSettings.quietHours,
      priority: newNotif.priority,
    });

    const quietHoursBlocked = shouldBlockByQuietHours && newNotif.priority !== 'urgent';

    if (quietHoursBlocked) {
      newNotif = { ...newNotif, deliveryStatus: 'pending', scheduledFor: 'delayed until quiet hours end' };
    }

    setNotifications((prev) => [newNotif, ...prev.slice(0, 24)]);
    playNotificationSound(newNotif.priority);

    if (notificationSettings.browserPushEnabled && !quietHoursBlocked) {
      sendNativeNotification(newNotif.title, newNotif.message);
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const updateNotificationSettings = (update: Partial<NotificationSettings>) => {
    setNotificationSettings((prev) => ({ ...prev, ...update }));
  };

  const requestBrowserPushPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      addNotification('Browser notifications are not supported in this browser.');
      return false;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        updateNotificationSettings({ browserPushEnabled: true });
        addNotification({
          title: 'Push Notifications Enabled 🔔',
          message: 'You will now receive desktop & mobile alerts for medication doses, hydration, and weather crisis warnings.',
          type: 'system',
          priority: 'high',
        });
        return true;
      } else {
        updateNotificationSettings({ browserPushEnabled: false });
        addNotification('Notification permission was denied in browser settings.');
        return false;
      }
    } catch {
      return false;
    }
  };

  const triggerTestNotification = (type: NotificationType = 'medication') => {
    const samples: Partial<Record<NotificationType, { title: string; message: string; priority: NotificationPriority; actionTab: string; actionLabel: string }>> = {
      medication: {
        title: 'Medication reminder',
        message: 'Your medication plan has a new reminder to review.',
        priority: 'high',
        actionTab: 'medication',
        actionLabel: 'Review meds',
      },
      hydration: {
        title: 'Hydration reminder',
        message: 'A hydration reminder is available for your care plan.',
        priority: 'medium',
        actionTab: 'nutrition',
        actionLabel: 'Log water',
      },
      weather: {
        title: 'Weather alert',
        message: 'A weather-based wellness alert is available for review.',
        priority: 'urgent',
        actionTab: 'dashboard',
        actionLabel: 'Open alerts',
      },
      emergency: {
        title: 'Emergency support update',
        message: 'Your emergency support workflow has a new update.',
        priority: 'urgent',
        actionTab: 'emergency',
        actionLabel: 'View emergency',
      },
      appointment: {
        title: 'Appointment update',
        message: 'Your care coordination centre has a new appointment update.',
        priority: 'high',
        actionTab: 'appointments',
        actionLabel: 'View appointments',
      },
      lab: {
        title: 'Lab report update',
        message: 'A laboratory result update is ready in your records centre.',
        priority: 'medium',
        actionTab: 'records',
        actionLabel: 'Open labs',
      },
      system: {
        title: 'System update',
        message: 'Your care workspace has a new system update.',
        priority: 'low',
        actionTab: 'dashboard',
        actionLabel: 'Open dashboard',
      },
      community: {
        title: 'Community update',
        message: 'A community update is ready for your review.',
        priority: 'low',
        actionTab: 'community',
        actionLabel: 'Open community',
      },
    };

    const sel = samples[type] || samples.medication;
    if (!sel) {
      return;
    }
    addNotification({
      title: sel.title,
      message: sel.message,
      type,
      priority: sel.priority,
      actionTab: sel.actionTab,
      actionLabel: sel.actionLabel,
    });
  };

  const updateUserProfile = (profileUpdate: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...profileUpdate }));
  };

  const switchRole = (role: Role) => {
    setUserProfile((prev) => ({ ...prev, role }));
    addNotification(`Switched active view role to: ${role.toUpperCase()}`);
  };

  const addWaterIntake = (amount: number) => {
    setWaterIntakeLiters((prev) => Math.min(6.0, parseFloat((prev + amount).toFixed(2))));
    addNotification(`Added +${amount * 1000}ml water. Great hydration!`);
    logWaterToSupabase(Math.round(amount * 1000));
  };

  const resetWaterIntake = () => {
    setWaterIntakeLiters(0);
  };

  const addPainEntry = (entry: Omit<PainEntry, 'id' | 'timestamp'>) => {
    const newEntry: PainEntry = {
      ...entry,
      id: `pain-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setPainHistory((prev) => [newEntry, ...prev]);
    savePainLogToSupabase(entry);

    if (entry.score >= 7) {
      addNotification({
        title: '🚨 High Crisis Pain Score Recorded',
        message: `Pain score ${entry.score}/10 logged. Initiate warm fluids, rest, oral analgesics, or trigger Emergency SOS if unmanaged.`,
        type: 'emergency',
        priority: 'urgent',
        actionTab: 'emergency',
        actionLabel: 'Emergency SOS',
      });
    } else {
      addNotification({
        title: 'Pain Log Recorded',
        message: `Pain score ${entry.score}/10 logged.`,
        type: 'system',
        priority: 'low',
      });
    }
  };

  const currentPainScore = painHistory[0]?.score || 0;

  const addVitalsLog = (log: Omit<VitalsLog, 'id' | 'timestamp'>) => {
    const newLog: VitalsLog = {
      ...log,
      id: `vital-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setVitalsLogs((prev) => [newLog, ...prev]);
    saveVitalsLogToSupabase(log);

    if (log.temperatureC >= 38.0) {
      addNotification({
        title: '⚠️ Fever Alert (>38.0°C)',
        message: `Body temperature recorded at ${log.temperatureC}°C. Consult haematologist immediately.`,
        type: 'emergency',
        priority: 'urgent',
        actionTab: 'doctors',
        actionLabel: 'Call Doctor',
      });
    } else {
      addNotification({
        title: 'Vitals & Sleep/Mood Saved',
        message: 'Sleep, mood, energy & vitals logged.',
        type: 'system',
        priority: 'low',
      });
    }
  };

  const toggleMedicationTaken = (id: string) => {
    setMedications((prev) =>
      prev.map((med) => {
        if (med.id === id) {
          const nextState = !med.takenToday;
          if (nextState) {
            addNotification({
              title: 'Medication Completed',
              message: `Took ${med.name} (${med.dosage}). Well done!`,
              type: 'medication',
              priority: 'low',
            });
          }
          return {
            ...med,
            takenToday: nextState,
            pillsRemaining: nextState ? Math.max(0, med.pillsRemaining - 1) : med.pillsRemaining,
          };
        }
        return med;
      })
    );
  };

  const addMedication = (med: Omit<Medication, 'id'>) => {
    const newMed: Medication = {
      ...med,
      id: `med-${Date.now()}`,
    };
    setMedications((prev) => [...prev, newMed]);
    addNotification({
      title: 'New Prescription Added',
      message: `Scheduled ${med.name} (${med.dosage}).`,
      type: 'medication',
      priority: 'medium',
    });
  };

  const addLabResult = (result: Omit<LabResult, 'id'>) => {
    const newResult: LabResult = {
      ...result,
      id: `lab-${Date.now()}`,
      status: result.status || 'Uploaded',
    };
    setLabResults((prev) => [newResult, ...prev]);
    void saveLaboratoryResultToSupabase(newResult);
    addNotification({
      title: 'Laboratory report saved',
      message: `Stored ${newResult.category || 'lab'} results for your centre.`,
      type: 'lab',
      priority: 'medium',
    });
  };

  const addHospitalRecord = (record: Omit<HospitalRecord, 'id'>) => {
    const newRecord: HospitalRecord = {
      ...record,
      id: `hosp-${Date.now()}`,
    };
    setHospitalRecords((prev) => [newRecord, ...prev]);
  };

  const addAppointment = (appointment: Omit<AppointmentItem, 'id'>) => {
    const newApt: AppointmentItem = {
      ...appointment,
      id: `apt-${Date.now()}`,
    };
    setAppointments((prev) => [newApt, ...prev]);
  };

  const addPreventiveReminder = (reminder: Omit<PreventiveReminder, 'id'>) => {
    const newRem: PreventiveReminder = {
      ...reminder,
      id: `rem-${Date.now()}`,
    };
    setPreventiveReminders((prev) => [newRem, ...prev]);
  };

  const toggleChecklistItem = (id: string) => {
    setDailyChecklist((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = !item.completed;
          updateChecklistInSupabase(item.taskKey, updated);
          return { ...item, completed: updated };
        }
        return item;
      })
    );
  };

  const addDailyCheckin = (entry: Omit<DailyCheckinEntry, 'id' | 'date'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: DailyCheckinEntry = {
      id: `checkin-${Date.now()}`,
      date: today,
      ...entry,
    };
    setDailyCheckins((prev) => [newEntry, ...prev].slice(0, 60));
    addNotification({
      title: 'Daily check-in saved',
      message: 'Your wellbeing update is now part of your daily health history.',
      type: 'system',
      priority: 'low',
    });
  };

  const addJournalEntry = (entry: DailyJournalEntry) => {
    const normalized: DailyJournalEntry = {
      ...entry,
      date: entry.date || new Date().toISOString().split('T')[0],
    };
    setJournalEntries((prev) => [normalized, ...prev].slice(0, 80));
  };

  const reorderWidgets = (newOrder: DashboardWidgetId[]) => {
    setWidgetOrder(newOrder);
    saveWidgetPreferencesToSupabase(newOrder, hiddenWidgets);
  };

  const toggleWidgetVisibility = (widgetId: DashboardWidgetId) => {
    setHiddenWidgets((prev) => {
      const isHidden = prev.includes(widgetId);
      const nextHidden = isHidden ? prev.filter((id) => id !== widgetId) : [...prev, widgetId];
      saveWidgetPreferencesToSupabase(widgetOrder, nextHidden);
      return nextHidden;
    });
  };

  const resetWidgetLayout = () => {
    setWidgetOrder([]);
    setHiddenWidgets([]);
    saveWidgetPreferencesToSupabase([], []);
  };

  const triggerEmergencySOS = () => {
    setIsEmergencyActive(true);
    addNotification({
      title: '🚨 EMERGENCY SOS BROADCAST ACTIVATED',
      message: 'GPS coordinates and LUTH Medical ID dispatched to ER and Next of Kin.',
      type: 'emergency',
      priority: 'urgent',
    });
  };

  const cancelEmergencySOS = () => {
    setIsEmergencyActive(false);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const addCommunityPost = (post: Omit<CommunityPost, 'id' | 'timestamp' | 'likesCount' | 'commentsCount'>) => {
    const newPost: CommunityPost = {
      ...post,
      id: `post-${Date.now()}`,
      timestamp: 'Just now',
      likesCount: 0,
      commentsCount: 0,
    };
    setCommunityPosts((prev) => [newPost, ...prev]);
  };

  // Enhanced Health Score Calculation (0-100)
  const calcHealthScore = (): { score: number; risk: 'LOW' | 'MODERATE' | 'HIGH' } => {
    let score = 88;

    // Water intake penalty/bonus
    const waterRatio = waterIntakeLiters / waterGoalLiters;
    if (waterRatio < 0.5) score -= 22;
    else if (waterRatio < 0.8) score -= 10;
    else if (waterRatio >= 1.0) score += 5;

    // Pain score
    if (currentPainScore >= 7) score -= 35;
    else if (currentPainScore >= 4) score -= 18;
    else if (currentPainScore >= 1) score -= 6;

    // Med compliance
    const medsTaken = medications.filter((m) => m.takenToday).length;
    if (medications.length > 0) {
      const ratio = medsTaken / medications.length;
      if (ratio < 0.5) score -= 15;
      else if (ratio === 1) score += 5;
    }

    // Sleep quality
    const latestVitals = vitalsLogs[0];
    if (latestVitals) {
      if (latestVitals.sleepHours < 6) score -= 8;
      else if (latestVitals.sleepHours >= 7.5) score += 4;
    }

    const finalScore = Math.min(100, Math.max(15, score));
    let risk: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
    if (finalScore < 55) risk = 'HIGH';
    else if (finalScore < 78) risk = 'MODERATE';

    return { score: finalScore, risk };
  };

  const { score: healthScore, risk: crisisRiskLevel } = calcHealthScore();
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const profileCompleteness = calculateCompleteness();

  return (
    <AppContext.Provider
      value={{
        userProfile,
        updateUserProfile,
        switchRole,
        medicalProfile,
        updateMedicalProfile,
        medicalDocuments,
        addMedicalDocument,
        deleteMedicalDocument,
        timelineEvents,
        addTimelineEvent,
        caregiverShares,
        addCaregiverShare,
        revokeCaregiverShare,
        auditLogs,
        addAuditLog,
        doctorNotes,
        addDoctorNote,
        profileCompleteness,
        waterIntakeLiters,
        waterGoalLiters,
        addWaterIntake,
        resetWaterIntake,
        painHistory,
        addPainEntry,
        currentPainScore,
        vitalsLogs,
        addVitalsLog,
        medications,
        toggleMedicationTaken,
        addMedication,
        labResults,
        addLabResult,
        hospitalRecords,
        addHospitalRecord,
        appointments,
        addAppointment,
        preventiveReminders,
        addPreventiveReminder,
        dailyChecklist,
        toggleChecklistItem,
        dailyCheckins,
        journalEntries,
        addDailyCheckin,
        addJournalEntry,
        publicHealthAnnouncements,
        achievements,
        streakData,
        widgetOrder,
        hiddenWidgets,
        reorderWidgets,
        toggleWidgetVisibility,
        resetWidgetLayout,
        isRealtimeConnected,
        isEmergencyActive,
        triggerEmergencySOS,
        cancelEmergencySOS,
        darkMode,
        toggleDarkMode,
        healthScore,
        crisisRiskLevel,
        recipes: [],
        articles: [],
        breakthroughs: [],
        communityPosts,
        addCommunityPost,
        hospitals: [],
        activeTab,
        setActiveTab,
        notifications,
        unreadNotificationsCount,
        notificationSettings,
        updateNotificationSettings,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        dismissNotification,
        clearAllNotifications,
        requestBrowserPushPermission,
        triggerTestNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};


