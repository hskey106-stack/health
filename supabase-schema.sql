-- 튼튼유니버스 Supabase 데이터베이스 초기 설정 SQL
-- Supabase 대시보드 -> SQL Editor -> New query 에 붙여넣고 Run 을 눌러주세요.

-- 1. 학급 설정 및 문제은행 테이블 (교사만 수정 가능, 학생은 읽기 전용)
create table if not exists public.class_config (
  id text primary key default 'default',
  pin text not null default '2026',
  class_name text not null default '우리반 보건교실',
  fever_mode boolean not null default false,
  game_mode text not null default 'live',
  active_category text not null default '전체',
  season integer not null default 1,
  levels jsonb not null default '[]'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  shop_items jsonb not null default '[]'::jsonb,
  coupons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. 학생 현황 테이블
create table if not exists public.students (
  id text primary key,
  student_no text not null,
  name text not null,
  teunteun integer not null default 0,
  total_earned integer not null default 0,
  level integer not null default 1,
  streak integer not null default 0,
  max_streak integer not null default 0,
  correct_count integer not null default 0,
  total_answered integer not null default 0,
  category_stats jsonb not null default '{}'::jsonb,
  wrong_question_ids jsonb not null default '[]'::jsonb,
  inventory jsonb not null default '{"boost_5050":0,"boost_shield":0,"boost_double":0}'::jsonb,
  owned_avatars jsonb not null default '[]'::jsonb,
  equipped_avatar text not null default '🌱',
  coupon_requests jsonb not null default '[]'::jsonb,
  best_level_record integer not null default 1,
  updated_at timestamptz not null default now()
);

-- 3. 문항별 통계 테이블
create table if not exists public.question_stats (
  question_id text primary key,
  attempts integer not null default 0,
  correct integer not null default 0
);

-- RLS(행 수준 보안) 활성화
alter table public.class_config enable row level security;
alter table public.students enable row level security;
alter table public.question_stats enable row level security;

-- class_config 정책: 누구나 읽기 가능, 로그인한 교사(authenticated)만 생성/수정/삭제 가능
create policy "Anyone can read class_config"
  on public.class_config for select
  using (true);

create policy "Authenticated teacher can insert class_config"
  on public.class_config for insert
  to authenticated
  with check (true);

create policy "Authenticated teacher can update class_config"
  on public.class_config for update
  to authenticated
  using (true);

create policy "Authenticated teacher can delete class_config"
  on public.class_config for delete
  to authenticated
  using (true);

-- students 정책: 누구나 조회/등록/업데이트 가능, 삭제는 교사만 가능
create policy "Anyone can read students"
  on public.students for select
  using (true);

create policy "Anyone can insert students"
  on public.students for insert
  with check (true);

create policy "Anyone can update students"
  on public.students for update
  using (true);

create policy "Authenticated teacher can delete students"
  on public.students for delete
  to authenticated
  using (true);

-- question_stats 정책: 누구나 조회/등록/업데이트 가능, 삭제는 교사만 가능
create policy "Anyone can read question_stats"
  on public.question_stats for select
  using (true);

create policy "Anyone can insert question_stats"
  on public.question_stats for insert
  with check (true);

create policy "Anyone can update question_stats"
  on public.question_stats for update
  using (true);

create policy "Authenticated teacher can delete question_stats"
  on public.question_stats for delete
  to authenticated
  using (true);

-- 실시간 동기화(Realtime) 활성화
alter publication supabase_realtime add table public.class_config;
alter publication supabase_realtime add table public.students;
alter publication supabase_realtime add table public.question_stats;
