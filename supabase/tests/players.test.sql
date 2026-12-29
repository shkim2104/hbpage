-- 선수단의 접근 권한 테스트. 마지막에 rollback하므로 DB에 아무것도 남지 않는다.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{}', now());
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

-- 관리자
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select lives_ok($$insert into public.players (name, number, position, admission_year, is_visible) values
  ('보이는 선수', '00', '투수', '24', true), ('숨긴 선수', '', '포수', '', false)$$, '관리자는 선수를 추가한다');
select results_eq('select count(*)::int from public.players', array[2], '관리자는 숨긴 선수도 본다');
select throws_ok($$insert into public.players (name, position) values ('선수', '감독')$$, '23514', null, '정해진 포지션만 쓸 수 있다');
select throws_ok($$insert into public.players (name, number, position) values ('선수', '1a', '투수')$$, '23514', null, '등번호는 숫자만 쓴다');
select throws_ok($$insert into public.players (name, position) values (' ', '투수')$$, '23514', null, '이름은 비울 수 없다');

-- 일반 회원
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select results_eq('select name from public.players', array['보이는 선수'], '회원은 표시하는 선수만 본다');
select throws_ok($$insert into public.players (name, position) values ('회원', '투수')$$, '42501', null, '회원은 선수를 추가할 수 없다');
select results_eq($$with changed as (update public.players set name = '바뀜' returning 1) select count(*)::int from changed$$,
  array[0], '회원은 선수를 고칠 수 없다');
select results_eq($$with gone as (delete from public.players returning 1) select count(*)::int from gone$$,
  array[0], '회원은 선수를 지울 수 없다');

-- 로그인하지 않은 사람
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select results_eq('select name from public.players', array['보이는 선수'], '방문자는 표시하는 선수만 본다');
select throws_ok($$insert into public.players (name, position) values ('방문자', '투수')$$, '42501', null, '방문자는 선수를 추가할 수 없다');
select throws_ok('delete from public.players', '42501', null, '방문자는 선수를 지울 수 없다');

reset role;
select * from finish();
rollback;
