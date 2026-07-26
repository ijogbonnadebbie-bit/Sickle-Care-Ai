import { supabase, isSupabaseConfigured } from './supabase';
import {
  UserProfile,
  PainEntry,
  VitalsLog,
  Medication,
  MedicationSideEffectEntry,
  LabResult,
  PublicHealthAnnouncement,
  AppointmentItem,
  PreventiveReminder,
  DailyChecklistItem,
  MedicalProfile,
  MedicalDocument,
  TimelineEvent,
  CaregiverShare,
  CaregiverProfile,
  CaregiverPermissionSet,
  CaregiverTask,
  CaregiverNotificationItem,
  CaregiverMessage,
  CaregiverReport,
  PatientCaregiverLink,
  FamilyGroup,
  DoctorNote,
  DashboardWidgetId,
  HydrationGoal,
  HydrationLog,
  HydrationReminder,
  HydrationWeatherSnapshot,
  LabCategory,
  LaboratoryComment,
  LaboratoryFileItem,
  LaboratoryRequest,
  LaboratoryTrendInsight,
  NutritionFoodItem,
  NutritionMealLog,
  NutritionMealPlan,
  NutritionProfile,
  NutritionReminder,
  EmergencyProfile,
  EmergencyContact,
  EmergencyEvent,
  EmergencyDocumentItem,
  HospitalDirectoryItem,
  BloodBankDirectoryItem,
  AmbulanceDirectoryItem,
  DoctorProfile,
  ClinicalAlert,
  DoctorCarePlan,
  DoctorPrescription,
  DoctorMessage,
  DoctorReport,
  AppointmentReminder,
  AppointmentNote,
  AppointmentDocumentItem,
  ReferralItem,
  CareTeamMember,
  FollowUpTask,
  AppointmentReport,
  CommunityPost,
  CommunityGroup,
  CommunityEvent,
  VolunteerOpportunity,
  BloodDonationCampaign,
  NGODirectoryEntry,
  MentorMatch,
  EducationCourse,
  EducationQuiz,
  EducationBookmark,
  EducationCertificate,
  EducationBadge,
  EducationResearchUpdate,
  EducationHealthNews,
  ContentSubmission,
  AnalyticsSnapshot,
  AnalyticsReport,
  HealthGoal,
  HealthTimelineEntry,
  AchievementHistoryItem,
  AdminConsoleData,
  AdminUserRecord,
  AdminRoleDefinition,
  AdminPermissionDefinition,
  OrganisationProfile,
  AdminContentVersion,
  AdminFeatureFlag,
  AdminSystemSetting,
  AdminAuditEntry,
  AdminSecurityEvent,
  AdminBackupJob,
  AdminErrorLog,
  AdminPerformanceMetric,
  AdminConsentRecord,
} from '../types';

/**
 * Supabase Service Layer
 * Supports real-time database queries, inserts, updates, and live subscriptions when Supabase is configured,
 * with automatic fallback to local memory / localStorage state when offline.
 */

// Helper to check network connectivity
export const isOnline = (): boolean => {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
};

const emergencyUserId = 'warrior-001';
const doctorUserId = 'doctor-001';

export const fetchDoctorProfileFromSupabase = async (): Promise<DoctorProfile | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_profiles').select('*').eq('id', doctorUserId).maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id,
      fullName: data.full_name || data.fullName || 'Dr. Amina Bello',
      email: data.email || '',
      specialty: data.specialty || 'Haematology',
      hospitalAffiliation: data.hospital_affiliation || 'LUTH',
      licenceNumber: data.licence_number || '',
      medicalCouncilNumber: data.medical_council_number || '',
      yearsOfPractice: data.years_of_practice || 0,
      verificationStatus: data.verification_status || 'pending',
      role: data.role || 'Consultant Haematologist',
      contactNumber: data.contact_number || '',
      profilePhoto: data.profile_photo || '',
      consentMode: data.consent_mode || 'restricted',
      permissions: data.permissions || [],
      createdAt: data.created_at || new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

export const saveDoctorAuditLogToSupabase = async (action: string, actorName: string, actorRole: string, details: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_audit_logs').insert([{ user_id: doctorUserId, action, actor_name: actorName, actor_role: actorRole, details, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveDoctorAuditLog error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchDoctorAlertsFromSupabase = async (): Promise<ClinicalAlert[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('clinical_alerts').select('*').eq('doctor_id', doctorUserId).order('created_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({ id: item.id, patientId: item.patient_id || emergencyUserId, title: item.title, details: item.details, severity: item.severity || 'high', createdAt: item.created_at || new Date().toISOString(), acknowledged: Boolean(item.acknowledged) }));
  } catch {
    return null;
  }
};

export const saveClinicalAlertToSupabase = async (alert: ClinicalAlert) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('clinical_alerts').insert([{ doctor_id: doctorUserId, patient_id: alert.patientId, title: alert.title, details: alert.details, severity: alert.severity, created_at: alert.createdAt, acknowledged: alert.acknowledged }]).select();
    if (error) console.warn('Supabase saveClinicalAlert error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchDoctorCarePlansFromSupabase = async (): Promise<DoctorCarePlan[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('care_plans').select('*').eq('doctor_id', doctorUserId).order('created_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({ id: item.id, patientId: item.patient_id || emergencyUserId, title: item.title, category: item.category || 'Medication', summary: item.summary, targetDate: item.target_date || item.created_at?.slice(0, 10) || '', status: item.status || 'Active', createdAt: item.created_at || new Date().toISOString() }));
  } catch {
    return null;
  }
};

export const saveDoctorCarePlanToSupabase = async (plan: DoctorCarePlan) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('care_plans').insert([{ doctor_id: doctorUserId, patient_id: plan.patientId, title: plan.title, category: plan.category, summary: plan.summary, target_date: plan.targetDate, status: plan.status, created_at: plan.createdAt }]).select();
    if (error) console.warn('Supabase saveDoctorCarePlan error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchDoctorPrescriptionsFromSupabase = async (): Promise<DoctorPrescription[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('prescriptions').select('*').eq('doctor_id', doctorUserId).order('prescribed_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({ id: item.id, patientId: item.patient_id || emergencyUserId, medicationName: item.medication_name, dosage: item.dosage, frequency: item.frequency, durationDays: item.duration_days || 30, instructions: item.instructions || '', prescribedAt: item.prescribed_at || new Date().toISOString(), status: item.status || 'Active', printed: Boolean(item.printed) }));
  } catch {
    return null;
  }
};

export const saveDoctorPrescriptionToSupabase = async (prescription: DoctorPrescription) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('prescriptions').insert([{ doctor_id: doctorUserId, patient_id: prescription.patientId, medication_name: prescription.medicationName, dosage: prescription.dosage, frequency: prescription.frequency, duration_days: prescription.durationDays, instructions: prescription.instructions, prescribed_at: prescription.prescribedAt, status: prescription.status, printed: prescription.printed }]).select();
    if (error) console.warn('Supabase saveDoctorPrescription error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchDoctorMessagesFromSupabase = async (): Promise<DoctorMessage[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_messages').select('*').eq('doctor_id', doctorUserId).order('created_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({ id: item.id, patientId: item.patient_id || emergencyUserId, senderRole: item.sender_role || 'Doctor', recipient: item.recipient || 'Patient', content: item.content || '', createdAt: item.created_at || new Date().toISOString(), read: Boolean(item.read), attachments: item.attachments || [], messageType: item.message_type || 'Text' }));
  } catch {
    return null;
  }
};

export const saveDoctorMessageToSupabase = async (message: DoctorMessage) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_messages').insert([{ doctor_id: doctorUserId, patient_id: message.patientId, sender_role: message.senderRole, recipient: message.recipient, content: message.content, created_at: message.createdAt, read: message.read, attachments: message.attachments, message_type: message.messageType }]).select();
    if (error) console.warn('Supabase saveDoctorMessage error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchDoctorReportsFromSupabase = async (): Promise<DoctorReport[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_reports').select('*').eq('doctor_id', doctorUserId).order('generated_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({ id: item.id, patientId: item.patient_id || emergencyUserId, title: item.title, type: item.type || 'Consultation', format: item.format || 'PDF', generatedAt: item.generated_at || new Date().toISOString() }));
  } catch {
    return null;
  }
};

