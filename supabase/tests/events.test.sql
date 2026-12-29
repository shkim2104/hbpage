-- 경기 일정과 결과의 접근 권한 테스트. 마지막에 rollback하므로 DB에 아무것도 남지 않는다.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(13);

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{}', now());
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

-- 관리자
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select lives_ok($$insert into public.events (kind, title, event_date, event_time)
  values ('경기', '상대팀', '2027-03-02', '18:00'), ('모임', '정기 모임', '2027-03-03', null)$$, '관리자는 일정을 추가한다');
select lives_ok($$update public.events set score_us = 3, score_them = 2, scoredit_url = 'https://example.com/1' where kind = '경기'$$,
  '관리자는 결과를 넣는다');
select throws_ok($$insert into public.events (kind, title, event_date) values ('소풍', '소풍', '2027-03-02')$$,
  '23514', null, '정해진 종류만 쓸 수 있다');
select throws_ok($$update public.events set score_them = null where kind = '경기'$$,
  '23514', null, '한쪽 점수만 저장할 수 없다');
select throws_ok($$update public.events set score_us = 1, score_them = 0 where kind = '모임'$$,
  '23514', null, '모임에는 점수를 넣을 수 없다');
select throws_ok($$update public.events set score_us = -1 where kind = '경기'$$, '23514', null, '점수는 0부터다');
select throws_ok($$update public.events set scoredit_url = 'javascript:alert(1)' where kind = '경기'$$,
  '23514', null, 'https 주소만 저장한다');

-- 일반 회원
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$insert into public.events (kind, title, event_date) values ('모임', '회원 일정', '2027-03-02')$$,
  '42501', null, '회원은 일정을 추가할 수 없다');
select results_eq($$with changed as (update public.events set title = '바뀜' returning 1) select count(*)::int from changed$$,
  array[0], '회원은 일정을 고칠 수 없다');
select results_eq($$with gone as (delete from public.events returning 1) select count(*)::int from gone$$,
  array[0], '회원은 일정을 지울 수 없다');

-- 로그인하지 않은 사람
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select results_eq('select count(*)::int from public.events', array[2], '방문자는 일정을 모두 본다');
select throws_ok($$insert into public.events (kind, title, event_date) values ('모임', '방문자 일정', '2027-03-02')$$,
  '42501', null, '방문자는 일정을 추가할 수 없다');
select throws_ok('delete from public.events', '42501', null, '방문자는 일정을 지울 수 없다');

reset role;
select * from finish();
rollback;
