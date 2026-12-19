-- =====================================================
-- MIGRATION: CHẤM ĐIỂM VŨ ĐIỆU GIÁNG SINH (DÙNG CHUNG HỆ THỐNG BGK)
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có)
-- =====================================================

alter table public.hidden_star_castings
  add column if not exists event_type text not null default 'ngoi_sao_bi_an';

alter table public.hidden_star_castings
  drop constraint if exists hidden_star_castings_event_type_check;

alter table public.hidden_star_castings
  add constraint hidden_star_castings_event_type_check
  check (event_type in ('ngoi_sao_bi_an', 'vu_dieu_giang_sinh'));

create index if not exists idx_hidden_star_castings_event_type
  on public.hidden_star_castings (event_type, created_at asc);
