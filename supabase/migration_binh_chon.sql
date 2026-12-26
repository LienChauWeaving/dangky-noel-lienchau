-- =====================================================
-- MIGRATION: BÌNH CHỌN VŨ ĐIỆU GIÁNG SINH (GALA DINNER 2026)
-- Chạy đoạn SQL này trong Supabase -> SQL Editor
-- (An toàn với dữ liệu đã có, chạy lại nhiều lần không mất phiếu)
--
-- Chạy xong, kết quả cuối cùng hiện MÃ QUẢN TRỊ BÌNH CHỌN và mã từng giám khảo.
-- Xem lại mã quản trị: select admin_code from public.vote_settings;
-- Mã giám khảo cũng hiện trên trang /binh-chon/quan-tri.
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

-- Bục công bố trên màn hình lớn: thứ hạng đã chốt [{act, rank}, …] từ thấp lên cao,
-- và số hạng đã công bố. Màn hình chỉ nhận được các hạng đã công bố.
alter table public.vote_settings add column if not exists podium_ranking jsonb;
alter table public.vote_settings add column if not exists podium_step integer not null default 0;

insert into public.vote_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.votes (
  round integer not null,
  device_id uuid not null,
  act_id integer not null check (act_id between 1 and 5),
  voted_at timestamptz not null default now(),
  primary key (round, device_id, act_id)
);

-- Bản cũ mỗi thiết bị chỉ một phiếu; nay mỗi thiết bị một phiếu cho mỗi tiết mục
do $$
begin
  if (select array_length(conkey, 1) from pg_constraint
      where conrelid = 'public.votes'::regclass and contype = 'p') = 2 then
    alter table public.votes drop constraint votes_pkey, add primary key (round, device_id, act_id);
  end if;
end;
$$;

-- Giám khảo, mỗi người một mã nằm trong link riêng
create table if not exists public.vote_judges (
  name text primary key,
  code text not null unique
    default lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 12))::bit(48)::bigint % 100000000)::text, 8, '0')
);

alter table public.vote_judges add column if not exists title text not null default '';
-- Thứ tự trong ban giám khảo; null là không còn trong ban: link hết tác dụng, điểm không được tính
alter table public.vote_judges add column if not exists position integer;

-- Đổi ban giám khảo thì sửa danh sách này rồi chạy lại cả file. Ai còn trong ban vẫn giữ mã và điểm cũ.
update public.vote_judges set position = null;
insert into public.vote_judges (position, name, title)
values
  (1, 'Lê Đức Trọng', 'Tổng Giám đốc Công ty'),
  (2, 'Hoàng Thế Vinh', 'Giám đốc Sản xuất'),
  (3, 'Trần Thị Hạt', 'Giám đốc Tài chính'),
  (4, 'Nguyễn Thị Nữ', 'Trưởng phòng CS')
on conflict (name) do update set position = excluded.position, title = excluded.title;

-- Đổi điểm tối đa thì sửa cả JUDGE_CRITERIA trong src/lib/voting.ts
create table if not exists public.judge_scores (
  round integer not null,
  judge text not null references public.vote_judges (name) on update cascade on delete cascade,
  act_id integer not null check (act_id between 1 and 5),
  skill numeric(4, 2) not null check (skill between 0 and 35),
  creativity numeric(4, 2) not null check (creativity between 0 and 25),
  stage numeric(4, 2) not null check (stage between 0 and 25),
  preparation numeric(4, 2) not null check (preparation between 0 and 15),
  scored_at timestamptz not null default now(),
  primary key (round, judge, act_id)
);

