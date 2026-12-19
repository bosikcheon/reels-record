-- 작성일: 2026년 12월 19일
-- 릴스 게시 기록장 Supabase 설정
-- Supabase 대시보드 > SQL Editor에 전체를 붙여 넣고 Run 하세요.

create extension if not exists pgcrypto;

create table if not exists public.reels_records (
  id uuid primary key default gen_random_uuid(),
  posted_date date not null,
  title text not null,
  product text not null,
  category text not null default '기타',
  reels_url text not null default '',
  purchase_url text not null default '',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reels_records enable row level security;

drop policy if exists "reels_records_public_read" on public.reels_records;
drop policy if exists "reels_records_authenticated_insert" on public.reels_records;
drop policy if exists "reels_records_authenticated_update" on public.reels_records;
drop policy if exists "reels_records_authenticated_delete" on public.reels_records;

-- 조회는 누구나, 추가·수정·삭제는 로그인한 사용자만 가능합니다.
create policy "reels_records_public_read"
  on public.reels_records for select
  to anon, authenticated
  using (true);

create policy "reels_records_authenticated_insert"
  on public.reels_records for insert
  to authenticated
  with check (true);

create policy "reels_records_authenticated_update"
  on public.reels_records for update
  to authenticated
  using (true)
  with check (true);

create policy "reels_records_authenticated_delete"
  on public.reels_records for delete
  to authenticated
  using (true);

-- 첫 바라클라바 릴스 기록
insert into public.reels_records
  (id, posted_date, title, product, category, reels_url, purchase_url, content)
values
  (
    '00000000-0000-4000-8000-000000000001',
    '2026-12-19',
    '9FX 겨울 바라클라바 후드 넥워머',
    '9FX 겨울 바라클라바 후드 넥워머',
    '의류',
    'https://www.instagram.com/reel/DhGEJmzuUGt/',
    'https://naver.me/G7NtU1JN',
    '50초 릴스, 사진 장면 6개, 특징 나레이션, 네이버 쇼핑 커넥트 고지 포함. 인스타그램 cjsk1126 계정에 게시.'
  )
on conflict (id) do nothing;

-- 권한 부여 (2026-12-19 확인 후 추가)
grant select on public.reels_records to anon, authenticated;
grant insert, update, delete on public.reels_records to authenticated;

-- 대표 사진 한 장 (2026-12-19 추가)
alter table public.reels_records add column if not exists image_url text not null default '';

-- Muse가 기록을 넣을 수 있게 추가만 허용 (2026-12-19 행복천님 승인, 고치기·지우기는 로그인한 사람만)
drop policy if exists "reels_records_anon_insert" on public.reels_records;
create policy "reels_records_anon_insert"
  on public.reels_records for insert
  to anon
  with check (true);
grant insert on public.reels_records to anon;
