-- =====================================================
-- MIGRATION: THÊM HẠNG MỤC C - NGÔI SAO BÍ ẨN
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có)
-- =====================================================

alter table public.registrations
  add column if not exists details jsonb null;

alter table public.registrations
  drop constraint if exists registrations_category_group_check;

alter table public.registrations
  add constraint registrations_category_group_check
  check (category_group in ('hoi_thao', 'creative_lab', 'ngoi_sao_bi_an'));

alter table public.registrations
  drop constraint if exists registrations_activity_type_check;

alter table public.registrationsA
  add constraint registrations_activity_type_check
  check (activity_type in ('da_bong', 'cau_long', 'keo_co', 'creative_lab', 'ngoi_sao_bi_an'));
