create extension if not exists "uuid-ossp";

create table if not exists appointments (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  title text not null,
  doctor_name text,
  hospital_name text,
  appointment_date text not null,
  time text,
  status text default 'upcoming',
  notes text,
  category text,
  appointment_type text,
  department text,
  clinic text,
  expected_duration_minutes int,
  location text,
  gps_coordinates text,
  purpose text,
  referral_source text,
  priority text default 'medium',
  attachments jsonb default '[]'::jsonb,
  confirmation_status text default 'pending',
  recurrence_pattern text default 'none',
  reminder_preferences jsonb default '[]'::jsonb,
  pre_visit_checklist jsonb default '[]'::jsonb,
  questions_for_doctor jsonb default '[]'::jsonb,
  medication_summary jsonb default '[]'::jsonb,
  pain_summary text,
  hydration_summary text,
  nutrition_summary text,
  lab_summary text,
  symptoms_snapshot jsonb default '[]'::jsonb,
  recent_hospital_visits jsonb default '[]'::jsonb,
  ai_summary text,
  post_visit_summary text,
  referral_doctor text,
  receiving_hospital text,
  receiving_specialist text,
  referral_status text default 'pending',
  follow_up_date text,
  care_team jsonb default '[]'::jsonb,
  is_telemedicine boolean default false,
  telemedicine_wait_room_ready boolean default false,
  telemedicine_recording_enabled boolean default false,
  created_at timestamptz default now()
);

create table if not exists appointment_notes (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  author text not null,
  role text not null,
  content text not null,
  created_at timestamptz default now()
);

create table if not exists appointment_reminders (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  reminder_type text not null,
  scheduled_for text not null,
  sent boolean default false,
  created_at timestamptz default now()
);

create table if not exists appointment_documents (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  file_name text not null,
  file_type text,
  file_url text not null,
  storage_path text not null,
  uploaded_at timestamptz default now()
);

create table if not exists referrals (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  referral_doctor text not null,
  receiving_hospital text not null,
  receiving_specialist text not null,
  referral_letter_url text,
  referral_status text default 'pending',
  appointment_date text,
  outcome text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists care_team (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  name text not null,
  role text not null,
  specialty text,
  phone text,
  email text,
  organization text,
  permissions jsonb default '[]'::jsonb,
  is_primary boolean default false,
  created_at timestamptz default now()
);

create table if not exists follow_up_tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  title text not null,
  due_date text,
  completed boolean default false,
  assigned_to text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists appointment_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  appointment_id uuid references appointments(id) on delete cascade,
  title text not null,
  report_type text not null,
  format text not null,
  file_url text,
  generated_at timestamptz default now()
);

create table if not exists appointment_audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  action text not null,
  actor_name text not null,
  actor_role text not null,
  details text,
  created_at timestamptz default now()
);

create index if not exists idx_appointments_user_id on appointments(user_id);
create index if not exists idx_appointment_notes_appointment_id on appointment_notes(appointment_id);
create index if not exists idx_appointment_reminders_appointment_id on appointment_reminders(appointment_id);
create index if not exists idx_appointment_documents_appointment_id on appointment_documents(appointment_id);
create index if not exists idx_referrals_user_id on referrals(user_id);
create index if not exists idx_care_team_user_id on care_team(user_id);
create index if not exists idx_follow_up_tasks_user_id on follow_up_tasks(user_id);
create index if not exists idx_appointment_reports_appointment_id on appointment_reports(appointment_id);

alter table appointments enable row level security;
alter table appointment_notes enable row level security;
alter table appointment_reminders enable row level security;
alter table appointment_documents enable row level security;
alter table referrals enable row level security;
alter table care_team enable row level security;
alter table follow_up_tasks enable row level security;
alter table appointment_reports enable row level security;
alter table appointment_audit_logs enable row level security;

create policy if not exists appointments_self_access on appointments
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists appointment_notes_self_access on appointment_notes
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists appointment_reminders_self_access on appointment_reminders
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists appointment_documents_self_access on appointment_documents
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists referrals_self_access on referrals
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists care_team_self_access on care_team
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists follow_up_tasks_self_access on follow_up_tasks
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists appointment_reports_self_access on appointment_reports
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists appointment_audit_logs_self_access on appointment_audit_logs
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

alter publication supabase_realtime add table appointments;
alter publication supabase_realtime add table appointment_notes;
alter publication supabase_realtime add table appointment_reminders;
alter publication supabase_realtime add table appointment_documents;
alter publication supabase_realtime add table referrals;
alter publication supabase_realtime add table care_team;
alter publication supabase_realtime add table follow_up_tasks;
alter publication supabase_realtime add table appointment_reports;
alter publication supabase_realtime add table appointment_audit_logs;
