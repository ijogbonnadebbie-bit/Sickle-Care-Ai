export type Role =
  | 'patient'
  | 'parent'
  | 'caregiver'
  | 'doctor'
  | 'hospital_admin'
  | 'ngo'
  | 'researcher'
  | 'admin';

export type Genotype = 'SS' | 'SC' | 'Sβ-thal' | 'AS' | 'AA';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface UserProfile {
  id: string;
  name: string;
  fullName?: string;
  preferredName?: string;
  email: string;
  role: Role;
  genotype: Genotype;
  bloodGroup: BloodGroup;
  rhesusFactor?: '+' | '-';
  age: number;
  gender?: 'Male' | 'Female' | 'Other';
  dateOfBirth?: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  occupation?: string;
  nationality?: string;
  stateOfOrigin?: string;
  stateOfResidence?: string;
  localGovernmentArea?: string;
  city?: string;
  homeAddress?: string;
  phoneNumbers?: string;
  location: string; // e.g. "Lagos, Nigeria"
  preferredLanguage?: string;
  primaryHospital: string;
  primaryDoctor: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  nextOfKinName?: string;
  nextOfKinRelation?: string;
  nextOfKinPhone?: string;
  caregiverName?: string;
  caregiverPhone?: string;
  parentGuardianName?: string;
  parentGuardianPhone?: string;
  hospitalRegistrationNumber?: string;
  nhiaInsuranceNumber?: string;
  privateInsuranceName?: string;
  privateInsurancePolicyNumber?: string;
  privateInsuranceHmo?: string;
  hydroxyureaDoseMg?: number;
  avatarUrl?: string;
  allergies?: string;
  baselineHb?: string;
}

export interface EmergencyProfile {
  id: string;
  fullName: string;
  photoUrl: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  bloodGroup: string;
  genotype: string;
  weightKg: number;
  heightCm: number;
  currentMedications: string[];
  medicationAllergies: string[];
  foodAllergies: string[];
  medicalAllergies: string[];
  majorMedicalConditions: string[];
  primaryHospital: string;
  primaryHaematologist: string;
  emergencyContacts: string[];
  insuranceInformation: string;
  nhiaDetails: string;
  importantNotes: string;
  lastBloodTransfusion: string;
  specialInstructions: string;
  lastHospitalVisit: string;
  uniqueEmergencyId: string;
}

export interface EmergencyContact {
  id: string;
  userId?: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  address?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  preferredContactMethod: 'phone' | 'sms' | 'email' | 'whatsapp';
  permissions: 'emergency' | 'full' | 'view_only';
  isPrimary: boolean;
  createdAt: string;
}

export interface EmergencyEvent {
  id: string;
  userId?: string;
  date: string;
  time: string;
  location: string;
  trigger: string;
  symptoms: string;
  hospital: string;
  doctor: string;
  outcome: string;
  followUp: string;
}

export interface EmergencyDocumentItem {
  id: string;
  title: string;
  category: string;
  fileUrl: string;
  uploadedAt: string;
  sizeKb: number;
  note?: string;
}

export interface HospitalDirectoryItem {
  id: string;
  name: string;
  address: string;
  state: string;
  city: string;
  phone: string;
  emergencyServices: string;
  haematologyUnit: boolean;
  bloodBankAvailability: boolean;
  coordinates: string;
  openingHours: string;
  type: string;
}

export interface BloodBankDirectoryItem {
  id: string;
  name: string;
  address: string;
  state: string;
  city: string;
  phone: string;
  hours: string;
  emergencyAvailable: boolean;
}

export interface AmbulanceDirectoryItem {
  id: string;
  name: string;
  coverageArea: string;
  phone: string;
  type: string;
  state: string;
}

export interface VaccinationItem {
  name: string;
  category: 'Pneumococcal (PCV13)' | 'Pneumococcal (PPSV23)' | 'Meningococcal ACWY' | 'Meningococcal B' | 'Haemophilus influenzae type b (Hib)' | 'Hepatitis B' | 'Annual Influenza' | 'Typhoid' | 'Yellow Fever';
  status: 'Completed' | 'Due' | 'Overdue' | 'Not Started';
  lastAdministeredDate?: string;
  nextDueDate?: string;
  notes?: string;
}

