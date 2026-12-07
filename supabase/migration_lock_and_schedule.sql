-- =====================================================
-- MIGRATION: KHOÁ ĐĂNG KÝ & LỊCH THI ĐẤU HỘI THAO
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có)
-- =====================================================

-- 1. Bảng trạng thái khoá đăng ký theo từng hạng mục
create table if not exists public.activity_settings (
  activity_type text primary key check (activity_type in ('da_bong', 'cau_long', 'keo_co', 'creative_lab', 'ngoi_sao_bi_an')),
  is_locked boolean not null default false,
  lock_note text null,
  updated_by text null,
  updated_at timestamptz not null default now()
);

insert into public.activity_settings (activity_type, is_locked)
values
  ('da_bong', false),
  ('cau_long', false),
  ('keo_co', false),
  ('creative_lab', false),
  ('ngoi_sao_bi_an', false)
on conflict (activity_type) do nothing;

alter table public.activity_settings enable row level security;

create policy "Allow public read activity_settings"
  on public.activity_settings
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert activity_settings"
  on public.activity_settings
  for insert
  to anon, authenticated
  with check (true);

create policy "Allow public update activity_settings"
  on public.activity_settings
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- 2. Bảng lịch thi đấu & kết quả cho 3 môn Hội thao
create table if not exists public.match_schedules (
  id uuid primary key default gen_random_uuid(),
  activity_type text not null check (activity_type in ('da_bong', 'cau_long', 'keo_co')),
  sub_category text null,
  round_name text not null,
  match_time text null,
  team_a_name text not null,
  team_a_members text null,
  team_b_name text not null,
  team_b_members text null,
  score_a text null,
  score_b text null,
  winner text null,
  status text not null default 'sap_dien_ra' check (status in ('sap_dien_ra', 'dang_dau', 'da_ket_thuc')),
  note text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_match_schedules_activity_type
  on public.match_schedules (activity_type, created_at asc);

alter table public.match_schedules enable row level security;

create policy "Allow public read match_schedules"
  on public.match_schedules
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert match_schedules"
  on public.match_schedules
  for insert
  to anon, authenticated
  with check (true);

create policy "Allow public update match_schedules"
  on public.match_schedules
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow public delete match_schedules"
  on public.match_schedules
  for delete
  to anon, authenticated
  using (true);
