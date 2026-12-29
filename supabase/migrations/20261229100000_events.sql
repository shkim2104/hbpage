-- 경기 일정과 결과: 일정 한 줄이 달력, 다가오는 경기, 경기 결과, 메인 화면에 함께 쓰인다.
--
-- 흐름
--   1. 관리자가 /admin/schedule에서 일정을 저장하면 events 표에 한 줄이 생긴다. 점수는 비어 있다(null).
--   2. 경기가 끝나고 /admin/results에서 점수를 넣으면 같은 줄의 점수가 채워진다.
--   3. 점수가 있으면 "결과", 없고 날짜가 지나지 않았으면 "다가오는 경기"로 나온다. 나누는 규칙은 lib/event.ts에 있다.
-- 선수별 상세 기록은 스코딧에 입력하므로 여기에는 점수와 스코딧 주소만 둔다.
--
-- 문제가 생기면
--   "row-level security" 오류: 로그인이 풀렸거나 admins 표에 없는 계정이다.
--   "check constraint" 오류: 오류에 나온 이름의 조건에 맞지 않는 값이다.

create table public.events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('경기', '모임', '연습')),
  -- 경기는 상대팀 이름, 모임과 연습은 일정 이름
  title text not null check (title = btrim(title) and char_length(title) between 1 and 50),
  event_date date not null,
  -- 아직 정하지 않았거나 지난 경기의 결과만 적었으면 null
  event_time time,
  venue text not null default '' check (char_length(venue) <= 50),
  competition text not null default '' check (char_length(competition) <= 50),
  score_us smallint check (score_us between 0 and 99),
  score_them smallint check (score_them between 0 and 99),
  -- 화면에 링크로 나오므로 https 주소만 받는다. javascript: 같은 주소가 들어오는 것을 막는다.
  scoredit_url text check (scoredit_url ~ '^https://' and char_length(scoredit_url) <= 500),
  created_at timestamptz not null default now(),
  constraint events_score_pair check ((score_us is null) = (score_them is null)),
  constraint events_result_only_game check (kind = '경기' or (score_us is null and scoredit_url is null))
);

-- 접근 권한 --------------------------------------------------------------------
-- 일정과 결과는 저장하면 바로 공개된다. 고치는 것은 임원진만 할 수 있다.
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;

create policy "일정은 누구나 조회" on public.events
  for select to anon, authenticated using (true);
create policy "임원진은 일정을 추가" on public.events
  for insert to authenticated with check ((select private.is_admin()));
create policy "임원진은 일정을 수정" on public.events
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "임원진은 일정을 삭제" on public.events
  for delete to authenticated using ((select private.is_admin()));