-- Không tạo policy nào: trình duyệt không đọc/ghi thẳng được các bảng này,
-- chỉ đi qua các hàm bên dưới.
alter table public.vote_settings enable row level security;
alter table public.votes enable row level security;
alter table public.vote_judges enable row level security;
alter table public.judge_scores enable row level security;
revoke all on public.vote_settings, public.votes, public.vote_judges, public.judge_scores
  from anon, authenticated;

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
    'voters', (select count(distinct v.device_id) from public.votes v where v.round = s.round),
    'myVotes', (
      select coalesce(jsonb_agg(v.act_id order by v.act_id), '[]'::jsonb)
      from public.votes v where v.round = s.round and v.device_id = p_device
    ),
    -- Cho điện thoại còn mở trang bản cũ
    'myVote', (select min(v.act_id) from public.votes v where v.round = s.round and v.device_id = p_device),
    'counts', case when s.revealed then public.vote_counts(s.round) end,
    'podium', case when s.podium_ranking is not null then (
      select coalesce(jsonb_agg(e.item order by e.n), '[]'::jsonb)
      from jsonb_array_elements(s.podium_ranking) with ordinality as e(item, n)
      where e.n <= s.podium_step
    ) end
  )
  from public.vote_settings s;
$$;

-- Mỗi thiết bị chọn được nhiều tiết mục; gửi lại thì thay toàn bộ lựa chọn cũ, đổi được khi còn mở.
create or replace function public.cast_votes(p_device uuid, p_acts integer[])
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
  if p_device is null or coalesce(cardinality(p_acts), 0) not between 1 and 5
     or exists (select 1 from unnest(p_acts) as a(id) where a.id is null or a.id not between 1 and 5) then
    raise exception 'Phiếu không hợp lệ.';
  end if;

  delete from public.votes
  where round = s.round and device_id = p_device and act_id <> all (p_acts);
  insert into public.votes (round, device_id, act_id)
  select distinct s.round, p_device, a.id from unnest(p_acts) as a(id)
  on conflict (round, device_id, act_id) do nothing;

  return public.vote_state(p_device);
end;
$$;

-- Cho điện thoại còn mở trang bản cũ, chỉ chọn được một tiết mục
create or replace function public.cast_vote(p_device uuid, p_act integer)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select public.cast_votes(p_device, array[p_act]);
$$;

-- Điểm của một giám khảo trong một lượt: { "1": { skill, creativity, stage, preparation }, … }
create or replace function public.judge_sheet(p_round integer, p_judge text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(j.act_id, jsonb_build_object(
    'skill', j.skill, 'creativity', j.creativity, 'stage', j.stage, 'preparation', j.preparation
  )), '{}'::jsonb)
  from public.judge_scores j
  where j.round = p_round and j.judge = p_judge;
$$;

-- Giám khảo xem lại điểm của chính mình.
create or replace function public.judge_state(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  j_name text;
  r integer;
begin
  select name into j_name from public.vote_judges where code = p_code and position is not null;
  if j_name is null then
    raise exception 'Mã giám khảo không đúng.' using errcode = '28000';
  end if;
  select round into r from public.vote_settings;
  return jsonb_build_object(
    'name', j_name,
    'title', (select title from public.vote_judges where name = j_name),
    'round', r,
    'scores', public.judge_sheet(r, j_name)
  );
end;
$$;

-- Chấm một tiết mục; chấm lại thì ghi đè điểm cũ. p_round chặn điểm của lượt trước lọt sang lượt mới.
create or replace function public.judge_score(
  p_code text, p_round integer, p_act integer,
  p_skill numeric, p_creativity numeric, p_stage numeric, p_preparation numeric
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  j_name text;
  r integer;
begin
  select name into j_name from public.vote_judges where code = p_code and position is not null;
  if j_name is null then
    raise exception 'Mã giám khảo không đúng.' using errcode = '28000';
  end if;
  select round into r from public.vote_settings for share;
  if p_round is distinct from r then
    raise exception 'Ban tổ chức đã bắt đầu lượt mới. Hãy tải lại trang rồi chấm lại.';
  end if;
  if p_act between 1 and 5 and p_skill between 0 and 35 and p_creativity between 0 and 25
     and p_stage between 0 and 25 and p_preparation between 0 and 15 then
    insert into public.judge_scores (round, judge, act_id, skill, creativity, stage, preparation)
    values (r, j_name, p_act, p_skill, p_creativity, p_stage, p_preparation)
    on conflict (round, judge, act_id) do update set
      skill = excluded.skill, creativity = excluded.creativity, stage = excluded.stage,
      preparation = excluded.preparation, scored_at = now();
  else
    raise exception 'Điểm không hợp lệ.';
  end if;
  return public.judge_state(p_code);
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
      set phase = 'open', closes_at = now() + interval '3 minutes',
          podium_ranking = null, podium_step = 0 where id;
    when 'close' then
      update public.vote_settings set phase = 'closed', closes_at = null where id;
    when 'reveal' then
      update public.vote_settings
      set revealed = true, phase = 'closed', closes_at = null where id;
    when 'hide' then update public.vote_settings set revealed = false where id;
    -- Phiếu và điểm lượt cũ vẫn nằm trong bảng votes, judge_scores
    when 'new_round' then
      update public.vote_settings
      set round = round + 1, phase = 'waiting', closes_at = null, revealed = false,
          podium_ranking = null, podium_step = 0 where id;
    else
      if p_action is not null then
        raise exception 'Thao tác không hợp lệ.';
      end if;
  end case;

  select * into s from public.vote_settings;
  return public.vote_state() || jsonb_build_object(
    'counts', public.vote_counts(s.round),
    'podiumRanking', s.podium_ranking,
    'judges', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', j.name, 'title', j.title, 'code', j.code, 'scores', public.judge_sheet(s.round, j.name)
      ) order by j.position), '[]'::jsonb)
      from public.vote_judges j
      where j.position is not null
    )
  );
