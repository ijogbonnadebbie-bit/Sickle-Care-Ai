create extension if not exists "uuid-ossp";

create table if not exists laboratory_results (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  haemoglobin double precision,
  reticulocytes_pct double precision,
  ferritin_ng_ml double precision,
  platelets double precision,
  wbc double precision,
  creatinine_umol_l double precision,
  total_bilirubin_umol_l double precision,
  direct_bilirubin_umol_l double precision,
  crp_mg_l double precision,
  notes text,
  category text,
  hospital text,
  laboratory text,
  doctor text,
  collection_date text,
  result_date text,
  reference_range text,
  units text,
  attachment_url text,
  status text default 'Uploaded',
  ai_summary text,
  created_at timestamptz default now()
);

create table if not exists laboratory_categories (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists laboratory_files (
  id uuid primary key default uuid_generate_v4(),
  lab_id uuid references laboratory_results(id) on delete cascade,
  user_id text not null,
  file_name text not null,
  file_type text,
  file_url text not null,
  category text,
  uploaded_at timestamptz default now()
);

create table if not exists laboratory_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  title text not null,
  category text not null,
  requested_at text,
  due_date text,
  status text default 'Scheduled',
  notes text,
  created_at timestamptz default now()
);

create table if not exists laboratory_trends (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  metric text not null,
  direction text not null,
  summary text not null,
  explanation text not null,
  created_at timestamptz default now()
);

create table if not exists laboratory_comments (
  id uuid primary key default uuid_generate_v4(),
  lab_id uuid references laboratory_results(id) on delete cascade,
  author text not null,
  role text not null,
  comment text not null,
  created_at timestamptz default now()
);

create index if not exists idx_laboratory_results_user_id on laboratory_results(user_id);
create index if not exists idx_laboratory_files_lab_id on laboratory_files(lab_id);
create index if not exists idx_laboratory_requests_user_id on laboratory_requests(user_id);
create index if not exists idx_laboratory_trends_user_id on laboratory_trends(user_id);
create index if not exists idx_laboratory_comments_lab_id on laboratory_comments(lab_id);

alter table laboratory_results enable row level security;
alter table laboratory_categories enable row level security;
alter table laboratory_files enable row level security;
alter table laboratory_requests enable row level security;
alter table laboratory_trends enable row level security;
alter table laboratory_comments enable row level security;

create policy if not exists laboratory_results_self_access on laboratory_results
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists laboratory_categories_self_access on laboratory_categories
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists laboratory_files_self_access on laboratory_files
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists laboratory_requests_self_access on laboratory_requests
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists laboratory_trends_self_access on laboratory_trends
  for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

create policy if not exists laboratory_comments_self_access on laboratory_comments
  for all using (true) with check (true);

alter publication supabase_realtime add table laboratory_results;
alter publication supabase_realtime add table laboratory_requests;
alter publication supabase_realtime add table laboratory_comments;