export interface MedicalProfile {
  userId: string;
  genotype: Genotype;
  bloodGroup: BloodGroup;
  rhesusFactor: '+' | '-';
  baselineHbGdl: number;
  usualOxygenSaturationPct: number;
  usualBloodPressure: string;
  usualWeightKg: number;
  usualHeightCm: number;
  bmi: number;
  primaryDiagnosis: string;
  ageAtDiagnosis: number;
  haematologistName: string;
  primaryHospital: string;
  secondaryHospital?: string;
  primaryCarePhysician?: string;
  otherSpecialists?: string[];
  medicalConditions: string[];
  foodAllergies: string[];
  drugAllergies: string[];
  latexAllergy: boolean;
  vaccinations: VaccinationItem[];
  currentMedications: string[];
  previousMedications: string[];
  medicationIntolerances: string[];
  bloodTransfusionHistory: {
    totalUnitsReceived: number;
    lastTransfusionDate?: string;
    transfusionReactions?: string;
  };
  exchangeTransfusionHistory: {
    performed: boolean;
    lastDate?: string;
    notes?: string;
  };
  stemCellTransplantHistory: {
    eligibleOrCompleted: boolean;
    status: 'None' | 'Eligible / Seeking Donor' | 'Completed';
    dateCompleted?: string;
    notes?: string;
  };
  geneTherapyHistory: {
    status: 'None' | 'Interested' | 'Enrolled' | 'Completed';
    details?: string;
  };
  clinicalTrialParticipation?: string;
  previousAdmissionsCount: number;
  icuAdmissionsCount: number;
  surgicalHistory: string[];
  familyMedicalHistory: string;
  lifestyle: {
    smokingStatus: 'Never' | 'Former' | 'Current';
    alcoholUse: 'None' | 'Occasional' | 'Regular';
    exerciseLevel: 'Sedentary' | 'Light' | 'Moderate' | 'Vigorous';
    hydrationHabits: string;
    sleepHabitsHours: number;
    dietaryPreferences: string;
  };
  pregnancyHistory?: {
    isApplicable: boolean;
    pregnanciesCount: number;
    deliveriesCount: number;
    highRiskScdMonitoring: boolean;
    notes?: string;
  };
  menstrualHistory?: {
    isApplicable: boolean;
    cycleRegularity: 'Regular' | 'Irregular' | 'Amenorrhea';
    painWithMenstruation: boolean;
  };
  mentalHealthHistory?: string;
  painProfile: {
    frequencyPerYear: number;
    commonTriggers: string[];
    commonLocations: string[];
  };
  knownComplications: {
    acuteChestSyndrome: boolean;
    stroke: boolean;
    legUlcers: boolean;
    kidneyDisease: boolean;
    gallstones: boolean;
    retinopathy: boolean;
    pulmonaryHypertension: boolean;
    priapism: boolean;
    avascularNecrosis: boolean;
    cardiacProblems: boolean;
    neurologicalComplications: boolean;
    otherConditions: string[];
  };
}

export type MedicalDocumentCategory =
  | 'Laboratory Report'
  | 'Hospital Discharge Letter'
  | 'X-ray'
  | 'MRI Report'
  | 'CT Scan Report'
  | 'Prescription Image'
  | 'Referral Letter'
  | 'Vaccination Card'
  | 'Medical Certificate'
  | 'Insurance Document'
  | 'Doctor Letter'
  | 'Blood Test Result'
  | 'ECG Report'
  | 'Other Medical Document';

export interface MedicalDocument {
  id: string;
  title: string;
  category: MedicalDocumentCategory;
  fileUrl: string;
  fileName: string;
  fileSizeKb: number;
  fileType: string;
  dateUploaded: string;
  uploadedBy: string;
  version: number;
  isVerified: boolean;
  hospitalName?: string;
  notes?: string;
}

export type TimelineEventCategory =
  | 'diagnosis'
  | 'admission'
  | 'crisis'
  | 'transfusion'
  | 'vaccination'
  | 'clinic_visit'
  | 'lab'
  | 'medication_change'
  | 'surgery'
  | 'complication'
  | 'emergency';

export interface TimelineEvent {
  id: string;
  date: string;
  year: number;
  month: string;
  title: string;
  category: TimelineEventCategory;
  hospital?: string;
  doctor?: string;
  description: string;
  severity?: 'Mild' | 'Moderate' | 'Severe' | 'Critical';
}

export interface CaregiverShare {
  id: string;
  sharedWithName: string;
  sharedWithEmailOrPhone: string;
  relationship: string;
  permissionLevel: 'view_only' | 'view_meds' | 'view_appts' | 'full' | 'temporary' | 'emergency';
  inviteCode: string;
  dateShared: string;
  expiresAt?: string;
  status: 'active' | 'pending' | 'expired';
}

export interface CaregiverProfile {
  id: string;
  name: string;
  relationship: string;
  email: string;
  phone: string;
  photoUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  emergencyContactStatus: 'pending' | 'active';
  role: string;
  createdAt: string;
}

export interface CaregiverPermissionSet {
  id: string;
  caregiverId: string;
  patientId: string;
  profile: boolean;
  medication: boolean;
  hydration: boolean;
  nutrition: boolean;
  painLogs: boolean;
  laboratoryResults: boolean;
  appointments: boolean;
  emergencyInformation: boolean;
  messages: boolean;
  documents: boolean;
  reports: boolean;
  aiSummaries: boolean;
  accessLevel: 'read_only' | 'read_and_update' | 'temporary' | 'emergency';
  expiresAt?: string;
  revoked: boolean;
  createdAt: string;
}

export interface CaregiverTask {
  id: string;
  patientId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  dueDate: string;
  assignedTo: string;
  completedAt?: string;
  createdAt: string;
}

export interface CaregiverNotificationItem {
  id: string;
  patientId: string;
  title: string;
  message: string;
  type: 'medication' | 'hydration' | 'meal' | 'appointment' | 'pain_crisis' | 'emergency' | 'lab' | 'task';
  read: boolean;
  createdAt: string;
}

export interface CaregiverMessage {
  id: string;
  patientId: string;
  senderName: string;
  senderRole: string;
  content: string;
  createdAt: string;
  read: boolean;
  attachmentUrl?: string;
}

export interface CaregiverReport {
  id: string;
  patientId: string;
  title: string;
  type: 'Daily Care Summary' | 'Weekly Care Report' | 'Medication Report' | 'Hydration Report' | 'Appointment Report' | 'Emergency Report' | 'Task Completion Report';
  format: 'PDF' | 'CSV';
  generatedAt: string;
}

export interface PatientCaregiverLink {
  id: string;
  patientId: string;
  caregiverId: string;
  status: 'pending' | 'accepted' | 'confirmed' | 'revoked';
  inviteMethod: 'qr' | 'email' | 'sms' | 'link';
  createdAt: string;
}

export interface FamilyGroup {
  id: string;
  name: string;
  members: string[];
  patientIds: string[];
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actorName: string;
  actorRole: string;
  ipOrDevice: string;
  details: string;
}

