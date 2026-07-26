-- SICKLECARE AI: SUPABASE DATABASE MIGRATION
-- Enables Realtime, Row Level Security (RLS), and schema tables for the Patient Dashboard.

-- 1. USER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'patient',
  genotype TEXT DEFAULT 'SS',
  blood_group TEXT DEFAULT 'O+',
  age INT DEFAULT 26,
  location TEXT DEFAULT 'Lagos, Nigeria',
  primary_hospital TEXT DEFAULT 'Lagos University Teaching Hospital (LUTH)',
  primary_doctor TEXT DEFAULT 'Prof. B. O. Olaniyi',
  hydroxyurea_dose_mg INT DEFAULT 1000,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. HYDRATION LOGS TABLE
CREATE TABLE IF NOT EXISTS public.water_intake_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  amount_ml INT NOT NULL,
  beverage_type TEXT DEFAULT 'Water',
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hydration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  amount_ml INT NOT NULL,
  beverage_type TEXT NOT NULL DEFAULT 'Water',
  hydration_value_ml INT NOT NULL DEFAULT 0,
  source TEXT DEFAULT 'manual',
  is_optimized BOOLEAN DEFAULT true,
  notes TEXT,
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hydration_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  target_ml INT NOT NULL DEFAULT 3500,
  recommended_ml INT NOT NULL DEFAULT 3500,
  reason TEXT,
  override_by TEXT,
  override_reason TEXT,
  synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE TABLE IF NOT EXISTS public.hydration_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  label TEXT NOT NULL,
  time TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  repeat BOOLEAN DEFAULT true,
  completed BOOLEAN DEFAULT false,
  category TEXT NOT NULL DEFAULT 'morning',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hydration_weather (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  city TEXT NOT NULL DEFAULT 'Lagos',
  temperature_c NUMERIC(4,2) DEFAULT 32,
  humidity_pct INT DEFAULT 70,
  uv_index INT DEFAULT 8,
  heat_index_c NUMERIC(4,2) DEFAULT 36,
  rainfall_mm NUMERIC(5,2) DEFAULT 0,
  is_dry_season BOOLEAN DEFAULT false,
  has_harmattan_alert BOOLEAN DEFAULT false,
  advice TEXT,
  synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_hydration_logs_user_id ON public.hydration_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_hydration_logs_logged_at ON public.hydration_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_hydration_goals_user_id ON public.hydration_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_hydration_reminders_user_id ON public.hydration_reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_hydration_weather_user_id ON public.hydration_weather(user_id);

ALTER TABLE public.hydration_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_weather ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS hydration_logs_select ON public.hydration_logs
  FOR SELECT USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_logs_insert ON public.hydration_logs
  FOR INSERT WITH CHECK (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_logs_update ON public.hydration_logs
  FOR UPDATE USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_goals_select ON public.hydration_goals
  FOR SELECT USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_goals_insert ON public.hydration_goals
  FOR INSERT WITH CHECK (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_goals_update ON public.hydration_goals
  FOR UPDATE USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_reminders_select ON public.hydration_reminders
  FOR SELECT USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_reminders_insert ON public.hydration_reminders
  FOR INSERT WITH CHECK (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_reminders_update ON public.hydration_reminders
  FOR UPDATE USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_weather_select ON public.hydration_weather
  FOR SELECT USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_weather_insert ON public.hydration_weather
  FOR INSERT WITH CHECK (user_id = 'warrior-001' OR auth.uid()::text = user_id);
CREATE POLICY IF NOT EXISTS hydration_weather_update ON public.hydration_weather
  FOR UPDATE USING (user_id = 'warrior-001' OR auth.uid()::text = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.hydration_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.hydration_goals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.hydration_reminders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.hydration_weather;

-- 3. PAIN LOGS TABLE
CREATE TABLE IF NOT EXISTS public.pain_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  score INT NOT NULL,
  locations TEXT[],
  triggers TEXT[],
  symptoms TEXT[],
  interventions TEXT[],
  notes TEXT,
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. MEDICATION LOGS TABLE
CREATE TABLE IF NOT EXISTS public.medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  med_id TEXT NOT NULL,
  med_name TEXT NOT NULL,
  dosage TEXT,
  taken_today BOOLEAN DEFAULT false,
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. DAILY VITALS, SLEEP, MOOD & EXERCISE LOGS TABLE
CREATE TABLE IF NOT EXISTS public.vitals_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  temperature_c NUMERIC(4,2),
  sp_o2 INT,
  sleep_hours NUMERIC(3,1) DEFAULT 7.5,
  mood_score INT DEFAULT 4,
  energy_level INT DEFAULT 8,
  exercise_minutes INT DEFAULT 20,
  exercise_type TEXT DEFAULT 'Gentle Walking & Stretching',
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. LAB RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.lab_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  date DATE DEFAULT CURRENT_DATE,
  haemoglobin NUMERIC(4,2) NOT NULL,
  reticulocytes_pct NUMERIC(4,2),
  wbc NUMERIC(4,2),
  platelets INT,
  ferritin_ng_ml INT,
  creatinine_umol_l INT,
  bilirubin_umol_l INT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. APPOINTMENTS & REMINDERS TABLE
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  doctor_name TEXT,
  hospital_name TEXT,
  appointment_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'scheduled',
  notes TEXT
);

-- 8. TRANSFUSION & VACCINATION REMINDERS TABLE
CREATE TABLE IF NOT EXISTS public.preventive_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  category TEXT NOT NULL, -- 'transfusion' or 'vaccination'
  title TEXT NOT NULL,
  due_date DATE,
  last_done_date DATE,
  notes TEXT,
  status TEXT DEFAULT 'pending'
);

-- 9. DAILY CHECKLIST TABLE
CREATE TABLE IF NOT EXISTS public.daily_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'warrior-001',
  task_key TEXT NOT NULL,
  task_title TEXT NOT NULL,
  completed BOOLEAN DEFAULT false,
  date DATE DEFAULT CURRENT_DATE
);

-- 10. PUBLIC HEALTH ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.public_health_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  issuer TEXT NOT NULL, -- e.g. 'NCDC', 'Federal Ministry of Health'
  priority TEXT DEFAULT 'high',
  message TEXT NOT NULL,
  hydration_advice TEXT,
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. WIDGET PREFERENCES TABLE
CREATE TABLE IF NOT EXISTS public.widget_preferences (
  user_id TEXT PRIMARY KEY DEFAULT 'warrior-001',
  widget_order TEXT[] NOT NULL,
  hidden_widgets TEXT[] DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. SEED INITIAL NIGERIAN PUBLIC HEALTH ANNOUNCEMENTS
INSERT INTO public.public_health_announcements (title, issuer, priority, message, hydration_advice)
VALUES
('Lagos & South-West Rainy Season Advisory 🌧️', 'Nigeria Centre for Disease Control (NCDC)', 'high', 'Increased humidity and cold rainfall trigger vaso-occlusive crises and malaria vector breeding.', 'Drink warm fluids, wear thick socks, and use mosquito netting.'),
('Cholera & Flood Water Prevention Alert ⚠️', 'Federal Ministry of Health Nigeria', 'urgent', 'Avoid drinking untreated municipal water during flood alerts.', 'Drink clean bottled or boiled water with Oral Rehydration Salts (ORS) as needed.');

-- 13. COMPREHENSIVE EHR PATIENT PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.patient_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL DEFAULT 'warrior-001',
  full_name TEXT NOT NULL,
  preferred_name TEXT,
  gender TEXT,
  date_of_birth DATE,
  age INT,
  marital_status TEXT,
  occupation TEXT,
  nationality TEXT DEFAULT 'Nigerian',
  state_of_origin TEXT,
  state_of_residence TEXT,
  local_government_area TEXT,
  city TEXT,
  home_address TEXT,
  phone_numbers TEXT,
  email_address TEXT,
  preferred_language TEXT,
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  next_of_kin_name TEXT,
  next_of_kin_relation TEXT,
  next_of_kin_phone TEXT,
  caregiver_name TEXT,
  caregiver_phone TEXT,
  parent_guardian_name TEXT,
  parent_guardian_phone TEXT,
  hospital_registration_number TEXT,
  nhia_insurance_number TEXT,
  private_insurance_name TEXT,
  private_insurance_policy_number TEXT,
  private_insurance_hmo TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 14. COMPREHENSIVE CLINICAL MEDICAL PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.medical_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL DEFAULT 'warrior-001',
  genotype TEXT NOT NULL DEFAULT 'SS',
  blood_group TEXT NOT NULL DEFAULT 'O+',
  rhesus_factor TEXT DEFAULT '+',
  baseline_hb_gdl NUMERIC(4,2),
  usual_oxygen_saturation_pct INT,
  usual_blood_pressure TEXT,
  usual_weight_kg NUMERIC(5,2),
  usual_height_cm NUMERIC(5,2),
  bmi NUMERIC(4,2),
  primary_diagnosis TEXT,
  age_at_diagnosis INT,
  haematologist_name TEXT,
  primary_hospital TEXT,
  secondary_hospital TEXT,
  primary_care_physician TEXT,
  other_specialists TEXT[],
  medical_conditions TEXT[],
  food_allergies TEXT[],
  drug_allergies TEXT[],
  latex_allergy BOOLEAN DEFAULT false,
  vaccinations JSONB DEFAULT '[]'::jsonb,
  current_medications TEXT[],
  previous_medications TEXT[],
  medication_intolerances TEXT[],
  blood_transfusion_history JSONB DEFAULT '{}'::jsonb,
  exchange_transfusion_history JSONB DEFAULT '{}'::jsonb,
  stem_cell_transplant_history JSONB DEFAULT '{}'::jsonb,
  gene_therapy_history JSONB DEFAULT '{}'::jsonb,
  clinical_trial_participation TEXT,
  previous_admissions_count INT DEFAULT 0,
  icu_admissions_count INT DEFAULT 0,
  surgical_history TEXT[],
  family_medical_history TEXT,
  lifestyle JSONB DEFAULT '{}'::jsonb,
  pregnancy_history JSONB DEFAULT '{}'::jsonb,
  menstrual_history JSONB DEFAULT '{}'::jsonb,
  mental_health_history TEXT,
  pain_profile JSONB DEFAULT '{}'::jsonb,
  known_complications JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. DIGITAL MEDICAL DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.medical_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_kb INT,
  file_type TEXT,
  date_uploaded DATE DEFAULT CURRENT_DATE,
  uploaded_by TEXT,
  version INT DEFAULT 1,
  is_verified BOOLEAN DEFAULT true,
  hospital_name TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 16. PATIENT TIMELINE TABLE
CREATE TABLE IF NOT EXISTS public.patient_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  date DATE NOT NULL,
  year INT NOT NULL,
  month TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  hospital TEXT,
  doctor TEXT,
  description TEXT NOT NULL,
  severity TEXT DEFAULT 'Mild',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 17. CAREGIVER ACCESS & PERMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.caregiver_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  shared_with_name TEXT NOT NULL,
  shared_with_email_or_phone TEXT NOT NULL,
  relationship TEXT,
  permission_level TEXT NOT NULL, -- 'view_only', 'view_meds', 'view_appts', 'full', 'temporary', 'emergency'
  invite_code TEXT UNIQUE NOT NULL,
  date_shared DATE DEFAULT CURRENT_DATE,
  expires_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active'
);

-- 18. ACCESS AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.access_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  action TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  ip_or_device TEXT,
  details TEXT
);

-- 19. DOCTOR CONSULTATION NOTES TABLE
CREATE TABLE IF NOT EXISTS public.doctor_consultation_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  date DATE DEFAULT CURRENT_DATE,
  doctor_name TEXT NOT NULL,
  hospital_name TEXT NOT NULL,
  specialty TEXT,
  consultation_summary TEXT NOT NULL,
  diagnosis_record TEXT,
  prescriptions_added TEXT[],
  recommended_investigations TEXT[],
  treatment_plan TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES FOR EHR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_medical_docs_user ON public.medical_documents(user_id, category);
CREATE INDEX IF NOT EXISTS idx_timeline_user_date ON public.patient_timeline(user_id, year, category);
CREATE INDEX IF NOT EXISTS idx_caregiver_shares_code ON public.caregiver_shares(invite_code, status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.access_audit_logs(user_id, timestamp DESC);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caregiver_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_consultation_notes ENABLE ROW LEVEL SECURITY;

-- 20. MEDICATION MANAGEMENT TABLES
CREATE TABLE IF NOT EXISTS public.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  name TEXT NOT NULL,
  generic_name TEXT,
  brand_name TEXT,
  strength TEXT,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  route TEXT DEFAULT 'Oral',
  purpose TEXT,
  category TEXT DEFAULT 'Other',
  time_of_day TEXT[] DEFAULT '{}',
  taken_today BOOLEAN DEFAULT false,
  prescribing_doctor TEXT,
  pills_remaining INT DEFAULT 30,
  refill_date DATE,
  expiry_date DATE,
  start_date DATE,
  end_date DATE,
  instructions TEXT,
  food_requirements TEXT,
  storage_instructions TEXT,
  prescription_image TEXT,
  pharmacy TEXT,
  notes TEXT,
  reminder_times TEXT[] DEFAULT '{}',
  schedule_type TEXT DEFAULT 'Once Daily',
  hospital TEXT,
  adherence_score INT DEFAULT 100,
  missed_dose_count INT DEFAULT 0,
  side_effects TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id UUID REFERENCES public.medications(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  reminder_time TEXT NOT NULL,
  schedule_type TEXT DEFAULT 'Once Daily',
  timezone TEXT DEFAULT 'Africa/Lagos',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  medication_name TEXT NOT NULL,
  status TEXT NOT NULL,
  actual_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id UUID REFERENCES public.medications(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  tablets_remaining INT DEFAULT 30,
  bottle_size INT,
  refill_date DATE,
  expiry_date DATE,
  low_stock_alert BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_refills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id UUID REFERENCES public.medications(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  refill_date DATE NOT NULL,
  quantity INT,
  pharmacy TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_side_effects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  medication_name TEXT NOT NULL,
  symptom TEXT NOT NULL,
  severity TEXT DEFAULT 'Moderate',
  duration TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vaccinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  vaccine_name TEXT NOT NULL,
  status TEXT DEFAULT 'Due',
  last_administered_date DATE,
  next_due_date DATE,
  certificate_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  medication_name TEXT NOT NULL,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  content_type TEXT,
  version INT DEFAULT 1,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pharmacies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  operating_hours TEXT,
  is_favourite BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.medication_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  report_type TEXT NOT NULL,
  period TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE VIEW public.medication_adherence_summary AS
SELECT
  m.user_id,
  m.id AS medication_id,
  m.name,
  m.frequency,
  m.adherence_score,
  m.missed_dose_count,
  COALESCE(mi.tablets_remaining, 0) AS tablets_remaining,
  m.refill_date
FROM public.medications m
LEFT JOIN public.medication_inventory mi ON mi.medication_id = m.id;

CREATE INDEX IF NOT EXISTS idx_medications_user ON public.medications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_medication_logs_user ON public.medication_logs(user_id, logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_medication_side_effects_user ON public.medication_side_effects(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vaccinations_user ON public.vaccinations(user_id, next_due_date);
CREATE INDEX IF NOT EXISTS idx_medication_reports_user ON public.medication_reports(user_id, generated_at DESC);

ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_refills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_side_effects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS medications_self_access ON public.medications
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_schedules_self_access ON public.medication_schedules
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_logs_self_access ON public.medication_logs
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_inventory_self_access ON public.medication_inventory
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_refills_self_access ON public.medication_refills
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_side_effects_self_access ON public.medication_side_effects
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS vaccinations_self_access ON public.vaccinations
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS prescriptions_self_access ON public.prescriptions
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS pharmacies_self_access ON public.pharmacies
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS medication_reports_self_access ON public.medication_reports
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

ALTER PUBLICATION supabase_realtime ADD TABLE public.medications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.medication_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.medication_side_effects;
ALTER PUBLICATION supabase_realtime ADD TABLE public.medication_reports;

-- 20. PAIN CRISIS MANAGEMENT TABLES
CREATE TABLE IF NOT EXISTS public.pain_crises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'tracked',
  pain_score INT NOT NULL,
  severity TEXT DEFAULT 'Moderate',
  pain_type TEXT DEFAULT 'Other',
  duration TEXT,
  frequency TEXT,
  body_locations TEXT[] DEFAULT '{}',
  pain_characteristics TEXT[] DEFAULT '{}',
  triggers TEXT[] DEFAULT '{}',
  symptoms TEXT[] DEFAULT '{}',
  home_management TEXT[] DEFAULT '{}',
  medication_name TEXT,
  medication_dose TEXT,
  medication_time TIMESTAMP WITH TIME ZONE,
  pain_before_medication INT,
  pain_after_medication INT,
  medication_effectiveness TEXT,
  side_effects TEXT,
  need_additional_medication BOOLEAN DEFAULT false,
  relief_score INT,
  time_until_relief TEXT,
  hospital_name TEXT,
  arrival_time TIMESTAMP WITH TIME ZONE,
  discharge_time TIMESTAMP WITH TIME ZONE,
  admitted BOOLEAN DEFAULT false,
  iv_fluids BOOLEAN DEFAULT false,
  blood_tests BOOLEAN DEFAULT false,
  transfusion BOOLEAN DEFAULT false,
  diagnosis TEXT,
  doctor_notes TEXT,
  emergency_flag BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  intensity INT DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_symptoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  severity TEXT DEFAULT 'Moderate',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  medication_name TEXT NOT NULL,
  dose TEXT,
  pain_before_medication INT,
  pain_after_medication INT,
  effectiveness TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_recovery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  recovery_days INT DEFAULT 0,
  energy_recovery INT,
  sleep_recovery INT,
  mood_recovery INT,
  hydration_recovery INT,
  pain_resolution BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  report_type TEXT NOT NULL,
  period TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  content_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pain_bodymap (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crisis_id UUID REFERENCES public.pain_crises(id) ON DELETE CASCADE,
  body_part TEXT NOT NULL,
  intensity INT DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE VIEW public.pain_crisis_summary AS
SELECT
  pc.id,
  pc.user_id,
  pc.started_at,
  pc.pain_score,
  pc.severity,
  pc.pain_type,
  pc.emergency_flag,
  array_length(pc.body_locations, 1) AS location_count,
  array_length(pc.triggers, 1) AS trigger_count,
  pc.medication_name,
  pc.medication_effectiveness,
  pc.hospital_name,
  pc.diagnosis
FROM public.pain_crises pc;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pain_crises_updated_at
BEFORE UPDATE ON public.pain_crises
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_pain_crises_user_created ON public.pain_crises(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_pain_crises_emergency ON public.pain_crises(emergency_flag, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_pain_locations_crisis ON public.pain_locations(crisis_id, name);
CREATE INDEX IF NOT EXISTS idx_pain_triggers_crisis ON public.pain_triggers(crisis_id, name);
CREATE INDEX IF NOT EXISTS idx_pain_symptoms_crisis ON public.pain_symptoms(crisis_id, name);
CREATE INDEX IF NOT EXISTS idx_pain_medications_crisis ON public.pain_medications(crisis_id, medication_name);
CREATE INDEX IF NOT EXISTS idx_pain_reports_user ON public.pain_reports(user_id, generated_at DESC);

ALTER TABLE public.pain_crises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_recovery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_bodymap ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS pain_crises_self_access ON public.pain_crises
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS pain_locations_self_access ON public.pain_locations
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_triggers_self_access ON public.pain_triggers
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_symptoms_self_access ON public.pain_symptoms
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_medications_self_access ON public.pain_medications
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_recovery_self_access ON public.pain_recovery
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_reports_self_access ON public.pain_reports
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

CREATE POLICY IF NOT EXISTS pain_images_self_access ON public.pain_images
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

CREATE POLICY IF NOT EXISTS pain_bodymap_self_access ON public.pain_bodymap
  FOR ALL USING (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001')) WITH CHECK (crisis_id IN (SELECT id FROM public.pain_crises WHERE user_id = 'warrior-001'));

ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_crises;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_locations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_triggers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_symptoms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_medications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_recovery;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pain_reports;

-- Allow read/write access for authenticated users or public demo fallback
CREATE POLICY "Allow public select on patient_profiles" ON public.patient_profiles FOR SELECT USING (true);
CREATE POLICY "Allow public update on patient_profiles" ON public.patient_profiles FOR ALL USING (true);

CREATE POLICY "Allow public select on medical_profiles" ON public.medical_profiles FOR SELECT USING (true);
CREATE POLICY "Allow public update on medical_profiles" ON public.medical_profiles FOR ALL USING (true);

CREATE POLICY "Allow public all on medical_documents" ON public.medical_documents FOR ALL USING (true);
CREATE POLICY "Allow public all on patient_timeline" ON public.patient_timeline FOR ALL USING (true);
CREATE POLICY "Allow public all on caregiver_shares" ON public.caregiver_shares FOR ALL USING (true);
CREATE POLICY "Allow public all on access_audit_logs" ON public.access_audit_logs FOR ALL USING (true);
CREATE POLICY "Allow public all on doctor_consultation_notes" ON public.doctor_consultation_notes FOR ALL USING (true);

-- ENABLE REALTIME PUBLICATION ON NEW TABLES
ALTER PUBLICATION supabase_realtime ADD TABLE public.patient_profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.medical_profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.medical_documents;
ALTER PUBLICATION supabase_realtime ADD TABLE public.patient_timeline;
ALTER PUBLICATION supabase_realtime ADD TABLE public.caregiver_shares;
ALTER PUBLICATION supabase_realtime ADD TABLE public.access_audit_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.doctor_consultation_notes;

-- 21. EDUCATION ACADEMY TABLES
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  subtitle TEXT,
  category TEXT NOT NULL,
  level TEXT NOT NULL,
  lessons_count INT DEFAULT 0,
  duration_hours NUMERIC(4,1) DEFAULT 0,
  progress_percent INT DEFAULT 0,
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  audience TEXT DEFAULT 'Patients',
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  order_index INT DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES public.course_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  lesson_type TEXT DEFAULT 'Article',
  duration_minutes INT DEFAULT 10,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  read_time_minutes INT DEFAULT 5,
  verified_by_doctor TEXT,
  type TEXT DEFAULT 'Article',
  audience TEXT DEFAULT 'Patients',
  learning_path TEXT,
  language TEXT DEFAULT 'English',
  featured BOOLEAN DEFAULT false,
  resource_url TEXT,
  thumbnail_url TEXT,
  is_evidence_based BOOLEAN DEFAULT true,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT,
  video_url TEXT,
  duration_minutes INT DEFAULT 10,
  language TEXT DEFAULT 'English',
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.research_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT,
  evidence_level TEXT NOT NULL,
  relevance_for_nigeria TEXT,
  article_url TEXT,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.health_news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT,
  article_url TEXT,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  options TEXT[] DEFAULT '{}',
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  difficulty TEXT DEFAULT 'Beginner',
  duration_minutes INT DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  score INT DEFAULT 0,
  total_questions INT DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  item_type TEXT NOT NULL,
  item_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  level TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  description TEXT,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  title TEXT NOT NULL,
  file_type TEXT,
  storage_path TEXT,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.content_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submitted_by TEXT NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  summary TEXT,
  status TEXT DEFAULT 'Pending Review',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.editorial_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES public.content_submissions(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  decision TEXT NOT NULL,
  review_notes TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.education_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'warrior-001',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_user ON public.courses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_user ON public.articles(user_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_research_updates_published ON public.research_updates(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_health_news_published ON public.health_news(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_quizzes_user ON public.quizzes(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON public.bookmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON public.certificates(user_id, issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_submissions_status ON public.content_submissions(status, submitted_at DESC);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.editorial_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS courses_self_access ON public.courses
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS course_modules_self_access ON public.course_modules
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS lessons_self_access ON public.lessons
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS articles_self_access ON public.articles
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS videos_self_access ON public.videos
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS research_updates_self_access ON public.research_updates
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS health_news_self_access ON public.health_news
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS quizzes_self_access ON public.quizzes
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS quiz_results_self_access ON public.quiz_results
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS bookmarks_self_access ON public.bookmarks
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS certificates_self_access ON public.certificates
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS badges_self_access ON public.badges
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS downloads_self_access ON public.downloads
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');
CREATE POLICY IF NOT EXISTS content_submissions_self_access ON public.content_submissions
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS editorial_reviews_self_access ON public.editorial_reviews
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS education_audit_logs_self_access ON public.education_audit_logs
  FOR ALL USING (user_id = 'warrior-001') WITH CHECK (user_id = 'warrior-001');

ALTER PUBLICATION supabase_realtime ADD TABLE public.courses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.course_modules;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lessons;
ALTER PUBLICATION supabase_realtime ADD TABLE public.articles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.videos;
ALTER PUBLICATION supabase_realtime ADD TABLE public.research_updates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.health_news;
ALTER PUBLICATION supabase_realtime ADD TABLE public.quizzes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.quiz_results;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.certificates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.badges;
ALTER PUBLICATION supabase_realtime ADD TABLE public.downloads;
ALTER PUBLICATION supabase_realtime ADD TABLE public.content_submissions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.editorial_reviews;
ALTER PUBLICATION supabase_realtime ADD TABLE public.education_audit_logs;

INSERT INTO storage.buckets (id, name, public)
VALUES ('education-assets', 'education-assets', true)
ON CONFLICT (id) DO NOTHING;

