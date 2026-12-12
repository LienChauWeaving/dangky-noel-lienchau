-- =====================================================
-- MIGRATION: THÊM HẠNG MỤC D - VŨ ĐIỆU GIÁNG SINH
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có)
-- =====================================================

-- 1. Cập nhật ràng buộc bảng registrations
alter table public.registrations
  drop constraint if exists registrations_category_group_check;

alter table public.registrations
  add constraint registrations_category_group_check
  check (category_group in ('hoi_thao', 'creative_lab', 'ngoi_sao_bi_an', 'vu_dieu_giang_sinh'));

alter table public.registrations
  drop constraint if exists registrations_activity_type_check;

alter table public.registrations
  add constraint registrations_activity_type_check
  check (activity_type in ('da_bong', 'cau_long', 'keo_co', 'creative_lab', 'ngoi_sao_bi_an', 'vu_dieu_giang_sinh'));

-- 2. Cập nhật ràng buộc bảng activity_settings & thêm dòng mặc định
alter table public.activity_settings
  drop constraint if exists activity_settings_activity_type_check;

alter table public.activity_settings
  add constraint activity_settings_activity_type_check
  check (activity_type in ('da_bong', 'cau_long', 'keo_co', 'creative_lab', 'ngoi_sao_bi_an', 'vu_dieu_giang_sinh'));

insert into public.activity_settings (activity_type, is_locked)
values ('vu_dieu_giang_sinh', false)
on conflict (activity_type) do nothing;