end;
$$;

-- Bục công bố. p_ranking: chốt thứ hạng, chỉ gửi khi bắt đầu; p_step: số hạng đã công bố, null là tắt bục.
create or replace function public.vote_podium(p_code text, p_step integer, p_ranking jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.vote_settings;
begin
  select * into s from public.vote_settings for update;
  if p_code is distinct from s.admin_code then
    raise exception 'Mã quản trị không đúng.' using errcode = '28000';
  end if;

  if p_step is null then
    update public.vote_settings set podium_ranking = null, podium_step = 0 where id;
    return public.vote_admin(p_code);
  end if;
  if public.vote_phase(s) <> 'closed' then
    raise exception 'Hãy đóng bình chọn trước khi công bố.';
  end if;
  if p_step not between 0 and 5 or coalesce(p_ranking, s.podium_ranking) is null then
    raise exception 'Thao tác không hợp lệ.';
  end if;
  if p_ranking is not null then
    if jsonb_typeof(p_ranking) <> 'array' or jsonb_array_length(p_ranking) <> 5 then
      raise exception 'Thứ hạng không hợp lệ.';
    end if;
  end if;
  update public.vote_settings
  set podium_ranking = coalesce(p_ranking, podium_ranking), podium_step = p_step where id;
  return public.vote_admin(p_code);
end;
$$;

revoke all on function public.vote_podium(text, integer, jsonb) from public;
grant execute on function public.vote_podium(text, integer, jsonb) to anon, authenticated;
revoke all on function public.vote_counts(integer) from public, anon, authenticated;
revoke all on function public.vote_phase(public.vote_settings) from public, anon, authenticated;
revoke all on function public.judge_sheet(integer, text) from public, anon, authenticated;
revoke all on function public.judge_state(text) from public;
revoke all on function public.judge_score(text, integer, integer, numeric, numeric, numeric, numeric) from public;
grant execute on function public.judge_state(text) to anon, authenticated;
grant execute on function public.judge_score(text, integer, integer, numeric, numeric, numeric, numeric) to anon, authenticated;
revoke all on function public.vote_state(uuid) from public;
revoke all on function public.cast_vote(uuid, integer) from public;
revoke all on function public.cast_votes(uuid, integer[]) from public;
grant execute on function public.cast_votes(uuid, integer[]) to anon, authenticated;
revoke all on function public.vote_admin(text, text) from public;
grant execute on function public.vote_state(uuid) to anon, authenticated;
grant execute on function public.cast_vote(uuid, integer) to anon, authenticated;
grant execute on function public.vote_admin(text, text) to anon, authenticated;

select 'MÃ QUẢN TRỊ BÌNH CHỌN' as "Tên", admin_code as "Mã" from public.vote_settings
union all
select 'Giám khảo ' || position || ': ' || name, code from public.vote_judges where position is not null
order by 1;