export interface ProfileCompletenessBreakdown {
  overallPercentage: number;
  medicalPercentage: number;
  emergencyPercentage: number;
  medicationPercentage: number;
  laboratoryPercentage: number;
  insurancePercentage: number;
  recommendations: string[];
}

export interface DoctorNote {
  id: string;
  date: string;
  doctorName: string;
  hospitalName: string;
  specialty: string;
  consultationSummary: string;
  diagnosisRecord?: string;
  prescriptionsAdded?: string[];
  recommendedInvestigations?: string[];
  treatmentPlan: string;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: string;
  organisation: string;
  status: 'active' | 'suspended' | 'pending';
  verified: boolean;
  mfaEnabled: boolean;
  lastSeen: string;
}

export interface AdminRoleDefinition {
  id: string;
  name: string;
  scope: string;
  permissions: string[];
  custom: boolean;
}

export interface AdminPermissionDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface OrganisationProfile {
  id: string;
  name: string;
  type: 'Hospital' | 'Clinic' | 'NGO' | 'University' | 'Research' | 'Partner';
  contactEmail: string;
  city: string;
  country: string;
  services: string[];
  verificationStatus: 'verified' | 'pending' | 'rejected';
  region: string;
}

export interface AdminContentVersion {
  id: string;
  title: string;
  type: 'Course' | 'Article' | 'Research' | 'Video' | 'Bulletin' | 'FAQ' | 'Podcast';
  author: string;
  summary: string;
  status: 'draft' | 'published' | 'archived';
  version: number;
  publishedAt?: string;
}

export interface AdminFeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rollout: 'all' | 'beta' | 'hospital' | 'country';
}

export interface AdminSystemSetting {
  id: string;
  key: string;
  description: string;
  value: string;
  updatedAt: string;
}

export interface AdminAuditEntry {
  id: string;
  actor: string;
  action: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: string;
}

export interface AdminSecurityEvent {
  id: string;
  title: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: string;
}

export interface AdminBackupJob {
  id: string;
  name: string;
  status: 'scheduled' | 'running' | 'completed' | 'failed';
  scheduledAt: string;
}

export interface AdminErrorLog {
  id: string;
  service: string;
  message: string;
  severity: 'warning' | 'critical';
  timestamp: string;
}

export interface AdminPerformanceMetric {
  id: string;
  name: string;
  value: string;
  unit: string;
}

export interface AdminConsentRecord {
  id: string;
  subject: string;
  type: string;
  status: 'active' | 'withdrawn';
  updatedAt: string;
}

export interface AdminConsoleOverview {
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  verifiedDoctors: number;
  hospitals: number;
  caregivers: number;
  communityActivity: number;
  healthAnalytics: number;
  researchActivity: number;
  notificationDelivery: number;
  platformHealth: number;
  storageUsage: number;
  apiUsage: number;
  recentErrors: number;
  securityAlerts: number;
  auditActivity: number;
}

export interface AdminConsoleData {
  overview: AdminConsoleOverview;
  users: AdminUserRecord[];
  roles: AdminRoleDefinition[];
  permissions: AdminPermissionDefinition[];
  organisations: OrganisationProfile[];
  content: AdminContentVersion[];
  featureFlags: AdminFeatureFlag[];
  settings: AdminSystemSetting[];
  auditLogs: AdminAuditEntry[];
  securityEvents: AdminSecurityEvent[];
  apiKeys: Array<{ id: string; name: string; status: string; createdAt: string }>;
  backupJobs: AdminBackupJob[];
  errors: AdminErrorLog[];
  performance: AdminPerformanceMetric[];
  consents: AdminConsentRecord[];
}

export interface DoctorProfile {
  id: string;
  fullName: string;
  email: string;
  specialty: string;
  hospitalAffiliation: string;
  licenceNumber: string;
  medicalCouncilNumber: string;
  yearsOfPractice: number;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  role: string;
  contactNumber: string;
  profilePhoto: string;
  consentMode: 'full' | 'restricted' | 'emergency_only';
  permissions: string[];
  createdAt: string;
}

export interface ClinicalAlert {
  id: string;
  patientId: string;
  title: string;
  details: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  acknowledged: boolean;
}

export interface DoctorCarePlan {
  id: string;
  patientId: string;
  title: string;
  category: 'Medication' | 'Hydration' | 'Nutrition' | 'Exercise' | 'Laboratory' | 'Vaccination' | 'Follow-up';
  summary: string;
  targetDate: string;
  status: 'Active' | 'Completed' | 'Paused';
  createdAt: string;
}

export interface DoctorPrescription {
  id: string;
  patientId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  instructions: string;
  prescribedAt: string;
  status: 'Active' | 'Completed' | 'Cancelled';
  printed: boolean;
}

export interface DoctorMessage {
  id: string;
  patientId: string;
  senderRole: string;
  recipient: string;
  content: string;
  createdAt: string;
  read: boolean;
  attachments: string[];
  messageType: 'Text' | 'Attachment' | 'PDF' | 'Image' | 'Voice';
}

export interface DoctorReport {
  id: string;
  patientId: string;
  title: string;
  type: 'Consultation' | 'Medication' | 'Pain' | 'Hydration' | 'Laboratory' | 'Annual';
  format: 'PDF' | 'DOCX' | 'CSV';
  generatedAt: string;
}

export interface DoctorPatientDirectoryEntry {
  id: string;
  patientId: string;
  hospitalNumber: string;
  fullName: string;
  phone: string;
  state: string;
  hospital: string;
  genotype: string;
  bloodGroup: string;
  doctorAssigned: string;
  consentLevel: 'full' | 'restricted' | 'emergency_only';
  lastUpdated: string;
  riskFlag: 'Low' | 'Moderate' | 'High';
  latestPainScore: number;
  labStatus: string;
  nextAppointment: string;
  adherence: number;
}

