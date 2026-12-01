-- =====================================================
-- LIÊN CHÂU NOEL EVENT - SUPABASE DATABASE SCHEMA
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- =====================================================

create extension if not exists "pgcrypto";

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  category_group text not null check (category_group in ('hoi_thao', 'creative_lab', 'ngoi_sao_bi_an')),
  activity_type text not null check (activity_type in ('da_bong', 'cau_long', 'keo_co', 'creative_lab', 'ngoi_sao_bi_an')),
  sub_category text null check (sub_category in ('don_nam', 'don_nu', 'doi_nam_nu') or sub_category is null),
  team_name text not null,
  captain_name text null,
  department text not null,
  members jsonb not null default '[]'::jsonb,
  products jsonb null,
  details jsonb null,
  created_at timestamptz not null default now()
);

-- Index phục vụ lọc nhanh theo hạng mục và ngày tạo
create index if not exists idx_registrations_activity_type
  on public.registrations (activity_type, created_at desc);

-- Bật Row Level Security (RLS)
alter table public.registrations enable row level security;

-- Cho phép mọi người xem danh sách đã đăng ký
create policy "Allow public read registrations"
  on public.registrations
  for select
  to anon, authenticated
  using (true);

-- Cho phép mọi người gửi đăng ký mới
create policy "Allow public insert registrations"
  on public.registrations
  for insert
  to anon, authenticated
  with check (true);

-- (Tuỳ chọn) Cho phép xoá đăng ký nếu cần chỉnh sửa/huỷ trên giao diện
create policy "Allow public delete registrations"
  on public.registrations
  for delete
  to anon, authenticated
  using (true);