export const saveDoctorReportToSupabase = async (report: DoctorReport) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('doctor_reports').insert([{ doctor_id: doctorUserId, patient_id: report.patientId, title: report.title, type: report.type, format: report.format, generated_at: report.generatedAt }]).select();
    if (error) console.warn('Supabase saveDoctorReport error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchAppointmentDataFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const [appointmentsResponse, notesResponse, referralsResponse, careTeamResponse, followUpsResponse, remindersResponse, documentsResponse, reportsResponse] = await Promise.all([
      supabase.from('appointments').select('*').eq('user_id', emergencyUserId).order('appointment_date', { ascending: true }),
      supabase.from('appointment_notes').select('*').eq('user_id', emergencyUserId).order('created_at', { ascending: false }),
      supabase.from('referrals').select('*').eq('user_id', emergencyUserId).order('created_at', { ascending: false }),
      supabase.from('care_team').select('*').eq('user_id', emergencyUserId).order('is_primary', { ascending: false }),
      supabase.from('follow_up_tasks').select('*').eq('user_id', emergencyUserId).order('due_date', { ascending: true }),
      supabase.from('appointment_reminders').select('*').eq('user_id', emergencyUserId).order('scheduled_for', { ascending: true }),
      supabase.from('appointment_documents').select('*').eq('user_id', emergencyUserId).order('uploaded_at', { ascending: false }),
      supabase.from('appointment_reports').select('*').eq('user_id', emergencyUserId).order('generated_at', { ascending: false }),
    ]);

    return {
      appointments: (appointmentsResponse.data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        doctorName: item.doctor_name || item.doctorName || '',
        hospitalName: item.hospital_name || item.hospitalName || '',
        appointmentDate: item.appointment_date || item.appointmentDate || '',
        time: item.time || '',
        status: item.status || 'upcoming',
        notes: item.notes || '',
        category: item.category || item.appointment_type || 'Routine Clinic Visit',
        appointmentType: item.appointment_type || item.category || 'Routine Clinic Visit',
        department: item.department || '',
        clinic: item.clinic || '',
        expectedDurationMinutes: item.expected_duration_minutes || 30,
        location: item.location || '',
        gpsCoordinates: item.gps_coordinates || '',
        purpose: item.purpose || '',
        referralSource: item.referral_source || '',
        priority: item.priority || 'medium',
        attachments: item.attachments || [],
        confirmationStatus: item.confirmation_status || 'pending',
        recurrencePattern: item.recurrence_pattern || 'none',
        reminderPreferences: item.reminder_preferences || [],
        preVisitChecklist: item.pre_visit_checklist || [],
        questionsForDoctor: item.questions_for_doctor || [],
        medicationSummary: item.medication_summary || [],
        painSummary: item.pain_summary || '',
        hydrationSummary: item.hydration_summary || '',
        nutritionSummary: item.nutrition_summary || '',
        labSummary: item.lab_summary || '',
        symptomsSnapshot: item.symptoms_snapshot || [],
        recentHospitalVisits: item.recent_hospital_visits || [],
        aiSummary: item.ai_summary || '',
        postVisitSummary: item.post_visit_summary || '',
        referralDoctor: item.referral_doctor || '',
        receivingHospital: item.receiving_hospital || '',
        receivingSpecialist: item.receiving_specialist || '',
        referralStatus: item.referral_status || 'pending',
        followUpDate: item.follow_up_date || '',
        careTeam: item.care_team || [],
        isTelemedicine: Boolean(item.is_telemedicine),
        telemedicineWaitRoomReady: Boolean(item.telemedicine_wait_room_ready),
        telemedicineRecordingEnabled: Boolean(item.telemedicine_recording_enabled),
      })),
      notes: (notesResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, author: item.author, role: item.role, content: item.content, createdAt: item.created_at || new Date().toISOString() })),
      referrals: (referralsResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, referralDoctor: item.referral_doctor || '', receivingHospital: item.receiving_hospital || '', receivingSpecialist: item.receiving_specialist || '', referralLetterUrl: item.referral_letter_url || '', referralStatus: item.referral_status || 'pending', appointmentDate: item.appointment_date || '', outcome: item.outcome || '', notes: item.notes || '', createdAt: item.created_at || new Date().toISOString() })),
      careTeam: (careTeamResponse.data || []).map((item: any) => ({ id: item.id, name: item.name, role: item.role, specialty: item.specialty || '', phone: item.phone || '', email: item.email || '', organization: item.organization || '', permissions: item.permissions || [], isPrimary: Boolean(item.is_primary) })),
      followUps: (followUpsResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, title: item.title, dueDate: item.due_date || '', completed: Boolean(item.completed), assignedTo: item.assigned_to || '', notes: item.notes || '', createdAt: item.created_at || new Date().toISOString() })),
      reminders: (remindersResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, reminderType: item.reminder_type || '1_day_before', scheduledFor: item.scheduled_for || '', sent: Boolean(item.sent), createdAt: item.created_at || new Date().toISOString() })),
      documents: (documentsResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, fileName: item.file_name || '', fileType: item.file_type || 'application/octet-stream', fileUrl: item.file_url || '', storagePath: item.storage_path || '', uploadedAt: item.uploaded_at || new Date().toISOString() })),
      reports: (reportsResponse.data || []).map((item: any) => ({ id: item.id, appointmentId: item.appointment_id, title: item.title, reportType: item.report_type || 'Appointment History', format: item.format || 'PDF', fileUrl: item.file_url || '', generatedAt: item.generated_at || new Date().toISOString() })),
    };
  } catch {
    return null;
  }
};

export const saveAppointmentToSupabase = async (appointment: AppointmentItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointments').insert([{
      id: appointment.id,
      user_id: emergencyUserId,
      title: appointment.title,
      doctor_name: appointment.doctorName,
      hospital_name: appointment.hospitalName,
      appointment_date: appointment.appointmentDate,
      time: appointment.time,
      status: appointment.status,
      notes: appointment.notes || '',
      category: appointment.category || appointment.appointmentType || 'Routine Clinic Visit',
      appointment_type: appointment.appointmentType || appointment.category || 'Routine Clinic Visit',
      department: appointment.department || '',
      clinic: appointment.clinic || '',
      expected_duration_minutes: appointment.expectedDurationMinutes || 30,
      location: appointment.location || '',
      gps_coordinates: appointment.gpsCoordinates || '',
      purpose: appointment.purpose || '',
      referral_source: appointment.referralSource || '',
      priority: appointment.priority || 'medium',
      attachments: appointment.attachments || [],
      confirmation_status: appointment.confirmationStatus || 'pending',
      recurrence_pattern: appointment.recurrencePattern || 'none',
      reminder_preferences: appointment.reminderPreferences || [],
      pre_visit_checklist: appointment.preVisitChecklist || [],
      questions_for_doctor: appointment.questionsForDoctor || [],
      medication_summary: appointment.medicationSummary || [],
      pain_summary: appointment.painSummary || '',
      hydration_summary: appointment.hydrationSummary || '',
      nutrition_summary: appointment.nutritionSummary || '',
      lab_summary: appointment.labSummary || '',
      symptoms_snapshot: appointment.symptomsSnapshot || [],
      recent_hospital_visits: appointment.recentHospitalVisits || [],
      ai_summary: appointment.aiSummary || '',
      post_visit_summary: appointment.postVisitSummary || '',
      referral_doctor: appointment.referralDoctor || '',
      receiving_hospital: appointment.receivingHospital || '',
      receiving_specialist: appointment.receivingSpecialist || '',
      referral_status: appointment.referralStatus || 'pending',
      follow_up_date: appointment.followUpDate || '',
      care_team: appointment.careTeam || [],
      is_telemedicine: appointment.isTelemedicine || false,
      telemedicine_wait_room_ready: appointment.telemedicineWaitRoomReady || false,
      telemedicine_recording_enabled: appointment.telemedicineRecordingEnabled || false,
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveAppointment error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAppointmentNoteToSupabase = async (note: AppointmentNote) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointment_notes').insert([{ user_id: emergencyUserId, appointment_id: note.appointmentId, author: note.author, role: note.role, content: note.content, created_at: note.createdAt }]).select();
    if (error) console.warn('Supabase saveAppointmentNote error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAppointmentReminderToSupabase = async (reminder: AppointmentReminder) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointment_reminders').insert([{ user_id: emergencyUserId, appointment_id: reminder.appointmentId, reminder_type: reminder.reminderType, scheduled_for: reminder.scheduledFor, sent: reminder.sent, created_at: reminder.createdAt }]).select();
    if (error) console.warn('Supabase saveAppointmentReminder error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveReferralToSupabase = async (referral: ReferralItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('referrals').insert([{ user_id: emergencyUserId, appointment_id: referral.appointmentId, referral_doctor: referral.referralDoctor, receiving_hospital: referral.receivingHospital, receiving_specialist: referral.receivingSpecialist, referral_letter_url: referral.referralLetterUrl || '', referral_status: referral.referralStatus, appointment_date: referral.appointmentDate, outcome: referral.outcome || '', notes: referral.notes || '', created_at: referral.createdAt }]).select();
    if (error) console.warn('Supabase saveReferral error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCareTeamMemberToSupabase = async (member: CareTeamMember) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('care_team').insert([{ user_id: emergencyUserId, name: member.name, role: member.role, specialty: member.specialty, phone: member.phone, email: member.email, organization: member.organization, permissions: member.permissions, is_primary: member.isPrimary }]).select();
    if (error) console.warn('Supabase saveCareTeamMember error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveFollowUpTaskToSupabase = async (task: FollowUpTask) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('follow_up_tasks').insert([{ user_id: emergencyUserId, appointment_id: task.appointmentId, title: task.title, due_date: task.dueDate, completed: task.completed, assigned_to: task.assignedTo, notes: task.notes || '', created_at: task.createdAt }]).select();
    if (error) console.warn('Supabase saveFollowUpTask error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAppointmentDocumentToSupabase = async (document: AppointmentDocumentItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointment_documents').insert([{ user_id: emergencyUserId, appointment_id: document.appointmentId, file_name: document.fileName, file_type: document.fileType, file_url: document.fileUrl, storage_path: document.storagePath, uploaded_at: document.uploadedAt }]).select();
    if (error) console.warn('Supabase saveAppointmentDocument error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAppointmentReportToSupabase = async (report: AppointmentReport) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointment_reports').insert([{ user_id: emergencyUserId, appointment_id: report.appointmentId, title: report.title, report_type: report.reportType, format: report.format, file_url: report.fileUrl || '', generated_at: report.generatedAt }]).select();
    if (error) console.warn('Supabase saveAppointmentReport error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAppointmentAuditLogToSupabase = async (action: string, actorName: string, actorRole: string, details: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('appointment_audit_logs').insert([{ user_id: emergencyUserId, action, actor_name: actorName, actor_role: actorRole, details, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveAppointmentAuditLog error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchAnalyticsDataFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const [snapshotsResponse, goalsResponse, reportsResponse, timelinesResponse, achievementsResponse] = await Promise.all([
      supabase.from('analytics_snapshots').select('*').order('created_at', { ascending: false }),
      supabase.from('health_goals').select('*').order('created_at', { ascending: false }),
      supabase.from('analytics_reports').select('*').order('generated_at', { ascending: false }),
      supabase.from('health_timelines').select('*').order('date', { ascending: false }),
      supabase.from('achievement_history').select('*').order('earned_at', { ascending: false }),
    ]);

    return {
      snapshots: (snapshotsResponse.data || []).map((item: any) => ({ id: item.id, userId: item.user_id, date: item.date, wellnessScore: item.wellness_score, weeklyScore: item.weekly_score, monthlyScore: item.monthly_score, yearlyScore: item.yearly_score, trendLabel: item.trend_label, insights: item.insights || [], goals: item.goals || [], reportType: item.report_type || 'daily', createdAt: item.created_at || new Date().toISOString() })) as AnalyticsSnapshot[],
      goals: (goalsResponse.data || []).map((item: any) => ({ id: item.id, title: item.title, description: item.description, category: item.category || 'checkin', targetValue: item.target_value || 1, currentValue: item.current_value || 0, unit: item.unit || 'days', completed: Boolean(item.completed), streak: item.streak || 0, createdAt: item.created_at || new Date().toISOString() })) as HealthGoal[],
      reports: (reportsResponse.data || []).map((item: any) => ({ id: item.id, userId: item.user_id, title: item.title, type: item.type || 'Personal Progress Report', format: item.format || 'HTML', generatedAt: item.generated_at || new Date().toISOString(), summary: item.summary || '' })) as AnalyticsReport[],
      timelines: (timelinesResponse.data || []).map((item: any) => ({ id: item.id, date: item.date, title: item.title, category: item.category || 'achievement', detail: item.detail || '' })) as HealthTimelineEntry[],
      achievements: (achievementsResponse.data || []).map((item: any) => ({ id: item.id, title: item.title, detail: item.detail || '', earnedAt: item.earned_at || new Date().toISOString(), category: item.category || 'habit' })) as AchievementHistoryItem[],
    };
  } catch {
    return null;
  }
};

export const saveAnalyticsSnapshotToSupabase = async (snapshot: AnalyticsSnapshot) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('analytics_snapshots').insert([{ user_id: snapshot.userId, date: snapshot.date, wellness_score: snapshot.wellnessScore, weekly_score: snapshot.weeklyScore, monthly_score: snapshot.monthlyScore, yearly_score: snapshot.yearlyScore, trend_label: snapshot.trendLabel, insights: snapshot.insights, goals: snapshot.goals, report_type: snapshot.reportType, created_at: snapshot.createdAt }]).select();
    if (error) console.warn('Supabase saveAnalyticsSnapshot error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAnalyticsReportToSupabase = async (report: AnalyticsReport) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('analytics_reports').insert([{ user_id: report.userId, title: report.title, type: report.type, format: report.format, generated_at: report.generatedAt, summary: report.summary }]).select();
    if (error) console.warn('Supabase saveAnalyticsReport error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveHealthGoalToSupabase = async (goal: HealthGoal) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('health_goals').insert([{ title: goal.title, description: goal.description, category: goal.category, target_value: goal.targetValue, current_value: goal.currentValue, unit: goal.unit, completed: goal.completed, streak: goal.streak, created_at: goal.createdAt }]).select();
    if (error) console.warn('Supabase saveHealthGoal error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveHealthTimelineEntryToSupabase = async (entry: HealthTimelineEntry) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('health_timelines').insert([{ date: entry.date, title: entry.title, category: entry.category, detail: entry.detail, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveHealthTimelineEntry error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAchievementHistoryToSupabase = async (achievement: AchievementHistoryItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('achievement_history').insert([{ title: achievement.title, detail: achievement.detail, earned_at: achievement.earnedAt, category: achievement.category }]).select();
    if (error) console.warn('Supabase saveAchievementHistory error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchEmergencyProfileFromSupabase = async (): Promise<EmergencyProfile | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_profiles').select('*').eq('user_id', emergencyUserId).maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id,
      fullName: data.full_name || data.fullName || '',
      photoUrl: data.photo_url || '',
      dateOfBirth: data.date_of_birth || '',
      age: data.age || 0,
      gender: data.gender || 'Other',
      bloodGroup: data.blood_group || '',
      genotype: data.genotype || '',
      weightKg: data.weight_kg || 0,
      heightCm: data.height_cm || 0,
      currentMedications: data.current_medications || [],
      medicationAllergies: data.medication_allergies || [],
      foodAllergies: data.food_allergies || [],
      medicalAllergies: data.medical_allergies || [],
      majorMedicalConditions: data.major_medical_conditions || [],
      primaryHospital: data.primary_hospital || '',
      primaryHaematologist: data.primary_haematologist || '',
      emergencyContacts: data.emergency_contacts || [],
      insuranceInformation: data.insurance_information || '',
      nhiaDetails: data.nhia_details || '',
      importantNotes: data.important_notes || '',
      lastBloodTransfusion: data.last_blood_transfusion || '',
      specialInstructions: data.special_instructions || '',
      lastHospitalVisit: data.last_hospital_visit || '',
      uniqueEmergencyId: data.unique_emergency_id || '',
    };
  } catch {
    return null;
  }
};

export const saveEmergencyProfileToSupabase = async (profile: EmergencyProfile) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_profiles').insert([{
      user_id: emergencyUserId,
      full_name: profile.fullName,
      photo_url: profile.photoUrl,
      date_of_birth: profile.dateOfBirth,
      age: profile.age,
      gender: profile.gender,
      blood_group: profile.bloodGroup,
      genotype: profile.genotype,
      weight_kg: profile.weightKg,
      height_cm: profile.heightCm,
      current_medications: profile.currentMedications,
      medication_allergies: profile.medicationAllergies,
      food_allergies: profile.foodAllergies,
      medical_allergies: profile.medicalAllergies,
      major_medical_conditions: profile.majorMedicalConditions,
      primary_hospital: profile.primaryHospital,
      primary_haematologist: profile.primaryHaematologist,
      emergency_contacts: profile.emergencyContacts,
      insurance_information: profile.insuranceInformation,
      nhia_details: profile.nhiaDetails,
      important_notes: profile.importantNotes,
      last_blood_transfusion: profile.lastBloodTransfusion,
      special_instructions: profile.specialInstructions,
      last_hospital_visit: profile.lastHospitalVisit,
      unique_emergency_id: profile.uniqueEmergencyId,
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveEmergencyProfile error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchEmergencyContactsFromSupabase = async (): Promise<EmergencyContact[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_contacts').select('*').eq('user_id', emergencyUserId).order('is_primary', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      relationship: item.relationship,
      phone: item.phone,
      email: item.email || '',
      address: item.address || '',
      priority: item.priority || 'high',
      preferredContactMethod: item.preferred_contact_method || 'phone',
      permissions: item.permissions || 'emergency',
      isPrimary: Boolean(item.is_primary),
      createdAt: item.created_at || new Date().toISOString(),
    }));
  } catch {
    return null;
  }
};