export interface PainEntry {
  id: string;
  timestamp: string;
  score: number; // 0 to 10
  severity?: 'None' | 'Mild' | 'Moderate' | 'Severe' | 'Extreme';
  painType?: 'Sharp' | 'Burning' | 'Throbbing' | 'Stabbing' | 'Cramping' | 'Aching' | 'Pressure' | 'Other';
  duration?: string;
  frequency?: 'First occurrence' | 'Recurring' | 'Intermittent';
  locations: string[]; // e.g. ['chest', 'lower_back', 'left_knee']
  characteristics?: string[];
  triggers: string[]; // e.g. ['Cold weather', 'Dehydration', 'Stress']
  symptoms: string[]; // e.g. ['Fever', 'Fatigue', 'Breathing difficulty']
  interventions: string[]; // e.g. ['Warm fluid', 'Oral pain meds', 'Heat compress']
  medicationName?: string;
  medicationDose?: string;
  medicationTime?: string;
  painBeforeMedication?: number;
  painAfterMedication?: number;
  medicationEffectiveness?: string;
  sideEffects?: string;
  needAdditionalMedication?: boolean;
  homeManagement?: string[];
  reliefScore?: number;
  timeUntilRelief?: string;
  hospitalName?: string;
  arrivalTime?: string;
  dischargeTime?: string;
  admitted?: boolean;
  ivFluids?: boolean;
  bloodTests?: boolean;
  transfusion?: boolean;
  diagnosis?: string;
  doctorNotes?: string;
  emergencyFlag?: boolean;
  notes?: string;
}

export interface VitalsLog {
  id: string;
  timestamp: string;
  temperatureC: number;
  bloodPressureSys?: number;
  bloodPressureDia?: number;
  pulseBpm?: number;
  oxygenSaturation: number;
  respiratoryRate?: number;
  urineColorScale?: number;
  weightKg?: number;
  sleepHours: number;
  moodScore: number;
  fatigueScore: number;
  stressLevel?: 'Low' | 'Moderate' | 'High';
  notes?: string;
}

export interface Medication {
  id: string;
  name: string;
  genericName?: string;
  brandName?: string;
  strength?: string;
  dosage: string;
  frequency: string;
  route?: string;
  purpose?: string;
  category: 'Hydroxyurea' | 'Folic Acid' | 'Analgesic' | 'Antibiotic' | 'Vaccine' | 'Supplement' | 'Other';
  timeOfDay: string[];
  timing?: string;
  takenToday: boolean;
  prescribedBy: string;
  pillsRemaining: number;
  refillReminderDate: string;
  expiryDate?: string;
  startDate?: string;
  endDate?: string;
  instructions?: string;
  foodRequirements?: string;
  storageInstructions?: string;
  prescriptionImage?: string;
  pharmacy?: string;
  notes?: string;
  reminderTimes?: string[];
  scheduleType?: string;
  hospital?: string;
  adherenceScore?: number;
  missedDoseCount?: number;
  sideEffects?: string[];
  isActive?: boolean;
}

export interface MedicationSideEffectEntry {
  id: string;
  medicationName: string;
  symptom: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  duration: string;
  notes?: string;
  createdAt: string;
}

export type LabCategory =
  | 'Complete Blood Count (CBC)'
  | 'Reticulocyte Count'
  | 'Peripheral Blood Film'
  | 'Haemoglobin Electrophoresis'
  | 'Liver Function Tests'
  | 'Kidney Function Tests'
  | 'Electrolytes'
  | 'Ferritin'
  | 'Iron Studies'
  | 'Vitamin B12'
  | 'Folate'
  | 'Vitamin D'
  | 'C-Reactive Protein'
  | 'ESR'
  | 'Blood Culture'
  | 'Urinalysis'
  | 'Urine Culture'
  | 'Chest X-ray Reports'
  | 'MRI Reports'
  | 'CT Scan Reports'
  | 'Ultrasound Reports'
  | 'ECG Reports'
  | 'Echocardiogram Reports'
  | 'Pulmonary Function Tests'
  | 'Other Laboratory Results';

export interface LabResult {
  id: string;
  date: string;
  haemoglobin: number; // g/dL (e.g., 7.5 - 9.0)
  reticulocytesPct: number; // %
  ferritinNgMl: number;
  platelets: number; // x10^9/L
  wbc: number; // x10^9/L (White blood cells)
  creatinineUmolL: number;
  totalBilirubinUmolL: number;
  directBilirubinUmolL: number;
  crpMgL: number;
  notes?: string;
  category?: LabCategory;
  hospital?: string;
  laboratory?: string;
  doctor?: string;
  collectionDate?: string;
  resultDate?: string;
  referenceRange?: string;
  units?: string;
  attachmentUrl?: string;
  status?: 'Draft' | 'Uploaded' | 'Reviewed' | 'Pending Review';
  aiSummary?: string;
}

export interface LaboratoryFileItem {
  id: string;
  labId: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  uploadedAt: string;
  category: string;
}

export interface LaboratoryRequest {
  id: string;
  title: string;
  category: LabCategory;
  requestedAt: string;
  dueDate?: string;
  status: 'Scheduled' | 'Completed' | 'Pending';
  notes?: string;
}

export interface LaboratoryTrendInsight {
  metric: 'Haemoglobin' | 'Ferritin' | 'Kidney Function' | 'Liver Function' | 'Reticulocytes' | 'Inflammation';
  direction: 'Improving' | 'Stable' | 'Changing';
  summary: string;
  explanation: string;
}

