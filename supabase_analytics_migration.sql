create extension if not exists "uuid-ossp";

create table if not exists wellness_scores (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  score integer not null,
  weekly_score integer,
  monthly_score integer,
  yearly_score integer,
  trend_label text,
  weight_config jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists health_metrics (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  metric_type text not null,
  metric_value numeric,
  metric_unit text,
  recorded_at timestamptz default now(),
  source text default 'app'
);

create table if not exists health_goals (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  title text not null,
  description text,
  category text not null,
  target_value numeric default 1,
  current_value numeric default 0,
  unit text default 'days',
  completed boolean default false,
  streak integer default 0,
  created_at timestamptz default now()
);

create table if not exists goal_progress (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid references health_goals(id) on delete cascade,
  user_id text not null,
  progress_value numeric default 0,
  recorded_at timestamptz default now()
);

create table if not exists analytics_snapshots (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date text not null,
  wellness_score integer not null,
  weekly_score integer,
  monthly_score integer,
  yearly_score integer,
  trend_label text,
  insights jsonb default '[]'::jsonb,
  goals jsonb default '[]'::jsonb,
  report_type text default 'daily',
  created_at timestamptz default now()
);

create table if not exists analytics_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  title text not null,
  type text not null,
  format text not null,
  generated_at timestamptz default now(),
  summary text
);

create table if not exists health_timelines (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date text not null,
  title text not null,
  category text not null,
  detail text,
  created_at timestamptz default now()
);

create table if not exists achievement_history (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  title text not null,
  detail text,
  earned_at timestamptz default now(),
  category text not null
);

create table if not exists population_statistics (
  id uuid primary key default uuid_generate_v4(),
  region text,
  active_users integer default 0,
  average_wellness_score numeric default 0,
  learning_completion numeric default 0,
  medication_adherence numeric default 0,
  community_participation numeric default 0,
  created_at timestamptz default now()
);

create table if not exists research_exports (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  consent_given boolean default false,
  ethics_approval text,
  dataset_version text,
  export_format text,
  generated_at timestamptz default now(),
  anonymized boolean default true
);

create table if not exists analytics_audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  action text not null,
  actor_name text not null,
  actor_role text not null,
  details text,
  created_at timestamptz default now()
);

create index if not exists idx_wellness_scores_user_id on wellness_scores(user_id);
create index if not exists idx_health_metrics_user_id on health_metrics(user_id);
create index if not exists idx_health_goals_user_id on health_goals(user_id);
create index if not exists idx_goal_progress_goal_id on goal_progress(goal_id);
create index if not exists idx_analytics_snapshots_user_id on analytics_snapshots(user_id);
create index if not exists idx_analytics_reports_user_id on analytics_reports(user_id);
create index if not exists idx_health_timelines_user_id on health_timelines(user_id);
create index if not exists idx_achievement_history_user_id on achievement_history(user_id);
create index if not exists idx_population_statistics_region on population_statistics(region);
create index if not exists idx_research_exports_user_id on research_exports(user_id);
create index if not exists idx_analytics_audit_logs_user_id on analytics_audit_logs(user_id);

alter table wellness_scores enable row level security;
alter table health_metrics enable row level security;
alter table health_goals enable row level security;
alter table goal_progress enable row level security;
alter table analytics_snapshots enable row level security;
alter table analytics_reports enable row level security;
alter table health_timelines enable row level security;
alter table achievement_history enable row level security;
alter table population_statistics enable row level security;
alter table research_exports enable row level security;
alter table analytics_audit_logs enable row level security;

create policy if not exists wellness_scores_self_access on wellness_scores
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists health_metrics_self_access on health_metrics
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists health_goals_self_access on health_goals
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists goal_progress_self_access on goal_progress
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists analytics_snapshots_self_access on analytics_snapshots
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists analytics_reports_self_access on analytics_reports
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists health_timelines_self_access on health_timelines
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists achievement_history_self_access on achievement_history
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists research_exports_self_access on research_exports
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists analytics_audit_logs_self_access on analytics_audit_logs
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create or replace view public.analytics_summary as
select
  user_id,
  max(wellness_score) as latest_wellness_score,
  avg(wellness_score) as average_wellness_score,
  max(created_at) as last_updated
from wellness_scores
group by user_id;

create or replace function public.set_analytics_timestamp()
returns trigger as $$
begin
  new.created_at = now();
  return new;
end;
$$ language plpgsql;

create trigger analytics_timestamp_trigger
before insert on analytics_snapshots
for each row execute function public.set_analytics_timestamp();

alter publication supabase_realtime add table wellness_scores;
alter publication supabase_realtime add table health_metrics;
alter publication supabase_realtime add table health_goals;
alter publication supabase_realtime add table goal_progress;
alter publication supabase_realtime add table analytics_snapshots;
alter publication supabase_realtime add table analytics_reports;
alter publication supabase_realtime add table health_timelines;
alter publication supabase_realtime add table achievement_history;
alter publication supabase_realtime add table analytics_audit_logs;

insert into storage.buckets (id, name, public) values ('analytics-reports', 'analytics-reports', false)
on conflict (id) do nothing;
