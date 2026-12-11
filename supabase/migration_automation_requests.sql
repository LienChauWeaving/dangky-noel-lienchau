-- =====================================================
-- LIÊN CHÂU - ĐĂNG KÝ TỰ ĐỘNG HÓA CÔNG VIỆC (SỐ HÓA)
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- =====================================================

create extension if not exists "pgcrypto";

create table if not exists public.automation_requests (
  id uuid primary key default gen_random_uuid(),
  job_name text not null,
  department text not null,
  requester_name text not null,
  employee_id text not null,
  source_files jsonb not null default '[]'::jsonb,
  output_files jsonb not null default '[]'::jsonb,
  current_description text not null,
  frequency text not null check (
    frequency in ('nhieu_lan_ngay', 'hang_ngay', 'hang_tuan', 'hang_thang', 'quy_dot')
  ),
  minutes_per_run numeric not null check (minutes_per_run > 0),
  priority text not null check (priority in ('cao', 'trung_binh', 'thap')),
  automation_status text not null default 'chua_tu_dong_hoa' check (
    automation_status in ('chua_tu_dong_hoa', 'dang_trien_khai', 'da_tu_dong_hoa')
  ),
  solution_notes text not null,
  review_status text not null default 'cho_xem_xet' check (
    review_status in ('cho_xem_xet', 'da_duyet', 'can_bo_sung', 'khong_thuc_hien')
  ),
  reviewer_name text null,
  review_comment text null,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_automation_requests_created_at
  on public.automation_requests (created_at desc);

create index if not exists idx_automation_requests_department
  on public.automation_requests (department);

create index if not exists idx_automation_requests_status
  on public.automation_requests (automation_status);

create or replace function public.set_automation_requests_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_automation_requests_updated_at on public.automation_requests;
create trigger trg_automation_requests_updated_at
  before update on public.automation_requests
  for each row
  execute function public.set_automation_requests_updated_at();

-- Bật Row Level Security (RLS)
alter table public.automation_requests enable row level security;

drop policy if exists "Allow public read automation_requests" on public.automation_requests;
create policy "Allow public read automation_requests"
  on public.automation_requests
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert automation_requests" on public.automation_requests;
create policy "Allow public insert automation_requests"
  on public.automation_requests
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update automation_requests" on public.automation_requests;
create policy "Allow public update automation_requests"
  on public.automation_requests
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public delete automation_requests" on public.automation_requests;
create policy "Allow public delete automation_requests"
  on public.automation_requests
  for delete
  to anon, authenticated
  using (true);