export interface LaboratoryComment {
  id: string;
  labId: string;
  author: string;
  role: string;
  comment: string;
  createdAt: string;
}

export interface HospitalRecord {
  id: string;
  date: string;
  hospitalName: string;
  reason: string; // e.g., "Vaso-occlusive crisis", "Routine haematology review"
  admissionDays: number;
  doctorName: string;
  dischargeSummary?: string;
  transfusionUnits?: number;
}

export interface Recipe {
  id: string;
  title: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Beverage';
  prepTimeMinutes: number;
  ingredients: string[];
  scdBenefits: string[]; // e.g. "High in Folate", "Iron Precursor", "Anti-inflammatory"
  instructions: string[];
  imageUrl?: string;
  caloriesKcal: number;
  proteinGrams: number;
  folateMcg: number;
}

export type HydrationBeverageType =
  | 'Water'
  | 'ORS (Oral Rehydration Solution)'
  | 'Coconut Water'
  | 'Fruit Juice'
  | 'Milk'
  | 'Tea'
  | 'Coffee'
  | 'Soft Drinks'
  | 'Sports Drinks'
  | 'Other'
  | 'Fresh Zobo Tea'
  | 'Kunu Aya (Tiger Nut Milk)'
  | 'Herbal Tea / Broth';

export interface HydrationLog {
  id: string;
  timestamp: string;
  loggedAt?: string;
  type: HydrationBeverageType;
  amountMl: number;
  hydrationValueMl?: number;
  source?: 'tap' | 'voice' | 'manual' | 'barcode';
  isOptimized?: boolean;
  notes?: string;
}

export interface NutritionProfile {
  id?: string;
  age: number;
  gender: 'Female' | 'Male' | 'Prefer not to say';
  heightCm: number;
  weightKg: number;
  bmi: number;
  activityLevel: 'Low' | 'Moderate' | 'High';
  foodAllergies: string[];
  foodIntolerances: string[];
  dietPreferences: string[];
  vegetarian: boolean;
  vegan: boolean;
  halal: boolean;
  lowSalt: boolean;
  diabeticDiet: boolean;
  pregnancyStatus: boolean;
  breastfeeding: boolean;
  budgetRange: 'Low' | 'Moderate' | 'Comfort';
  favouriteFoods: string[];
  foodsToAvoid: string[];
  cookingSkills: 'Basic' | 'Intermediate' | 'Advanced';
  kitchenEquipment: string[];
  mealsPerDay: number;
  updatedAt?: string;
}

export interface NutritionMealPlanItem {
  id: string;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Drinks' | 'Hydration Break' | 'Bedtime Snack';
  title: string;
  description: string;
  caloriesKcal: number;
  proteinGrams: number;
  folateMcg: number;
  ironMg: number;
  vitaminCmg: number;
  budgetNaira: number;
  tags: string[];
}

export interface NutritionMealPlan {
  id?: string;
  title: string;
  planType: 'Daily' | 'Weekly' | 'Monthly';
  items: NutritionMealPlanItem[];
  generatedAt?: string;
}

export interface NutritionMealLog {
  id: string;
  mealType: string;
  title: string;
  caloriesKcal: number;
  proteinGrams: number;
  folateMcg: number;
  ironMg: number;
  loggedAt?: string;
  notes?: string;
}

export interface NutritionFoodItem {
  id: string;
  name: string;
  region: string;
  category: string;
  servingSize: string;
  caloriesKcal: number;
  proteinGrams: number;
  carbohydratesGrams: number;
  healthyFatGrams: number;
  fibreGrams: number;
  folateMcg: number;
  ironMg: number;
  calciumMg: number;
  vitaminCmg: number;
  vitaminDmcg: number;
  potassiumMg: number;
  sodiumMg: number;
  hydrationValueMl: number;
  costEstimateNaira: number;
  availability: string;
  notes?: string;
}

export interface NutritionReminder {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Hydration' | 'Custom';
}

export interface HydrationGoal {
  id: string;
  targetMl: number;
  recommendedMl: number;
  reason: string;
  overrideBy?: string;
  overrideReason?: string;
  syncedAt?: string;
}

export interface HydrationReminder {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
  repeat: boolean;
  completed: boolean;
  category: 'morning' | 'midday' | 'afternoon' | 'evening' | 'night' | 'exercise' | 'weather' | 'medication' | 'pain';
}

export interface HydrationWeatherSnapshot {
  id?: string;
  city: string;
  temperatureC: number;
  humidityPct: number;
  uvIndex: number;
  heatIndexC: number;
  rainfallMm: number;
  isDrySeason: boolean;
  hasHarmattanAlert: boolean;
  advice: string;
  syncedAt?: string;
}

