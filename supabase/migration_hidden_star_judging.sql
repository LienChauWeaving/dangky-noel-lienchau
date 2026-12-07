-- =====================================================
-- MIGRATION: CASTING & CHẤM ĐIỂM NGÔI SAO BÍ ẨN (BGK)
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có)
-- =====================================================

-- 1. Bảng lịch casting & phân công Ban Giám Khảo
create table if not exists public.hidden_star_castings (
  id uuid primary key default gen_random_uuid(),
  character_code text not null,
  stage_name text null,
  real_name text null,
  employee_id text null,
  department text null,
  talent_type text null,
  casting_time text null,
  assigned_judges text[] not null default '{}',
  hide_real_identity boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_hidden_star_castings_created_at
  on public.hidden_star_castings (created_at asc);

alter table public.hidden_star_castings enable row level security;

create policy "Allow public read hidden_star_castings"
  on public.hidden_star_castings
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert hidden_star_castings"
  on public.hidden_star_castings
  for insert
  to anon, authenticated
  with check (true);

create policy "Allow public update hidden_star_castings"
  on public.hidden_star_castings
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow public delete hidden_star_castings"
  on public.hidden_star_castings
  for delete
  to anon, authenticated
  using (true);

-- 2. Bảng phiếu chấm điểm của Ban Giám Khảo
create table if not exists public.hidden_star_scores (
  id uuid primary key default gen_random_uuid(),
  casting_id uuid not null references public.hidden_star_castings(id) on delete cascade,
  judge_username text not null,
  judge_name text not null,
  score_skill numeric(5,2) not null check (score_skill >= 0 and score_skill <= 35),
  note_skill text null,
  score_creativity numeric(5,2) not null check (score_creativity >= 0 and score_creativity <= 25),
  note_creativity text null,
  score_stage numeric(5,2) not null check (score_stage >= 0 and score_stage <= 25),
  note_stage text null,
  score_prep numeric(5,2) not null check (score_prep >= 0 and score_prep <= 15),
  note_prep text null,
  total_score numeric(5,2) not null check (total_score >= 0 and total_score <= 100),
  comment text null,
  scored_at timestamptz not null default now(),
  unique (casting_id, judge_username)
);

create index if not exists idx_hidden_star_scores_casting_id
  on public.hidden_star_scores (casting_id);

alter table public.hidden_star_scores enable row level security;

create policy "Allow public read hidden_star_scores"
  on public.hidden_star_scores
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert hidden_star_scores"
  on public.hidden_star_scores
  for insert
  to anon, authenticated
  with check (true);

create policy "Allow public update hidden_star_scores"
  on public.hidden_star_scores
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow public delete hidden_star_scores"
  on public.hidden_star_scores
  for delete
  to anon, authenticated
  using (true);