export const saveEmergencyContactToSupabase = async (contact: EmergencyContact) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_contacts').insert([{
      user_id: emergencyUserId,
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email || null,
      address: contact.address || null,
      priority: contact.priority,
      preferred_contact_method: contact.preferredContactMethod,
      permissions: contact.permissions,
      is_primary: contact.isPrimary,
      created_at: contact.createdAt || new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveEmergencyContact error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchEmergencyEventsFromSupabase = async (): Promise<EmergencyEvent[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_events').select('*').eq('user_id', emergencyUserId).order('created_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      date: item.event_date || item.created_at?.slice(0, 10) || '',
      time: item.event_time || item.created_at?.slice(11, 16) || '',
      location: item.location || '',
      trigger: item.trigger || '',
      symptoms: item.symptoms || '',
      hospital: item.hospital || '',
      doctor: item.doctor || '',
      outcome: item.outcome || '',
      followUp: item.follow_up || '',
    }));
  } catch {
    return null;
  }
};

export const saveEmergencyEventToSupabase = async (event: EmergencyEvent) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_events').insert([{
      user_id: emergencyUserId,
      event_date: event.date,
      event_time: event.time,
      location: event.location,
      trigger: event.trigger,
      symptoms: event.symptoms,
      hospital: event.hospital,
      doctor: event.doctor,
      outcome: event.outcome,
      follow_up: event.followUp,
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveEmergencyEvent error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchEmergencyDocumentsFromSupabase = async (): Promise<EmergencyDocumentItem[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_documents').select('*').eq('user_id', emergencyUserId).order('uploaded_at', { ascending: false });
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      title: item.title,
      category: item.category || 'Document',
      fileUrl: item.file_url || '',
      uploadedAt: item.uploaded_at || new Date().toISOString(),
      sizeKb: item.size_kb || 0,
      note: item.note || '',
    }));
  } catch {
    return null;
  }
};

export const saveEmergencyDocumentToSupabase = async (document: EmergencyDocumentItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('emergency_documents').insert([{
      user_id: emergencyUserId,
      title: document.title,
      category: document.category,
      file_url: document.fileUrl,
      uploaded_at: document.uploadedAt,
      size_kb: document.sizeKb,
      note: document.note || '',
    }]).select();
    if (error) console.warn('Supabase saveEmergencyDocument error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchEmergencyDirectoryFromSupabase = async (): Promise<HospitalDirectoryItem[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hospital_directory').select('*');
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      address: item.address,
      state: item.state,
      city: item.city,
      phone: item.phone,
      emergencyServices: item.emergency_services || 'ER services',
      haematologyUnit: Boolean(item.haematology_unit),
      bloodBankAvailability: Boolean(item.blood_bank_availability),
      coordinates: item.coordinates || '',
      openingHours: item.opening_hours || '',
      type: item.type || 'Facility',
    }));
  } catch {
    return null;
  }
};

export const fetchBloodBankDirectoryFromSupabase = async (): Promise<BloodBankDirectoryItem[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('blood_bank_directory').select('*');
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      address: item.address,
      state: item.state,
      city: item.city,
      phone: item.phone,
      hours: item.hours || '',
      emergencyAvailable: Boolean(item.emergency_available),
    }));
  } catch {
    return null;
  }
};

export const fetchAmbulanceDirectoryFromSupabase = async (): Promise<AmbulanceDirectoryItem[] | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('ambulance_directory').select('*');
    if (error || !data) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      coverageArea: item.coverage_area || '',
      phone: item.phone,
      type: item.type || 'Ambulance',
      state: item.state || '',
    }));
  } catch {
    return null;
  }
};

const normalizePainEntryForSupabase = (entry: Omit<PainEntry, 'id' | 'timestamp'>) => ({
  user_id: 'warrior-001',
  pain_score: entry.score,
  severity: entry.severity || 'Moderate',
  pain_type: entry.painType || 'Other',
  duration: entry.duration || 'Unknown',
  frequency: entry.frequency || 'Recurring',
  body_locations: entry.locations || [],
  pain_characteristics: entry.characteristics || [],
  triggers: entry.triggers || [],
  symptoms: entry.symptoms || [],
  home_management: entry.homeManagement || entry.interventions || [],
  medication_name: entry.medicationName || null,
  medication_dose: entry.medicationDose || null,
  medication_time: entry.medicationTime || null,
  pain_before_medication: entry.painBeforeMedication ?? null,
  pain_after_medication: entry.painAfterMedication ?? null,
  medication_effectiveness: entry.medicationEffectiveness || null,
  side_effects: entry.sideEffects || null,
  need_additional_medication: entry.needAdditionalMedication || false,
  relief_score: entry.reliefScore ?? null,
  time_until_relief: entry.timeUntilRelief || null,
  hospital_name: entry.hospitalName || null,
  diagnosis: entry.diagnosis || null,
  doctor_notes: entry.doctorNotes || null,
  emergency_flag: entry.emergencyFlag || false,
  notes: entry.notes || '',
  started_at: new Date().toISOString(),
  status: entry.emergencyFlag ? 'emergency' : 'tracked',
});