export interface PlannedMeal {
  id: string;
  recipeId?: string;
  title: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  caloriesKcal: number;
  folateMcg: number;
  proteinGrams: number;
  ingredients: string[];
  scdBenefits?: string[];
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface WeeklyMealPlan {
  [day: string]: {
    Breakfast?: PlannedMeal;
    Lunch?: PlannedMeal;
    Dinner?: PlannedMeal;
    Snack?: PlannedMeal;
  };
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'Fresh Produce & Leafy Greens' | 'Proteins & Fish' | 'Grains, Tubers & Swallows' | 'Beverages & Hydration' | 'Pantry & Spices';
  checked: boolean;
  recipeSource?: string;
}

export interface EducationalArticle {
  id: string;
  title: string;
  category: 'Basics' | 'Pain Management' | 'Nutrition' | 'Pregnancy' | 'Children' | 'School & Work' | 'Complications' | 'Vaccinations' | 'Hydroxyurea' | 'Emergency Care' | 'Mental Health' | 'Research' | 'General';
  readTimeMinutes: number;
  summary: string;
  content: string;
  keyTakeaways: string[];
  verifiedByDoctor: string;
  datePublished: string;
  type?: 'Article' | 'Video' | 'Audio' | 'Infographic' | 'PDF Guide' | 'Checklist';
  audience?: 'Patient' | 'Parent' | 'Teen' | 'Caregiver' | 'Teacher' | 'Healthcare Professional' | 'General Public';
  learningPath?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Parent & Caregiver' | 'Children' | 'Teenagers' | 'Adults' | 'Healthcare Professionals' | 'Teachers & Schools' | 'Community Leaders';
  language?: 'English';
  featured?: boolean;
  resourceUrl?: string;
  thumbnailUrl?: string;
  isEvidenceBased?: boolean;
}

export interface EducationCourse {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonsCount: number;
  durationHours: number;
  progressPercent: number;
  description: string;
  tags: string[];
  isFeatured?: boolean;
  audience: string;
}

export interface EducationQuiz {
  id: string;
  title: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
}

export interface EducationBookmark {
  id: string;
  userId: string;
  itemType: 'article' | 'video' | 'research' | 'news' | 'course';
  itemId: string;
  title: string;
  category: string;
  createdAt: string;
}

export interface EducationCertificate {
  id: string;
  userId: string;
  title: string;
  issuedAt: string;
  completedAt: string;
  level: string;
}

export interface EducationBadge {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
}

export interface EducationResearchUpdate {
  id: string;
  title: string;
  category: 'Scientific Breakthrough' | 'Emerging Therapy' | 'Clinical Trial' | 'Gene Therapy' | 'Bone Marrow Transplant' | 'New Medicine' | 'Research Summary';
  summary: string;
  evidenceLevel: 'Established treatment' | 'Experimental treatment' | 'Ongoing research';
  relevanceForNigeria: string;
  articleUrl?: string;
  date: string;
}

export interface EducationHealthNews {
  id: string;
  title: string;
  issuer: string;
  category: 'Policy Update' | 'Awareness Campaign' | 'Hospital Announcement' | 'Government Programme' | 'NGO Activity' | 'World Sickle Cell Day';
  summary: string;
  publishedAt: string;
  articleUrl?: string;
}

export interface ContentSubmission {
  id: string;
  submittedBy: string;
  title: string;
  type: 'Article' | 'Video' | 'Research Summary' | 'Educational Resource';
  summary: string;
  status: 'Pending Review' | 'Approved' | 'Published' | 'Archived';
  submittedAt: string;
}

export interface BreakthroughNews {
  id: string;
  title: string;
  source: string; // e.g., "WHO / Federal Ministry of Health Nigeria", "ASH Journal", "ClinicalTrials.gov"
  date: string;
  category: 'Gene Therapy' | 'CRISPR' | 'Stem Cell' | 'New Medicine' | 'Guidelines';
  summary: string;
  relevanceForNigeria: string;
  fullUrl?: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRole: string;
  authorGenotype?: Genotype;
  timestamp: string;
  title: string;
  content: string;
  category: 'Story' | 'Question' | 'Blood Donation' | 'Support Group' | 'Event' | 'General Discussion' | 'Success Story' | 'Announcement' | 'Volunteer Opportunity';
  likesCount: number;
  commentsCount: number;
  location?: string;
  visibility?: 'public' | 'private' | 'anonymous';
  isFeatured?: boolean;
  tags?: string[];
  groupName?: string;
  createdAt?: string;
  isVerified?: boolean;
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  category: 'Public' | 'Private' | 'Invite-only' | 'Hospital' | 'Regional' | 'University' | 'Caregiver' | 'Parent' | 'Youth';
  membersCount: number;
  isOpen: boolean;
  location?: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  type: 'World Sickle Cell Day' | 'Hospital Outreach' | 'Blood Donation Drive' | 'Webinar' | 'Support Group Meeting' | 'Fundraising' | 'Community Walk' | 'Conference';
  date: string;
  location: string;
  attendeesCount: number;
  description: string;
}

export interface VolunteerOpportunity {
  id: string;
  title: string;
  skills: string[];
  availability: string;
  location: string;
  hoursRequired: number;
  description: string;
}

export interface BloodDonationCampaign {
  id: string;
  title: string;
  location: string;
  bloodGroupNeeded: string;
  volunteersNeeded: number;
  description: string;
}

export interface NGODirectoryEntry {
  id: string;
  name: string;
  category: string;
  services: string[];
  coverageArea: string;
  contact: string;
}

export interface MentorMatch {
  id: string;
  name: string;
  role: string;
  expertise: string;
  availability: string;
}

export interface CommunityBadge {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
}

export interface NigerianHospital {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  emergencyDepartmentPhone: string;
  hasBloodBank: boolean;
  hasHaematologist: boolean;
  type: 'Federal Teaching Hospital' | 'Federal Medical Centre' | 'State Specialist' | 'Private Medical Centre';
}

export type NotificationType =
  | 'medication'
  | 'hydration'
  | 'weather'
  | 'emergency'
  | 'appointment'
  | 'lab'
  | 'system'
  | 'community'
  | 'education'
  | 'ai'
  | 'automation'
  | 'vaccine';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';
export type NotificationChannel = 'in_app' | 'push' | 'sms' | 'email';
export type NotificationSource = 'system' | 'automation' | 'ai';
export type NotificationDeliveryStatus = 'pending' | 'sent' | 'delivered' | 'failed';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: NotificationType;
  read: boolean;
  priority: NotificationPriority;
  actionTab?: string;
  actionLabel?: string;
  pinned?: boolean;
  channel?: NotificationChannel;
  source?: NotificationSource;
  deliveryStatus?: NotificationDeliveryStatus;
  scheduledFor?: string;
  metadata?: Record<string, string | number | boolean | undefined>;
}

