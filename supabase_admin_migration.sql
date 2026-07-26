create extension if not exists "uuid-ossp";

create table if not exists admin_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null unique,
  full_name text not null,
  email text not null,
  role text not null,
  organisation text default 'SickleCare AI',
  status text default 'active',
  verified boolean default false,
  mfa_enabled boolean default false,
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists admin_roles (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  scope text not null,
  permissions jsonb default '[]'::jsonb,
  custom boolean default false,
  created_at timestamptz default now()
);

create table if not exists permissions (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  category text not null,
  created_at timestamptz default now()
);

create table if not exists organisation_profiles (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text not null,
  contact_email text,
  city text,
  country text default 'Nigeria',
  services jsonb default '[]'::jsonb,
  verification_status text default 'pending',
  region text default 'West Africa',
  created_at timestamptz default now()
);

create table if not exists content_versions (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  type text not null,
  author text,
  summary text,
  status text default 'draft',
  version integer default 1,
  published_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists feature_flags (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  enabled boolean default false,
  rollout text default 'all',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists system_settings (
  id uuid primary key default uuid_generate_v4(),
  key text not null unique,
  description text,
  value text not null,
  updated_at timestamptz default now()
);

create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_name text not null,
  action text not null,
  details text,
  severity text default 'info',
  created_at timestamptz default now()
);

create table if not exists security_events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  details text,
  severity text default 'warning',
  created_at timestamptz default now()
);

create table if not exists backup_jobs (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  status text default 'scheduled',
  scheduled_at timestamptz default now()
);

create table if not exists error_logs (
  id uuid primary key default uuid_generate_v4(),
  service text not null,
  message text not null,
  severity text default 'warning',
  created_at timestamptz default now()
);

create table if not exists performance_metrics (
  id uuid primary key default uuid_generate_v4(),
  metric_name text not null,
  metric_value text not null,
  unit text,
  created_at timestamptz default now()
);

create table if not exists consent_records (
  id uuid primary key default uuid_generate_v4(),
  subject text not null,
  consent_type text not null,
  status text default 'active',
  updated_at timestamptz default now()
);

create index if not exists idx_admin_profiles_user_id on admin_profiles(user_id);
create index if not exists idx_admin_profiles_role on admin_profiles(role);
create index if not exists idx_organisation_profiles_region on organisation_profiles(region);
create index if not exists idx_content_versions_status on content_versions(status);
create index if not exists idx_feature_flags_enabled on feature_flags(enabled);
create index if not exists idx_audit_logs_created_at on audit_logs(created_at);
create index if not exists idx_security_events_created_at on security_events(created_at);
create index if not exists idx_error_logs_created_at on error_logs(created_at);

alter table admin_profiles enable row level security;
alter table admin_roles enable row level security;
alter table permissions enable row level security;
alter table organisation_profiles enable row level security;
alter table content_versions enable row level security;
alter table feature_flags enable row level security;
alter table system_settings enable row level security;
alter table audit_logs enable row level security;
alter table security_events enable row level security;
alter table backup_jobs enable row level security;
alter table error_logs enable row level security;
alter table performance_metrics enable row level security;
alter table consent_records enable row level security;

create policy if not exists admin_profiles_self_access on admin_profiles
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create or replace function public.set_admin_timestamp()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger feature_flags_timestamp_trigger
before insert or update on feature_flags
for each row execute function public.set_admin_timestamp();

create trigger system_settings_timestamp_trigger
before insert or update on system_settings
for each row execute function public.set_admin_timestamp();

create or replace view public.admin_console_summary as
select
  (select count(*) from admin_profiles) as total_admin_profiles,
  (select count(*) from organisation_profiles) as total_organisations,
  (select count(*) from content_versions where status = 'published') as published_content,
  (select count(*) from security_events) as security_events_count;

alter publication supabase_realtime add table admin_profiles;
alter publication supabase_realtime add table admin_roles;
alter publication supabase_realtime add table organisation_profiles;
alter publication supabase_realtime add table content_versions;
alter publication supabase_realtime add table feature_flags;
alter publication supabase_realtime add table system_settings;
alter publication supabase_realtime add table audit_logs;
alter publication supabase_realtime add table security_events;
alter publication supabase_realtime add table backup_jobs;
alter publication supabase_realtime add table error_logs;
alter publication supabase_realtime add table performance_metrics;
alter publication supabase_realtime add table consent_records;

insert into storage.buckets (id, name, public) values ('admin-exports', 'admin-exports', false)
on conflict (id) do nothing;
