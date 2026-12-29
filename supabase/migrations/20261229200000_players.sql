-- 선수단: 관리자가 올린 선수의 정보와 사진이 "선수 소개"에 나온다.
--
-- 흐름
--   1. 관리자가 /admin/players에서 저장하면 players 표에 한 줄이 생긴다.
--   2. 사진 파일은 Storage의 photos 버킷에, 그 위치(예: players/….jpg)는 photo_path에 저장한다.
--   3. "홈페이지에 표시"를 끈 선수(is_visible = false)는 관리자만 읽을 수 있다.
--      화면이 아니라 아래 RLS가 거르므로 주소를 직접 불러도 이름이 나오지 않는다.
--
-- 문제가 생기면
--   "row-level security" 오류: 로그인이 풀렸거나 admins 표에 없는 계정이다.
--   "check constraint" 오류: 오류에 나온 이름의 조건에 맞지 않는 값이다.

create table public.players (
  id bigint generated always as identity primary key,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 20),
  -- 00번처럼 0으로 시작하는 등번호가 있어 숫자가 아니라 글자로 둔다. 아직 없으면 빈 글자
  number text not null default '' check (number ~ '^\d{0,3}$'),
  position text not null check (position in ('투수', '포수', '내야수', '외야수')),
  major text not null default '' check (char_length(major) <= 30),
  -- 입학 연도의 끝 두 자리(24학번이면 '24'). 적지 않았으면 빈 글자
  admission_year text not null default '' check (admission_year ~ '^(\d{2})?$'),
  -- photos 버킷 안의 위치. 사진이 없으면 null
  photo_path text,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 접근 권한 --------------------------------------------------------------------
alter table public.players enable row level security;
revoke all on public.players from anon, authenticated;
grant select on public.players to anon, authenticated;
grant insert, update, delete on public.players to authenticated;

create policy "표시하는 선수는 누구나 조회" on public.players
  for select to anon, authenticated using (is_visible);
create policy "임원진은 모든 선수를 조회" on public.players
  for select to authenticated using ((select private.is_admin()));
create policy "임원진은 선수를 추가" on public.players
  for insert to authenticated with check ((select private.is_admin()));
create policy "임원진은 선수를 수정" on public.players
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "임원진은 선수를 삭제" on public.players
  for delete to authenticated using ((select private.is_admin()));