export interface NotificationSettings {
  medicationReminders: boolean;
  hydrationAlerts: boolean;
  weatherCrisisWarnings: boolean;
  labRefillReminders: boolean;
  communityUpdates: boolean;
  educationUpdates: boolean;
  aiInsights: boolean;
  browserPushEnabled: boolean;
  soundEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  enableSmartReminders: boolean;
  allowUrgentBypass: boolean;
  channels: NotificationChannel[];
  digestMode: 'off' | 'daily' | 'weekly';
}

export interface PublicHealthAnnouncement {
  id: string;
  title: string;
  issuer: string; // e.g., 'Nigeria Centre for Disease Control (NCDC)'
  priority: 'low' | 'medium' | 'high' | 'urgent';
  message: string;
  hydrationAdvice?: string;
  issuedAt: string;
}

export type AppointmentType =
  | 'Routine Clinic Visit'
  | 'Emergency Visit'
  | 'Follow-up Visit'
  | 'Haematology Clinic'
  | 'Paediatric Clinic'
  | 'Family Medicine'
  | 'Laboratory'
  | 'Radiology'
  | 'Physiotherapy'
  | 'Nutrition Consultation'
  | 'Pharmacy Review'
  | 'Psychology'
  | 'Counselling'
  | 'Telemedicine'
  | 'Home Visit'
  | 'Other';

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled' | 'missed' | 'pending';
export type AppointmentPriority = 'low' | 'medium' | 'high' | 'urgent';
export type AppointmentReminderKind = '1_week_before' | '3_days_before' | '1_day_before' | '2_hours_before' | '30_minutes_before' | 'after_appointment' | 'follow_up' | 'medication_after_visit';
export type ReferralStatus = 'pending' | 'accepted' | 'scheduled' | 'completed' | 'declined';
export type CareTeamRole = 'Haematologist' | 'General Physician' | 'Paediatrician' | 'Nurse' | 'Dietitian' | 'Pharmacist' | 'Laboratory Scientist' | 'Psychologist' | 'Physiotherapist' | 'Social Worker';

export interface AppointmentAttachmentItem {
  id: string;
  name: string;
  url: string;
  type: string;
  uploadedAt: string;
}

export interface AppointmentItem {
  id: string;
  title: string;
  doctorName: string;
  hospitalName: string;
  appointmentDate: string; // YYYY-MM-DD or readable
  time: string;
  status: AppointmentStatus;
  notes?: string;
  category?: AppointmentType;
  appointmentType?: AppointmentType;
  department?: string;
  clinic?: string;
  expectedDurationMinutes?: number;
  location?: string;
  gpsCoordinates?: string;
  purpose?: string;
  referralSource?: string;
  priority?: AppointmentPriority;
  attachments?: AppointmentAttachmentItem[];
  confirmationStatus?: 'pending' | 'confirmed' | 'declined';
  recurrencePattern?: 'none' | 'weekly' | 'biweekly' | 'monthly';
  reminderPreferences?: AppointmentReminderKind[];
  preVisitChecklist?: string[];
  questionsForDoctor?: string[];
  medicationSummary?: string[];
  painSummary?: string;
  hydrationSummary?: string;
  nutritionSummary?: string;
  labSummary?: string;
  symptomsSnapshot?: string[];
  recentHospitalVisits?: string[];
  aiSummary?: string;
  postVisitSummary?: string;
  referralDoctor?: string;
  receivingHospital?: string;
  receivingSpecialist?: string;
  referralStatus?: ReferralStatus;
  followUpDate?: string;
  careTeam?: string[];
  isTelemedicine?: boolean;
  telemedicineWaitRoomReady?: boolean;
  telemedicineRecordingEnabled?: boolean;
}

export interface AppointmentReminder {
  id: string;
  appointmentId: string;
  reminderType: AppointmentReminderKind;
  scheduledFor: string;
  sent: boolean;
  createdAt: string;
}

export interface AppointmentNote {
  id: string;
  appointmentId: string;
  author: string;
  role: string;
  content: string;
  createdAt: string;
}

export interface AppointmentDocumentItem {
  id: string;
  appointmentId: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  storagePath: string;
  uploadedAt: string;
}

export interface ReferralItem {
  id: string;
  appointmentId: string;
  referralDoctor: string;
  receivingHospital: string;
  receivingSpecialist: string;
  referralLetterUrl?: string;
  referralStatus: ReferralStatus;
  appointmentDate: string;
  outcome?: string;
  notes?: string;
  createdAt: string;
}

export interface CareTeamMember {
  id: string;
  name: string;
  role: CareTeamRole;
  specialty: string;
  phone: string;
  email: string;
  organization: string;
  permissions: string[];
  isPrimary: boolean;
}

export interface FollowUpTask {
  id: string;
  appointmentId: string;
  title: string;
  dueDate: string;
  completed: boolean;
  assignedTo: string;
  notes?: string;
  createdAt: string;
}

export interface TelemedicineSession {
  id: string;
  appointmentId: string;
  sessionType: 'video' | 'voice' | 'secure_message';
  status: 'scheduled' | 'waiting_room' | 'active' | 'completed';
  waitingRoomReady: boolean;
  countdownMinutes: number;
  recordingEnabled: boolean;
  createdAt: string;
}

export interface AppointmentReport {
  id: string;
  appointmentId: string;
  title: string;
  reportType: 'Appointment History' | 'Attendance Report' | 'Referral Report' | 'Follow-up Report' | 'Care Team Report';
  format: 'PDF' | 'DOCX' | 'CSV';
  fileUrl?: string;
  generatedAt: string;
}