export const fetchMedicationLibraryFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('medications').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      genericName: item.generic_name,
      brandName: item.brand_name,
      strength: item.strength,
      dosage: item.dosage,
      frequency: item.frequency,
      route: item.route,
      purpose: item.purpose,
      category: item.category || 'Other',
      timeOfDay: item.time_of_day || ['08:00'],
      takenToday: Boolean(item.taken_today),
      prescribedBy: item.prescribing_doctor || 'Clinician',
      pillsRemaining: item.pills_remaining || 30,
      refillReminderDate: item.refill_date || new Date().toISOString().split('T')[0],
      expiryDate: item.expiry_date,
      startDate: item.start_date,
      endDate: item.end_date,
      instructions: item.instructions,
      foodRequirements: item.food_requirements,
      storageInstructions: item.storage_instructions,
      prescriptionImage: item.prescription_image,
      pharmacy: item.pharmacy,
      notes: item.notes,
      reminderTimes: item.reminder_times || [],
      scheduleType: item.schedule_type,
      hospital: item.hospital,
      adherenceScore: item.adherence_score,
      missedDoseCount: item.missed_dose_count,
      sideEffects: item.side_effects || [],
      isActive: item.is_active !== false,
    }));
  } catch (err) {
    return null;
  }
};

export const saveMedicationToSupabase = async (med: Omit<Medication, 'id'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('medications').insert([{
      user_id: 'warrior-001',
      name: med.name,
      generic_name: med.genericName || med.name,
      brand_name: med.brandName || null,
      strength: med.strength || null,
      dosage: med.dosage,
      frequency: med.frequency,
      route: med.route || 'Oral',
      purpose: med.purpose || med.category,
      category: med.category,
      time_of_day: med.timeOfDay || ['08:00'],
      taken_today: med.takenToday || false,
      prescribing_doctor: med.prescribedBy || 'Clinician',
      pills_remaining: med.pillsRemaining || 30,
      refill_date: med.refillReminderDate || new Date().toISOString().split('T')[0],
      expiry_date: med.expiryDate || null,
      start_date: med.startDate || null,
      end_date: med.endDate || null,
      instructions: med.instructions || null,
      food_requirements: med.foodRequirements || null,
      storage_instructions: med.storageInstructions || null,
      prescription_image: med.prescriptionImage || null,
      pharmacy: med.pharmacy || null,
      notes: med.notes || null,
      reminder_times: med.reminderTimes || [],
      schedule_type: med.scheduleType || 'Once Daily',
      hospital: med.hospital || null,
      adherence_score: med.adherenceScore || 100,
      missed_dose_count: med.missedDoseCount || 0,
      side_effects: med.sideEffects || [],
      is_active: med.isActive !== false,
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveMedication error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const saveMedicationLogToSupabase = async (medicationName: string, status: string, actualTime: string, notes?: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('medication_logs').insert([{
      user_id: 'warrior-001',
      medication_name: medicationName,
      status,
      actual_time: actualTime,
      notes: notes || null,
      logged_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveMedicationLog error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const saveMedicationSideEffectToSupabase = async (entry: Omit<MedicationSideEffectEntry, 'id' | 'createdAt'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('medication_side_effects').insert([{
      user_id: 'warrior-001',
      medication_name: entry.medicationName,
      symptom: entry.symptom,
      severity: entry.severity,
      duration: entry.duration,
      notes: entry.notes || null,
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveMedicationSideEffect error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchMedicationReportsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('medication_reports').select('*').order('generated_at', { ascending: false });
    if (error) return null;
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchLaboratoryResultsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_results').select('*').order('result_date', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      date: item.result_date || item.collection_date || item.created_at || new Date().toISOString().split('T')[0],
      haemoglobin: item.haemoglobin ?? 0,
      reticulocytesPct: item.reticulocytes_pct ?? 0,
      ferritinNgMl: item.ferritin_ng_ml ?? 0,
      platelets: item.platelets ?? 0,
      wbc: item.wbc ?? 0,
      creatinineUmolL: item.creatinine_umol_l ?? 0,
      totalBilirubinUmolL: item.total_bilirubin_umol_l ?? 0,
      directBilirubinUmolL: item.direct_bilirubin_umol_l ?? 0,
      crpMgL: item.crp_mg_l ?? 0,
      notes: item.notes || '',
      category: item.category || 'Other Laboratory Results',
      hospital: item.hospital || '',
      laboratory: item.laboratory || '',
      doctor: item.doctor || '',
      collectionDate: item.collection_date || '',
      resultDate: item.result_date || '',
      referenceRange: item.reference_range || '',
      units: item.units || '',
      attachmentUrl: item.attachment_url || '',
      status: item.status || 'Uploaded',
      aiSummary: item.ai_summary || '',
    }));
  } catch {
    return null;
  }
};

export const saveLaboratoryResultToSupabase = async (result: any) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_results').insert([{
      user_id: 'warrior-001',
      haemoglobin: result.haemoglobin,
      reticulocytes_pct: result.reticulocytesPct,
      ferritin_ng_ml: result.ferritinNgMl,
      platelets: result.platelets,
      wbc: result.wbc,
      creatinine_umol_l: result.creatinineUmolL,
      total_bilirubin_umol_l: result.totalBilirubinUmolL,
      direct_bilirubin_umol_l: result.directBilirubinUmolL,
      crp_mg_l: result.crpMgL,
      notes: result.notes || '',
      category: result.category || 'Other Laboratory Results',
      hospital: result.hospital || '',
      laboratory: result.laboratory || '',
      doctor: result.doctor || '',
      collection_date: result.collectionDate || result.date,
      result_date: result.resultDate || result.date,
      reference_range: result.referenceRange || '',
      units: result.units || '',
      attachment_url: result.attachmentUrl || '',
      status: result.status || 'Uploaded',
      ai_summary: result.aiSummary || '',
      created_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveLaboratoryResult error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchLaboratoryCategoriesFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_categories').select('*');
    if (error) return null;
    return data || [];
  } catch {
    return null;
  }
};

export const fetchLaboratoryFilesFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_files').select('*').order('uploaded_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      labId: item.lab_id,
      fileName: item.file_name,
      fileType: item.file_type,
      fileUrl: item.file_url,
      uploadedAt: item.uploaded_at,
      category: item.category || 'Report',
    })) as LaboratoryFileItem[];
  } catch {
    return null;
  }
};

export const fetchLaboratoryRequestsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_requests').select('*').order('requested_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      title: item.title,
      category: item.category || 'Other Laboratory Results',
      requestedAt: item.requested_at,
      dueDate: item.due_date,
      status: item.status || 'Scheduled',
      notes: item.notes || '',
    })) as LaboratoryRequest[];
  } catch {
    return null;
  }
};

export const saveLaboratoryRequestToSupabase = async (request: LaboratoryRequest) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_requests').insert([{
      user_id: 'warrior-001',
      title: request.title,
      category: request.category,
      requested_at: request.requestedAt,
      due_date: request.dueDate,
      status: request.status,
      notes: request.notes || '',
    }]).select();
    if (error) console.warn('Supabase saveLaboratoryRequest error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchLaboratoryTrendsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_trends').select('*');
    if (error) return null;
    return (data || []).map((item: any) => ({
      metric: item.metric || 'Haemoglobin',
      direction: item.direction || 'Stable',
      summary: item.summary || '',
      explanation: item.explanation || '',
    })) as LaboratoryTrendInsight[];
  } catch {
    return null;
  }
};

export const fetchLaboratoryCommentsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_comments').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      labId: item.lab_id,
      author: item.author,
      role: item.role,
      comment: item.comment,
      createdAt: item.created_at,
    })) as LaboratoryComment[];
  } catch {
    return null;
  }
};

export const saveLaboratoryCommentToSupabase = async (comment: LaboratoryComment) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('laboratory_comments').insert([{
      lab_id: comment.labId,
      author: comment.author,
      role: comment.role,
      comment: comment.comment,
      created_at: comment.createdAt,
    }]).select();
    if (error) console.warn('Supabase saveLaboratoryComment error:', error.message);
    return data;
  } catch {
    return null;
  }
};

// 1. Hydration / Water Intake Logs
const mapHydrationLog = (item: any): HydrationLog => ({
  id: item.id,
  timestamp: item.logged_at ? new Date(item.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now',
  loggedAt: item.logged_at || new Date().toISOString(),
  type: item.beverage_type || item.drink_type || 'Water',
  amountMl: item.amount_ml ?? item.amount_ml_later ?? 0,
  hydrationValueMl: item.hydration_value_ml ?? item.amount_ml ?? 0,
  source: item.source || 'manual',
  isOptimized: Boolean(item.is_optimized),
  notes: item.notes || '',
});

export const fetchHydrationLogsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('hydration_logs')
      .select('*')
      .order('logged_at', { ascending: false });
    if (error) {
      const fallback = await supabase.from('water_intake_logs').select('*').order('logged_at', { ascending: false });
      if (fallback.error) return null;
      return (fallback.data || []).map(mapHydrationLog);
    }
    return (data || []).map(mapHydrationLog);
  } catch (err) {
    return null;
  }
};

export const saveHydrationLogToSupabase = async (entry: HydrationLog) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_logs').insert([{
      user_id: 'warrior-001',
      amount_ml: entry.amountMl,
      beverage_type: entry.type,
      hydration_value_ml: entry.hydrationValueMl ?? entry.amountMl,
      source: entry.source || 'manual',
      is_optimized: entry.isOptimized ?? true,
      notes: entry.notes || '',
      logged_at: entry.loggedAt || new Date().toISOString(),
    }]).select();
    if (error) {
      const fallback = await supabase.from('water_intake_logs').insert([{
        user_id: 'warrior-001',
        amount_ml: entry.amountMl,
        beverage_type: entry.type,
        logged_at: entry.loggedAt || new Date().toISOString(),
      }]).select();
      return fallback.data;
    }
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchWaterLogsFromSupabase = async () => {
  return fetchHydrationLogsFromSupabase();
};

