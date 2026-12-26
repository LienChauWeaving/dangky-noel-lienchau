-- =====================================================
-- MIGRATION: BÌNH CHỌN VŨ ĐIỆU GIÁNG SINH (GALA DINNER 2026)
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có, chạy lại nhiều lần không mất phiếu)
--
-- Chạy xong, kết quả cuối cùng hiện MÃ QUẢN TRỊ BÌNH CHỌN.
-- Xem lại mã: select admin_code from public.vote_settings;
-- =====================================================

create table if not exists public.vote_settings (
  id boolean primary key default true check (id),
  phase text not null default 'waiting' check (phase in ('waiting', 'open', 'closed')),
  revealed boolean not null default false,
  round integer not null default 1,
  admin_code text not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)
);

-- Giờ tự đóng của lượt đang mở; null là không giới hạn
alter table public.vote_settings add column if not exists closes_at timestamptz;

insert into public.vote_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.votes (
  round integer not null,
  device_id uuid not null,
  act_id integer not null check (act_id between 1 and 5),
  voted_at timestamptz not null default now(),
  primary key (round, device_id)
);

-- Không tạo policy nào: trình duyệt không đọc/ghi thẳng được hai bảng này,
-- chỉ đi qua các hàm bên dưới.
alter table public.vote_settings enable row level security;
alter table public.votes enable row level security;
revoke all on public.vote_settings, public.votes from anon, authenticated;

create or replace function public.vote_counts(p_round integer)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_object_agg(a.id, (
    select count(*) from public.votes v where v.round = p_round and v.act_id = a.id
  ))
  from generate_series(1, 5) as a(id);
$$;

-- Hết giờ thì coi như đã đóng, không cần ai bấm hay hẹn giờ trên máy chủ.
create or replace function public.vote_phase(s public.vote_settings)
returns text
language sql
stable
set search_path = ''
as $$
  select case when s.phase = 'open' and s.closes_at <= now() then 'closed' else s.phase end;
$$;

-- Trạng thái công khai. Số phiếu từng tiết mục chỉ có khi đã công bố.
create or replace function public.vote_state(p_device uuid default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'phase', public.vote_phase(s),
    'secondsLeft', case when public.vote_phase(s) = 'open'
      then round(extract(epoch from s.closes_at - now())::numeric, 1) end,
    'revealed', s.revealed,
    'round', s.round,
    'total', (select count(*) from public.votes v where v.round = s.round),
    'myVote', (select v.act_id from public.votes v where v.round = s.round and v.device_id = p_device),
    'counts', case when s.revealed then public.vote_counts(s.round) end
  )
  from public.vote_settings s;
$$;

-- Mỗi thiết bị một phiếu, đổi được khi còn mở.
create or replace function public.cast_vote(p_device uuid, p_act integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.vote_settings;
begin
  -- Khoá chia sẻ để không có phiếu lọt vào sau khi đã đóng
  select * into s from public.vote_settings for share;
  if public.vote_phase(s) <> 'open' then
    raise exception 'Bình chọn hiện không mở.';
  end if;
  if p_device is null or p_act is null or p_act not between 1 and 5 then
    raise exception 'Phiếu không hợp lệ.';
  end if;

  insert into public.votes (round, device_id, act_id)
  values (s.round, p_device, p_act)
  on conflict (round, device_id)
  do update set act_id = excluded.act_id, voted_at = now();

  return public.vote_state(p_device);
end;
$$;

-- p_action: null (chỉ xem) | open | close | reveal | hide | new_round
create or replace function public.vote_admin(p_code text, p_action text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.vote_settings;
begin
  select * into s from public.vote_settings;
  if p_code is distinct from s.admin_code then
    raise exception 'Mã quản trị không đúng.' using errcode = '28000';
  end if;

  case p_action
    -- Mỗi lần mở là 3 phút. Muốn đổi thời gian thì sửa ở đây.
    when 'open' then
      update public.vote_settings
      set phase = 'open', closes_at = now() + interval '3 minutes' where id;
    when 'close' then
      update public.vote_settings set phase = 'closed', closes_at = null where id;
    when 'reveal' then
      update public.vote_settings
      set revealed = true, phase = 'closed', closes_at = null where id;
    when 'hide' then update public.vote_settings set revealed = false where id;
    -- Phiếu lượt cũ vẫn nằm trong bảng votes
    when 'new_round' then
      update public.vote_settings
      set round = round + 1, phase = 'waiting', closes_at = null, revealed = false where id;
    else
      if p_action is not null then
        raise exception 'Thao tác không hợp lệ.';
      end if;
  end case;

  select * into s from public.vote_settings;
  return public.vote_state() || jsonb_build_object('counts', public.vote_counts(s.round));
end;
$$;

revoke all on function public.vote_counts(integer) from public, anon, authenticated;
revoke all on function public.vote_phase(public.vote_settings) from public, anon, authenticated;
revoke all on function public.vote_state(uuid) from public;
revoke all on function public.cast_vote(uuid, integer) from public;
revoke all on function public.vote_admin(text, text) from public;
grant execute on function public.vote_state(uuid) to anon, authenticated;
grant execute on function public.cast_vote(uuid, integer) to anon, authenticated;
grant execute on function public.vote_admin(text, text) to anon, authenticated;

select admin_code as "MÃ QUẢN TRỊ BÌNH CHỌN" from public.vote_settings;