export interface PreventiveReminder {
  id: string;
  category: 'transfusion' | 'vaccination';
  title: string;
  dueDate: string;
  lastDoneDate?: string;
  notes: string;
  status: 'due' | 'upcoming' | 'completed';
}

export interface DailyChecklistItem {
  id: string;
  taskKey: string;
  taskTitle: string;
  category: 'hydration' | 'medication' | 'nutrition' | 'rest' | 'comfort';
  completed: boolean;
  timeSlot?: string;
}

export interface DailyCheckinScoreSummary {
  healthScore: number;
  hydrationScore: number;
  nutritionScore: number;
  sleepScore: number;
  medicationScore: number;
  painScore: number;
  mentalWellnessScore: number;
  overallWellnessScore: number;
}

export interface HealthGoal {
  id: string;
  title: string;
  description: string;
  category: 'hydration' | 'medication' | 'checkin' | 'activity' | 'nutrition' | 'appointments' | 'learning' | 'community';
  targetValue: number;
  currentValue: number;
  unit: string;
  completed: boolean;
  streak: number;
  createdAt: string;
}

export interface AnalyticsInsight {
  id: string;
  title: string;
  detail: string;
  severity: 'positive' | 'neutral' | 'attention';
  category: 'habit' | 'trend' | 'goal' | 'education' | 'care';
}

export interface AnalyticsSnapshot {
  id: string;
  userId: string;
  date: string;
  wellnessScore: number;
  weeklyScore: number;
  monthlyScore: number;
  yearlyScore: number;
  trendLabel: string;
  insights: AnalyticsInsight[];
  goals: HealthGoal[];
  reportType: 'daily' | 'weekly' | 'monthly' | 'annual';
  createdAt: string;
}

export interface AnalyticsReport {
  id: string;
  userId: string;
  title: string;
  type: 'Weekly Wellness Report' | 'Monthly Wellness Report' | 'Annual Wellness Report' | 'Doctor Summary' | 'Caregiver Summary' | 'Personal Progress Report';
  format: 'PDF' | 'DOCX' | 'CSV' | 'HTML';
  generatedAt: string;
  summary: string;
}

export interface HealthTimelineEntry {
  id: string;
  date: string;
  title: string;
  category: 'pain' | 'appointment' | 'lab' | 'medication' | 'vaccination' | 'emergency' | 'learning' | 'achievement';
  detail: string;
}

export interface AchievementHistoryItem {
  id: string;
  title: string;
  detail: string;
  earnedAt: string;
  category: 'medication' | 'hydration' | 'nutrition' | 'checkin' | 'education' | 'appointment' | 'community' | 'habit';
}

export interface AnalyticsWeightConfig {
  medication: number;
  hydration: number;
  nutrition: number;
  sleep: number;
  pain: number;
  mood: number;
  exercise: number;
  appointments: number;
  labs: number;
  education: number;
  goals: number;
}

export interface DailyCheckinEntry {
  id: string;
  date: string;
  overallHealth: string;
  painLevel: number;
  fatigue: string;
  energyLevel: string;
  mood: string;
  sleepHours: number;
  sleepInterruptions: number;
  stressLevel: string;
  hydrationRating: number;
  appetite: string;
  exerciseCompleted: boolean;
  medicationTaken: boolean;
  bodyTemperature: number;
  bloodPressure: string;
  heartRate: number;
  oxygenSaturation: number;
  weight?: number;
  symptoms: string[];
  painLocation: string[];
  painType: string;
  painDuration: string;
  painTrigger: string;
  hydrationFeeling: string;
  excessiveSweating: boolean;
  vomiting: boolean;
  diarrhea: boolean;
  fruitServings: number;
  vegetableServings: number;
  waterIntake: number;
  proteinIntake: string;
  meals: string[];
  mentalWellbeing: string;
  anxiousToday: boolean;
  depressedToday: boolean;
  lonelyToday: boolean;
  hopefulToday: boolean;
  painAffectedMood: boolean;
  journalNotes: string;
  moodSticker: string;
  tags: string[];
  attachments: string[];
  aiSummary: string;
  recommendations: string[];
  scores: DailyCheckinScoreSummary;
}

export interface DailyJournalEntry {
  id: string;
  date: string;
  content: string;
  moodSticker: string;
  tags: string[];
  favorite: boolean;
  attachments: string[];
}

export interface ActivityTimelineItem {
  id: string;
  type: 'water' | 'pain' | 'medication' | 'vitals' | 'appointment' | 'lab';
  title: string;
  description: string;
  timestamp: string;
  iconType?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  category: 'hydration' | 'medication' | 'logging' | 'resilience';
  unlocked: boolean;
  unlockedAt?: string;
  iconName: string;
}

export interface StreakData {
  currentStreakDays: number;
  longestStreakDays: number;
  lastLoggedDate: string;
  weeklyGoalTarget: number;
  weeklyGoalCompleted: number;
}

export type DashboardWidgetId =
  | 'greeting_emergency'
  | 'health_score'
  | 'hydration_ring'
  | 'pain_level'
  | 'medications'
  | 'vitals_sleep_mood'
  | 'weather_public_health'
  | 'appointments_reminders'
  | 'lab_trends'
  | 'daily_checklist'
  | 'ai_summary_tips'
  | 'progress_charts'
  | 'activity_timeline'
  | 'streaks_achievements';

export interface WidgetLayoutPreference {
  widgetOrder: DashboardWidgetId[];
  hiddenWidgets: DashboardWidgetId[];
}