export const logWaterToSupabase = async (amountMl: number, beverageType = 'Water') => {
  return saveHydrationLogToSupabase({
    id: `hydration-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    loggedAt: new Date().toISOString(),
    type: beverageType as any,
    amountMl,
    hydrationValueMl: amountMl,
    source: 'manual',
    isOptimized: true,
    notes: 'Logged from hydration centre',
  });
};

export const fetchHydrationGoalsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_goals').select('*').order('synced_at', { ascending: false }).limit(1);
    if (error) return null;
    if (!data || data.length === 0) return null;
    const item = data[0];
    return {
      id: item.id,
      targetMl: item.target_ml ?? 3500,
      recommendedMl: item.recommended_ml ?? 3500,
      reason: item.reason || 'Personalised SCD hydration target',
      overrideBy: item.override_by || null,
      overrideReason: item.override_reason || null,
      syncedAt: item.synced_at,
    } as HydrationGoal;
  } catch (err) {
    return null;
  }
};

export const saveHydrationGoalToSupabase = async (goal: HydrationGoal) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_goals').upsert([{
      user_id: 'warrior-001',
      target_ml: goal.targetMl,
      recommended_ml: goal.recommendedMl,
      reason: goal.reason,
      override_by: goal.overrideBy || null,
      override_reason: goal.overrideReason || null,
      synced_at: new Date().toISOString(),
    }], { onConflict: 'user_id' }).select();
    if (error) console.warn('Supabase saveHydrationGoal error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchHydrationRemindersFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_reminders').select('*').order('time', { ascending: true });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      label: item.label,
      time: item.time,
      enabled: item.enabled !== false,
      repeat: item.repeat !== false,
      completed: Boolean(item.completed),
      category: item.category || 'morning',
    })) as HydrationReminder[];
  } catch (err) {
    return null;
  }
};

export const saveHydrationRemindersToSupabase = async (reminders: HydrationReminder[]) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_reminders').upsert(reminders.map((reminder) => ({
      id: reminder.id,
      user_id: 'warrior-001',
      label: reminder.label,
      time: reminder.time,
      enabled: reminder.enabled,
      repeat: reminder.repeat,
      completed: reminder.completed,
      category: reminder.category,
    })), { onConflict: 'id' }).select();
    if (error) console.warn('Supabase saveHydrationReminders error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchHydrationWeatherFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_weather').select('*').order('synced_at', { ascending: false }).limit(1);
    if (error) return null;
    if (!data || data.length === 0) return null;
    const item = data[0];
    return {
      id: item.id,
      city: item.city || 'Lagos',
      temperatureC: item.temperature_c ?? 32,
      humidityPct: item.humidity_pct ?? 70,
      uvIndex: item.uv_index ?? 8,
      heatIndexC: item.heat_index_c ?? 36,
      rainfallMm: item.rainfall_mm ?? 0,
      isDrySeason: Boolean(item.is_dry_season),
      hasHarmattanAlert: Boolean(item.has_harmattan_alert),
      advice: item.advice || 'Increase fluids during the heat.',
      syncedAt: item.synced_at,
    } as HydrationWeatherSnapshot;
  } catch (err) {
    return null;
  }
};

export const saveHydrationWeatherToSupabase = async (weather: HydrationWeatherSnapshot) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('hydration_weather').upsert([{
      user_id: 'warrior-001',
      city: weather.city,
      temperature_c: weather.temperatureC,
      humidity_pct: weather.humidityPct,
      uv_index: weather.uvIndex,
      heat_index_c: weather.heatIndexC,
      rainfall_mm: weather.rainfallMm,
      is_dry_season: weather.isDrySeason,
      has_harmattan_alert: weather.hasHarmattanAlert,
      advice: weather.advice,
      synced_at: new Date().toISOString(),
    }], { onConflict: 'user_id' }).select();
    if (error) console.warn('Supabase saveHydrationWeather error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchNutritionProfileFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('nutrition_profiles').select('*').order('updated_at', { ascending: false }).limit(1);
    if (error || !data || data.length === 0) return null;
    const item = data[0];
    return {
      id: item.id,
      age: item.age ?? 26,
      gender: item.gender || 'Prefer not to say',
      heightCm: item.height_cm ?? 160,
      weightKg: item.weight_kg ?? 60,
      bmi: item.bmi ?? 23,
      activityLevel: item.activity_level || 'Moderate',
      foodAllergies: item.food_allergies || [],
      foodIntolerances: item.food_intolerances || [],
      dietPreferences: item.diet_preferences || [],
      vegetarian: Boolean(item.vegetarian),
      vegan: Boolean(item.vegan),
      halal: Boolean(item.halal),
      lowSalt: Boolean(item.low_salt),
      diabeticDiet: Boolean(item.diabetic_diet),
      pregnancyStatus: Boolean(item.pregnancy_status),
      breastfeeding: Boolean(item.breastfeeding),
      budgetRange: item.budget_range || 'Moderate',
      favouriteFoods: item.favourite_foods || [],
      foodsToAvoid: item.foods_to_avoid || [],
      cookingSkills: item.cooking_skills || 'Intermediate',
      kitchenEquipment: item.kitchen_equipment || [],
      mealsPerDay: item.meals_per_day ?? 3,
      updatedAt: item.updated_at,
    } as NutritionProfile;
  } catch {
    return null;
  }
};

export const saveNutritionProfileToSupabase = async (profile: NutritionProfile) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('nutrition_profiles').upsert([{
      user_id: 'warrior-001',
      age: profile.age,
      gender: profile.gender,
      height_cm: profile.heightCm,
      weight_kg: profile.weightKg,
      bmi: profile.bmi,
      activity_level: profile.activityLevel,
      food_allergies: profile.foodAllergies,
      food_intolerances: profile.foodIntolerances,
      diet_preferences: profile.dietPreferences,
      vegetarian: profile.vegetarian,
      vegan: profile.vegan,
      halal: profile.halal,
      low_salt: profile.lowSalt,
      diabetic_diet: profile.diabeticDiet,
      pregnancy_status: profile.pregnancyStatus,
      breastfeeding: profile.breastfeeding,
      budget_range: profile.budgetRange,
      favourite_foods: profile.favouriteFoods,
      foods_to_avoid: profile.foodsToAvoid,
      cooking_skills: profile.cookingSkills,
      kitchen_equipment: profile.kitchenEquipment,
      meals_per_day: profile.mealsPerDay,
      updated_at: new Date().toISOString(),
    }], { onConflict: 'user_id' }).select();
    if (error) console.warn('Supabase saveNutritionProfile error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchMealPlansFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('meal_plans').select('*').order('generated_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      title: item.title,
      planType: item.plan_type || 'Daily',
      items: item.items || [],
      generatedAt: item.generated_at,
    })) as NutritionMealPlan[];
  } catch {
    return null;
  }
};

export const saveMealPlanToSupabase = async (plan: NutritionMealPlan) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('meal_plans').insert([{
      user_id: 'warrior-001',
      title: plan.title,
      plan_type: plan.planType,
      items: plan.items,
      generated_at: new Date().toISOString(),
    }]).select();
    if (error) console.warn('Supabase saveMealPlan error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchMealLogsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('meal_logs').select('*').order('logged_at', { ascending: false });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      mealType: item.meal_type || 'Meal',
      title: item.title || 'Meal',
      caloriesKcal: item.calories_kcal || 0,
      proteinGrams: item.protein_grams || 0,
      folateMcg: item.folate_mcg || 0,
      ironMg: item.iron_mg || 0,
      loggedAt: item.logged_at,
      notes: item.notes || '',
    })) as NutritionMealLog[];
  } catch {
    return null;
  }
};

export const saveMealLogToSupabase = async (log: NutritionMealLog) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('meal_logs').insert([{
      user_id: 'warrior-001',
      meal_type: log.mealType,
      title: log.title,
      calories_kcal: log.caloriesKcal,
      protein_grams: log.proteinGrams,
      folate_mcg: log.folateMcg,
      iron_mg: log.ironMg,
      logged_at: log.loggedAt || new Date().toISOString(),
      notes: log.notes || '',
    }]).select();
    if (error) console.warn('Supabase saveMealLog error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchFoodDatabaseFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('food_database').select('*').order('name', { ascending: true });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      region: item.region || 'National',
      category: item.category || 'General',
      servingSize: item.serving_size || '1 serving',
      caloriesKcal: item.calories_kcal || 0,
      proteinGrams: item.protein_grams || 0,
      carbohydratesGrams: item.carbohydrates_grams || 0,
      healthyFatGrams: item.healthy_fat_grams || 0,
      fibreGrams: item.fibre_grams || 0,
      folateMcg: item.folate_mcg || 0,
      ironMg: item.iron_mg || 0,
      calciumMg: item.calcium_mg || 0,
      vitaminCmg: item.vitamin_c_mg || 0,
      vitaminDmcg: item.vitamin_d_mcg || 0,
      potassiumMg: item.potassium_mg || 0,
      sodiumMg: item.sodium_mg || 0,
      hydrationValueMl: item.hydration_value_ml || 0,
      costEstimateNaira: item.cost_estimate_naira || 0,
      availability: item.availability || 'Available',
      notes: item.notes || '',
    })) as NutritionFoodItem[];
  } catch {
    return null;
  }
};

export const fetchNutritionRemindersFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('nutrition_reminders').select('*').order('time', { ascending: true });
    if (error) return null;
    return (data || []).map((item: any) => ({
      id: item.id,
      label: item.label,
      time: item.time,
      enabled: item.enabled !== false,
      category: item.category || 'Breakfast',
    })) as NutritionReminder[];
  } catch {
    return null;
  }
};

export const saveNutritionRemindersToSupabase = async (reminders: NutritionReminder[]) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('nutrition_reminders').upsert(reminders.map((reminder) => ({
      id: reminder.id,
      user_id: 'warrior-001',
      label: reminder.label,
      time: reminder.time,
      enabled: reminder.enabled,
      category: reminder.category,
    })), { onConflict: 'id' }).select();
    if (error) console.warn('Supabase saveNutritionReminders error:', error.message);
    return data;
  } catch {
    return null;
  }
};

// 2. Pain Logs
export const fetchPainLogsFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('pain_logs')
      .select('*')
      .order('logged_at', { ascending: false });
    if (error) return null;
    return data.map((item) => ({
      id: item.id,
      timestamp: item.logged_at ? new Date(item.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
      score: item.score,
      locations: item.locations || [],
      triggers: item.triggers || [],
      symptoms: item.symptoms || [],
      interventions: item.interventions || [],
      notes: item.notes || '',
    }));
  } catch (err) {
    return null;
  }
};

export const fetchPainCrisesFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('pain_crises')
      .select('*')
      .order('started_at', { ascending: false });
    if (error) {
      console.warn('Supabase fetchPainCrises error:', error.message);
      return null;
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      timestamp: item.started_at ? new Date(item.started_at).toLocaleString('en-NG', { dateStyle: 'short', timeStyle: 'short' }) : 'Today',
      score: item.pain_score ?? 0,
      severity: item.severity,
      painType: item.pain_type,
      duration: item.duration,
      frequency: item.frequency,
      locations: item.body_locations || [],
      characteristics: item.pain_characteristics || [],
      triggers: item.triggers || [],
      symptoms: item.symptoms || [],
      interventions: item.home_management || [],
      medicationName: item.medication_name,
      medicationDose: item.medication_dose,
      medicationTime: item.medication_time,
      painBeforeMedication: item.pain_before_medication,
      painAfterMedication: item.pain_after_medication,
      medicationEffectiveness: item.medication_effectiveness,
      sideEffects: item.side_effects,
      needAdditionalMedication: item.need_additional_medication,
      homeManagement: item.home_management || [],
      reliefScore: item.relief_score,
      timeUntilRelief: item.time_until_relief,
      hospitalName: item.hospital_name,
      diagnosis: item.diagnosis,
      doctorNotes: item.doctor_notes,
      emergencyFlag: item.emergency_flag,
      notes: item.notes,
    }));
  } catch (err) {
    console.warn('Supabase fetchPainCrises exception:', err);
    return null;
  }
};

export const savePainLogToSupabase = async (entry: Omit<PainEntry, 'id' | 'timestamp'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const payload = normalizePainEntryForSupabase(entry);
    const { data, error } = await supabase
      .from('pain_crises')
      .insert([payload])
      .select();

    if (error) {
      console.warn('Supabase savePainLog error:', error.message);
      return null;
    }

    const crisisId = data?.[0]?.id;
    if (crisisId) {
      const locationRows = (entry.locations || []).map((name) => ({ crisis_id: crisisId, name }));
      const triggerRows = (entry.triggers || []).map((name) => ({ crisis_id: crisisId, name }));
      const symptomRows = (entry.symptoms || []).map((name) => ({ crisis_id: crisisId, name }));
      const medicationRows = entry.medicationName ? [{ crisis_id: crisisId, medication_name: entry.medicationName, dose: entry.medicationDose || null, pain_before_medication: entry.painBeforeMedication ?? null, pain_after_medication: entry.painAfterMedication ?? null, effectiveness: entry.medicationEffectiveness || null }] : [];
      const recoveryRows = entry.emergencyFlag ? [{ crisis_id: crisisId, recovery_days: 0, pain_resolution: false, notes: 'Emergency flagged for urgent follow-up' }] : [];

      await Promise.allSettled([
        locationRows.length ? supabase.from('pain_locations').insert(locationRows) : Promise.resolve({ data: null, error: null }),
        triggerRows.length ? supabase.from('pain_triggers').insert(triggerRows) : Promise.resolve({ data: null, error: null }),
        symptomRows.length ? supabase.from('pain_symptoms').insert(symptomRows) : Promise.resolve({ data: null, error: null }),
        medicationRows.length ? supabase.from('pain_medications').insert(medicationRows) : Promise.resolve({ data: null, error: null }),
        recoveryRows.length ? supabase.from('pain_recovery').insert(recoveryRows) : Promise.resolve({ data: null, error: null }),
        supabase.from('pain_reports').insert([{ user_id: 'warrior-001', report_type: 'crisis_entry', period: 'single', title: 'Pain crisis entry', summary: `${entry.score}/10 pain logged`, generated_at: new Date().toISOString() }]),
      ]);
    }

    return data;
  } catch (err) {
    console.warn('Supabase savePainLog exception:', err);
    return null;
  }
};

// 3. Vitals, Sleep & Mood
export const saveVitalsLogToSupabase = async (log: Omit<VitalsLog, 'id' | 'timestamp'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data } = await supabase
      .from('vitals_logs')
      .insert([
        {
          user_id: 'warrior-001',
          temperature_c: log.temperatureC,
          sp_o2: log.oxygenSaturation,
          sleep_hours: log.sleepHours,
          mood_score: log.moodScore,
          fatigue_score: log.fatigueScore,
          logged_at: new Date().toISOString(),
        },
      ])
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

// 4. Daily Checklist
export const updateChecklistInSupabase = async (taskKey: string, completed: boolean) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data } = await supabase
      .from('daily_checklist')
      .upsert(
        {
          user_id: 'warrior-001',
          task_key: taskKey,
          completed: completed,
          date: new Date().toISOString().split('T')[0],
        },
        { onConflict: 'user_id, task_key, date' }
      )
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

// 5. Widget Layout Preferences
export const saveWidgetPreferencesToSupabase = async (order: DashboardWidgetId[], hidden: DashboardWidgetId[]) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data } = await supabase
      .from('widget_preferences')
      .upsert({
        user_id: 'warrior-001',
        widget_order: order,
        hidden_widgets: hidden,
        updated_at: new Date().toISOString(),
      })
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

// 6. Medical & Patient Profile EHR Persistence
export const saveMedicalProfileToSupabase = async (profile: Partial<MedicalProfile>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('medical_profiles')
      .upsert(
        {
          user_id: 'warrior-001',
          genotype: profile.genotype || 'SS',
          blood_group: profile.bloodGroup || 'O+',
          rhesus_factor: profile.rhesusFactor || '+',
          baseline_hb_gdl: profile.baselineHbGdl,
          usual_oxygen_saturation_pct: profile.usualOxygenSaturationPct,
          primary_diagnosis: profile.primaryDiagnosis,
          haematologist_name: profile.haematologistName,
          primary_hospital: profile.primaryHospital,
          drug_allergies: profile.drugAllergies,
          food_allergies: profile.foodAllergies,
          current_medications: profile.currentMedications,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select();
    if (error) console.warn('Supabase saveMedicalProfile error:', error.message);
    return data;
  } catch (err) {
    console.warn('Supabase saveMedicalProfile exception:', err);
    return null;
  }
};

export const saveMedicalDocumentToSupabase = async (doc: Omit<MedicalDocument, 'id' | 'dateUploaded' | 'version' | 'isVerified'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('medical_documents')
      .insert([
        {
          user_id: 'warrior-001',
          title: doc.title,
          category: doc.category,
          file_url: doc.fileUrl,
          file_name: doc.fileName,
          file_size_kb: doc.fileSizeKb,
          file_type: doc.fileType,
          date_uploaded: new Date().toISOString().split('T')[0],
          hospital_name: doc.hospitalName,
          notes: doc.notes,
        },
      ])
      .select();
    if (error) console.warn('Supabase saveMedicalDocument error:', error.message);
    return data;
  } catch (err) {
    return null;
  }
};

export const saveTimelineEventToSupabase = async (event: Omit<TimelineEvent, 'id'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('patient_timeline')
      .insert([
        {
          user_id: 'warrior-001',
          date: event.date,
          year: event.year,
          month: event.month,
          title: event.title,
          category: event.category,
          hospital: event.hospital,
          doctor: event.doctor,
          description: event.description,
          severity: event.severity,
        },
      ])
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchCaregiverDataFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const profile = await supabase.from('caregiver_profiles').select('*').eq('patient_id', emergencyUserId).maybeSingle();
    const permissions = await supabase.from('caregiver_permissions').select('*').eq('patient_id', emergencyUserId).order('created_at', { ascending: false });
    const tasks = await supabase.from('caregiver_tasks').select('*').eq('patient_id', emergencyUserId).order('created_at', { ascending: false });
    const notifications = await supabase.from('caregiver_notifications').select('*').eq('patient_id', emergencyUserId).order('created_at', { ascending: false });
    const messages = await supabase.from('caregiver_messages').select('*').eq('patient_id', emergencyUserId).order('created_at', { ascending: false });
    const reports = await supabase.from('caregiver_reports').select('*').eq('patient_id', emergencyUserId).order('generated_at', { ascending: false });
    const links = await supabase.from('patient_caregiver_links').select('*').eq('patient_id', emergencyUserId).order('created_at', { ascending: false });
    const groups = await supabase.from('family_groups').select('*').eq('patient_ids', emergencyUserId);

    return {
      profile: profile.data ? {
        id: profile.data.id,
        name: profile.data.name,
        relationship: profile.data.relationship,
        email: profile.data.email,
        phone: profile.data.phone,
        photoUrl: profile.data.photo_url,
        verificationStatus: profile.data.verification_status || 'verified',
        emergencyContactStatus: profile.data.emergency_contact_status || 'active',
        role: profile.data.role || 'Primary Caregiver',
        createdAt: profile.data.created_at || new Date().toISOString(),
      } : null,
      permissions: permissions.data || [],
      tasks: tasks.data || [],
      notifications: notifications.data || [],
      messages: messages.data || [],
      reports: reports.data || [],
      links: links.data || [],
      groups: groups.data || [],
    };
  } catch {
    return null;
  }
};

export const saveCaregiverProfileToSupabase = async (profile: CaregiverProfile) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_profiles').insert([{ id: profile.id, patient_id: emergencyUserId, name: profile.name, relationship: profile.relationship, email: profile.email, phone: profile.phone, photo_url: profile.photoUrl, verification_status: profile.verificationStatus, emergency_contact_status: profile.emergencyContactStatus, role: profile.role, created_at: profile.createdAt }]).select();
    if (error) console.warn('Supabase saveCaregiverProfile error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverPermissionToSupabase = async (permission: CaregiverPermissionSet) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_permissions').insert([{ id: permission.id, caregiver_id: permission.caregiverId, patient_id: permission.patientId, profile: permission.profile, medication: permission.medication, hydration: permission.hydration, nutrition: permission.nutrition, pain_logs: permission.painLogs, laboratory_results: permission.laboratoryResults, appointments: permission.appointments, emergency_information: permission.emergencyInformation, messages: permission.messages, documents: permission.documents, reports: permission.reports, ai_summaries: permission.aiSummaries, access_level: permission.accessLevel, expires_at: permission.expiresAt, revoked: permission.revoked, created_at: permission.createdAt }]).select();
    if (error) console.warn('Supabase saveCaregiverPermission error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverTaskToSupabase = async (task: CaregiverTask) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_tasks').insert([{ id: task.id, patient_id: task.patientId, title: task.title, description: task.description, priority: task.priority, status: task.status, due_date: task.dueDate, assigned_to: task.assignedTo, completed_at: task.completedAt, created_at: task.createdAt }]).select();
    if (error) console.warn('Supabase saveCaregiverTask error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverNotificationToSupabase = async (notification: CaregiverNotificationItem) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_notifications').insert([{ id: notification.id, patient_id: notification.patientId, title: notification.title, message: notification.message, type: notification.type, read: notification.read, created_at: notification.createdAt }]).select();
    if (error) console.warn('Supabase saveCaregiverNotification error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverMessageToSupabase = async (message: CaregiverMessage) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_messages').insert([{ id: message.id, patient_id: message.patientId, sender_name: message.senderName, sender_role: message.senderRole, content: message.content, created_at: message.createdAt, read: message.read, attachment_url: message.attachmentUrl }]).select();
    if (error) console.warn('Supabase saveCaregiverMessage error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverReportToSupabase = async (report: CaregiverReport) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_reports').insert([{ id: report.id, patient_id: report.patientId, title: report.title, type: report.type, format: report.format, generated_at: report.generatedAt }]).select();
    if (error) console.warn('Supabase saveCaregiverReport error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const savePatientCaregiverLinkToSupabase = async (link: PatientCaregiverLink) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('patient_caregiver_links').insert([{ id: link.id, patient_id: link.patientId, caregiver_id: link.caregiverId, status: link.status, invite_method: link.inviteMethod, created_at: link.createdAt }]).select();
    if (error) console.warn('Supabase savePatientCaregiverLink error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverAuditLogToSupabase = async (action: string, actorName: string, actorRole: string, details: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('caregiver_audit_logs').insert([{ user_id: emergencyUserId, action, actor_name: actorName, actor_role: actorRole, details, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveCaregiverAuditLog error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCaregiverShareToSupabase = async (share: Omit<CaregiverShare, 'id' | 'dateShared' | 'inviteCode' | 'status'>, inviteCode: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase
      .from('caregiver_shares')
      .insert([
        {
          user_id: 'warrior-001',
          shared_with_name: share.sharedWithName,
          shared_with_email_or_phone: share.sharedWithEmailOrPhone,
          relationship: share.relationship,
          permission_level: share.permissionLevel,
          invite_code: inviteCode,
          date_shared: new Date().toISOString().split('T')[0],
          status: 'active',
        },
      ])
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

export const fetchEducationDataFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const [coursesResponse, researchResponse, newsResponse, quizzesResponse, bookmarksResponse, certificatesResponse, submissionsResponse] = await Promise.all([
      supabase.from('courses').select('*').order('created_at', { ascending: false }),
      supabase.from('research_updates').select('*').order('published_at', { ascending: false }),
      supabase.from('health_news').select('*').order('published_at', { ascending: false }),
      supabase.from('quizzes').select('*').order('created_at', { ascending: false }),
      supabase.from('bookmarks').select('*').eq('user_id', emergencyUserId).order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').eq('user_id', emergencyUserId).order('issued_at', { ascending: false }),
      supabase.from('content_submissions').select('*').order('submitted_at', { ascending: false }),
    ]);

    return {
      courses: (coursesResponse.data || []) as EducationCourse[],
      research: (researchResponse.data || []) as EducationResearchUpdate[],
      news: (newsResponse.data || []) as EducationHealthNews[],
      quizzes: (quizzesResponse.data || []) as EducationQuiz[],
      bookmarks: (bookmarksResponse.data || []) as EducationBookmark[],
      certificates: (certificatesResponse.data || []) as EducationCertificate[],
      submissions: (submissionsResponse.data || []) as ContentSubmission[],
    };
  } catch {
    return null;
  }
};

export const fetchCommunityDataFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const [postsResponse, groupsResponse, eventsResponse, volunteersResponse, campaignsResponse, ngosResponse, mentorsResponse] = await Promise.all([
      supabase.from('community_posts').select('*').order('created_at', { ascending: false }),
      supabase.from('community_groups').select('*').order('created_at', { ascending: false }),
      supabase.from('events').select('*').order('event_date', { ascending: true }),
      supabase.from('volunteers').select('*').order('created_at', { ascending: false }),
      supabase.from('blood_campaigns').select('*').order('created_at', { ascending: false }),
      supabase.from('ngo_directory').select('*').order('created_at', { ascending: false }),
      supabase.from('mentor_matches').select('*').order('created_at', { ascending: false }),
    ]);

    return {
      posts: (postsResponse.data || []).map((item: any) => ({
        id: item.id,
        authorName: item.author_name || 'Community Member',
        authorRole: item.author_role || 'Community Member',
        authorGenotype: item.author_genotype,
        timestamp: item.created_at ? new Date(item.created_at).toLocaleDateString('en-NG') : 'Recently shared',
        title: item.title,
        content: item.content,
        category: item.category || 'General Discussion',
        likesCount: item.likes_count || 0,
        commentsCount: item.comments_count || 0,
        location: item.location,
        visibility: item.visibility || 'public',
        isFeatured: Boolean(item.is_featured),
        tags: item.tags || [],
        groupName: item.group_name,
        createdAt: item.created_at,
        isVerified: Boolean(item.is_verified),
      })) as CommunityPost[],
      groups: (groupsResponse.data || []).map((item: any) => ({ id: item.id, name: item.name, description: item.description, category: item.category || 'Public', membersCount: item.members_count || 0, isOpen: Boolean(item.is_open), location: item.location })) as CommunityGroup[],
      events: (eventsResponse.data || []).map((item: any) => ({ id: item.id, title: item.title, type: item.type || 'Webinar', date: item.event_date || item.date, location: item.location, attendeesCount: item.attendees_count || 0, description: item.description })) as CommunityEvent[],
      volunteers: (volunteersResponse.data || []).map((item: any) => ({ id: item.id, title: item.title, skills: item.skills || [], availability: item.availability || 'Flexible', location: item.location, hoursRequired: item.hours_required || 4, description: item.description })) as VolunteerOpportunity[],
      campaigns: (campaignsResponse.data || []).map((item: any) => ({ id: item.id, title: item.title, location: item.location, bloodGroupNeeded: item.blood_group_needed || 'Any', volunteersNeeded: item.volunteers_needed || 0, description: item.description })) as BloodDonationCampaign[],
      ngos: (ngosResponse.data || []).map((item: any) => ({ id: item.id, name: item.name, category: item.category || 'Organisation', services: item.services || [], coverageArea: item.coverage_area || 'Nigeria', contact: item.contact || 'Contact available' })) as NGODirectoryEntry[],
      mentors: (mentorsResponse.data || []).map((item: any) => ({ id: item.id, name: item.name, role: item.role || 'Mentor', expertise: item.expertise || 'Support', availability: item.availability || 'Available' })) as MentorMatch[],
    };
  } catch {
    return null;
  }
};

export const saveCommunityPostToSupabase = async (post: CommunityPost) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('community_posts').insert([{ author_name: post.authorName, author_role: post.authorRole, author_genotype: post.authorGenotype, title: post.title, content: post.content, category: post.category, likes_count: post.likesCount, comments_count: post.commentsCount, location: post.location, visibility: post.visibility || 'public', is_featured: Boolean(post.isFeatured), tags: post.tags || [], group_name: post.groupName, created_at: new Date().toISOString(), is_verified: Boolean(post.isVerified) }]).select();
    if (error) console.warn('Supabase saveCommunityPost error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCommunityGroupToSupabase = async (group: CommunityGroup) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('community_groups').insert([{ name: group.name, description: group.description, category: group.category, members_count: group.membersCount, is_open: group.isOpen, location: group.location, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveCommunityGroup error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveCommunityEventToSupabase = async (event: CommunityEvent) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('events').insert([{ title: event.title, type: event.type, event_date: event.date, location: event.location, attendees_count: event.attendeesCount, description: event.description, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveCommunityEvent error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveVolunteerToSupabase = async (volunteer: VolunteerOpportunity) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('volunteers').insert([{ title: volunteer.title, skills: volunteer.skills, availability: volunteer.availability, location: volunteer.location, hours_required: volunteer.hoursRequired, description: volunteer.description, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveVolunteer error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveBloodCampaignToSupabase = async (campaign: BloodDonationCampaign) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('blood_campaigns').insert([{ title: campaign.title, location: campaign.location, blood_group_needed: campaign.bloodGroupNeeded, volunteers_needed: campaign.volunteersNeeded, description: campaign.description, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveBloodCampaign error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveNGOToSupabase = async (ngo: NGODirectoryEntry) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('ngo_directory').insert([{ name: ngo.name, category: ngo.category, services: ngo.services, coverage_area: ngo.coverageArea, contact: ngo.contact, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveNGO error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveEducationCourseToSupabase = async (course: EducationCourse) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('courses').insert([{ id: course.id, title: course.title, subtitle: course.subtitle, category: course.category, level: course.level, lessons_count: course.lessonsCount, duration_hours: course.durationHours, progress_percent: course.progressPercent, description: course.description, tags: course.tags, audience: course.audience, is_featured: course.isFeatured || false, created_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveEducationCourse error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveEducationBookmarkToSupabase = async (bookmark: EducationBookmark) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('bookmarks').insert([{ id: bookmark.id, user_id: bookmark.userId, item_type: bookmark.itemType, item_id: bookmark.itemId, title: bookmark.title, category: bookmark.category, created_at: bookmark.createdAt }]).select();
    if (error) console.warn('Supabase saveEducationBookmark error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveEducationCertificateToSupabase = async (certificate: EducationCertificate) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('certificates').insert([{ id: certificate.id, user_id: certificate.userId, title: certificate.title, issued_at: certificate.issuedAt, completed_at: certificate.completedAt, level: certificate.level }]).select();
    if (error) console.warn('Supabase saveEducationCertificate error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveEducationResearchToSupabase = async (research: EducationResearchUpdate) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('research_updates').insert([{ id: research.id, title: research.title, category: research.category, summary: research.summary, evidence_level: research.evidenceLevel, relevance_for_nigeria: research.relevanceForNigeria, article_url: research.articleUrl, published_at: research.date }]).select();
    if (error) console.warn('Supabase saveEducationResearch error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveEducationNewsToSupabase = async (news: EducationHealthNews) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('health_news').insert([{ id: news.id, title: news.title, issuer: news.issuer, category: news.category, summary: news.summary, article_url: news.articleUrl, published_at: news.publishedAt }]).select();
    if (error) console.warn('Supabase saveEducationNews error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveContentSubmissionToSupabase = async (submission: ContentSubmission) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('content_submissions').insert([{ id: submission.id, submitted_by: submission.submittedBy, title: submission.title, type: submission.type, summary: submission.summary, status: submission.status, submitted_at: submission.submittedAt }]).select();
    if (error) console.warn('Supabase saveContentSubmission error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const fetchAdminConsoleDataFromSupabase = async (): Promise<AdminConsoleData | null> => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const [usersResponse, rolesResponse, permissionsResponse, orgsResponse, contentResponse, flagsResponse, settingsResponse, auditResponse, securityResponse, backupResponse, errorsResponse, performanceResponse, consentsResponse] = await Promise.all([
      supabase.from('admin_profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('admin_roles').select('*').order('created_at', { ascending: false }),
      supabase.from('permissions').select('*').order('created_at', { ascending: false }),
      supabase.from('organisation_profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('content_versions').select('*').order('published_at', { ascending: false }),
      supabase.from('feature_flags').select('*').order('created_at', { ascending: false }),
      supabase.from('system_settings').select('*').order('updated_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('security_events').select('*').order('created_at', { ascending: false }),
      supabase.from('backup_jobs').select('*').order('scheduled_at', { ascending: false }),
      supabase.from('error_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('performance_metrics').select('*').order('created_at', { ascending: false }),
      supabase.from('consent_records').select('*').order('updated_at', { ascending: false }),
    ]);

    const users: AdminUserRecord[] = (usersResponse.data || []).map((item: any) => ({
      id: item.id,
      fullName: item.full_name || item.fullName || 'Admin User',
      email: item.email || '',
      role: item.role || 'platform_admin',
      organisation: item.organisation || 'SickleCare AI',
      status: item.status || 'active',
      verified: Boolean(item.verified),
      mfaEnabled: Boolean(item.mfa_enabled),
      lastSeen: item.last_seen || item.updated_at || new Date().toISOString(),
    }));

    const roles: AdminRoleDefinition[] = (rolesResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.name || 'Role',
      scope: item.scope || 'platform',
      permissions: item.permissions || [],
      custom: Boolean(item.custom),
    }));

    const permissions: AdminPermissionDefinition[] = (permissionsResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.name || 'permission',
      description: item.description || '',
      category: item.category || 'platform',
    }));

    const organisations: OrganisationProfile[] = (orgsResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.name || 'Organisation',
      type: item.type || 'Partner',
      contactEmail: item.contact_email || item.contactEmail || '',
      city: item.city || '',
      country: item.country || 'Nigeria',
      services: item.services || [],
      verificationStatus: item.verification_status || item.verificationStatus || 'pending',
      region: item.region || 'West Africa',
    }));

    const content: AdminContentVersion[] = (contentResponse.data || []).map((item: any) => ({
      id: item.id,
      title: item.title || 'Untitled content',
      type: item.type || 'Article',
      author: item.author || 'Editor',
      summary: item.summary || '',
      status: item.status || 'draft',
      version: item.version || 1,
      publishedAt: item.published_at || item.publishedAt,
    }));

    const featureFlags: AdminFeatureFlag[] = (flagsResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.name || 'Flag',
      description: item.description || '',
      enabled: Boolean(item.enabled),
      rollout: item.rollout || 'all',
    }));

    const settings: AdminSystemSetting[] = (settingsResponse.data || []).map((item: any) => ({
      id: item.id,
      key: item.key || 'setting',
      description: item.description || '',
      value: item.value || 'off',
      updatedAt: item.updated_at || item.updatedAt || new Date().toISOString(),
    }));

    const auditLogs: AdminAuditEntry[] = (auditResponse.data || []).map((item: any) => ({
      id: item.id,
      actor: item.actor_name || item.actor || 'System',
      action: item.action || 'action',
      details: item.details || '',
      severity: item.severity || 'info',
      timestamp: item.created_at || item.timestamp || new Date().toISOString(),
    }));

    const securityEvents: AdminSecurityEvent[] = (securityResponse.data || []).map((item: any) => ({
      id: item.id,
      title: item.title || 'Security event',
      details: item.details || '',
      severity: item.severity || 'warning',
      timestamp: item.created_at || item.timestamp || new Date().toISOString(),
    }));

    const backupJobs: AdminBackupJob[] = (backupResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.name || 'Backup',
      status: item.status || 'scheduled',
      scheduledAt: item.scheduled_at || item.scheduledAt || new Date().toISOString(),
    }));

    const errors: AdminErrorLog[] = (errorsResponse.data || []).map((item: any) => ({
      id: item.id,
      service: item.service || 'platform',
      message: item.message || '',
      severity: item.severity || 'warning',
      timestamp: item.created_at || item.timestamp || new Date().toISOString(),
    }));

    const performance: AdminPerformanceMetric[] = (performanceResponse.data || []).map((item: any) => ({
      id: item.id,
      name: item.metric_name || item.name || 'metric',
      value: item.metric_value || item.value || '0',
      unit: item.unit || '',
    }));

    const consents: AdminConsentRecord[] = (consentsResponse.data || []).map((item: any) => ({
      id: item.id,
      subject: item.subject || 'patient',
      type: item.consent_type || item.type || 'consent',
      status: item.status || 'active',
      updatedAt: item.updated_at || item.updatedAt || new Date().toISOString(),
    }));

    const overview = {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'active').length,
      newRegistrations: Math.max(1, Math.round(users.length / 4)),
      verifiedDoctors: users.filter((u) => u.role.includes('doctor')).length,
      hospitals: organisations.filter((org) => org.type === 'Hospital').length,
      caregivers: Math.max(2, Math.round(users.length / 6)),
      communityActivity: Math.max(12, users.length + 10),
      healthAnalytics: Math.max(32, users.length + 20),
      researchActivity: Math.max(7, Math.round(users.length / 5)),
      notificationDelivery: 96,
      platformHealth: 98,
      storageUsage: 42,
      apiUsage: Math.max(1200, users.length * 80),
      recentErrors: errors.length,
      securityAlerts: securityEvents.filter((event) => event.severity === 'critical').length,
      auditActivity: auditLogs.length,
    };

    return {
      overview,
      users,
      roles,
      permissions,
      organisations,
      content,
      featureFlags,
      settings,
      auditLogs,
      securityEvents,
      apiKeys: [],
      backupJobs,
      errors,
      performance,
      consents,
    };
  } catch {
    return null;
  }
};

export const saveSystemSettingToSupabase = async (setting: AdminSystemSetting) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('system_settings').upsert([{ id: setting.id, key: setting.key, description: setting.description, value: setting.value, updated_at: setting.updatedAt }]).select();
    if (error) console.warn('Supabase saveSystemSetting error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveFeatureFlagToSupabase = async (flag: AdminFeatureFlag) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('feature_flags').upsert([{ id: flag.id, name: flag.name, description: flag.description, enabled: flag.enabled, rollout: flag.rollout, updated_at: new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveFeatureFlag error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveContentVersionToSupabase = async (content: AdminContentVersion) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('content_versions').upsert([{ id: content.id, title: content.title, type: content.type, author: content.author, summary: content.summary, status: content.status, version: content.version, published_at: content.publishedAt || new Date().toISOString() }]).select();
    if (error) console.warn('Supabase saveContentVersion error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveOrganisationProfileToSupabase = async (org: OrganisationProfile) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data, error } = await supabase.from('organisation_profiles').upsert([{ id: org.id, name: org.name, type: org.type, contact_email: org.contactEmail, city: org.city, country: org.country, services: org.services, verification_status: org.verificationStatus, region: org.region }]).select();
    if (error) console.warn('Supabase saveOrganisationProfile error:', error.message);
    return data;
  } catch {
    return null;
  }
};

export const saveAuditLogToSupabase = async (action: string, actorName: string, actorRole: string, details: string) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data } = await supabase
      .from('access_audit_logs')
      .insert([
        {
          user_id: 'warrior-001',
          action,
          actor_name: actorName,
          actor_role: actorRole,
          ip_or_device: 'SickleCare Web/Mobile App',
          details,
          timestamp: new Date().toISOString(),
        },
      ])
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

export const saveDoctorNoteToSupabase = async (note: Omit<DoctorNote, 'id' | 'date'>) => {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null;
  try {
    const { data } = await supabase
      .from('doctor_consultation_notes')
      .insert([
        {
          user_id: 'warrior-001',
          doctor_name: note.doctorName,
          hospital_name: note.hospitalName,
          specialty: note.specialty,
          consultation_summary: note.consultationSummary,
          diagnosis_record: note.diagnosisRecord,
          prescriptions_added: note.prescriptionsAdded,
          recommended_investigations: note.recommendedInvestigations,
          treatment_plan: note.treatmentPlan,
          date: new Date().toISOString().split('T')[0],
        },
      ])
      .select();
    return data;
  } catch (err) {
    return null;
  }
};

// 7. Realtime Subscription Setup
export const setupSupabaseRealtimeSubscriptions = (
  onWaterUpdate?: (payload: any) => void,
  onPainUpdate?: (payload: any) => void,
  onMedicationUpdate?: (payload: any) => void,
  onChecklistUpdate?: (payload: any) => void,
  onWidgetPrefUpdate?: (payload: any) => void
) => {
  if (!isSupabaseConfigured || !supabase) return () => {};

  const channel = supabase
    .channel('dashboard-realtime-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'water_intake_logs' }, (payload) => {
      if (onWaterUpdate) onWaterUpdate(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pain_crises' }, (payload) => {
      if (onPainUpdate) onPainUpdate(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pain_logs' }, (payload) => {
      if (onPainUpdate) onPainUpdate(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'medication_logs' }, (payload) => {
      if (onMedicationUpdate) onMedicationUpdate(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_checklist' }, (payload) => {
      if (onChecklistUpdate) onChecklistUpdate(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'widget_preferences' }, (payload) => {
      if (onWidgetPrefUpdate) onWidgetPrefUpdate(payload);
    })
    .subscribe();

  return () => {
    if (supabase) {
      supabase.removeChannel(channel);
    }
  };
};
