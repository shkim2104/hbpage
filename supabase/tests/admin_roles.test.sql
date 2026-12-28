begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(18);

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{"name":"홍길동","privacy_version":"2026-12-28"}', now()),
  ('00000000-0000-0000-0000-00000000000c', 'c@example.com', '{"name":"미확인","privacy_version":"2026-12-28"}', null);
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

-- 로그인하지 않은 사람
set local role anon;
select throws_ok('select * from public.list_members()', '42501', null, '로그인하지 않으면 목록을 부를 수 없다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000b', true)$$,
  '42501', null, '로그인하지 않으면 권한을 바꿀 수 없다');

-- 일반 회원
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok('select * from public.list_members()', 'forbidden', '일반 회원은 목록을 볼 수 없다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000b', true)$$,
  'forbidden', '일반 회원은 스스로 관리자가 될 수 없다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000a', false)$$,
  'forbidden', '일반 회원은 관리자를 뺄 수 없다');

-- 관리자
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select results_eq('select email, is_admin from public.list_members() order by email',
  $$values ('admin@example.com', true), ('b@example.com', false)$$,
  '관리자는 메일 확인을 마친 계정을 본다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000a', false)$$,
  'last_admin', '마지막 관리자는 뺄 수 없다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000c', true)$$,
  'member_not_found', '메일을 확인하지 않은 계정은 관리자가 될 수 없다');
select throws_ok($$select public.set_admin(gen_random_uuid(), true)$$,
  'member_not_found', '없는 계정은 관리자가 될 수 없다');
select throws_ok($$insert into public.admins values ('00000000-0000-0000-0000-00000000000b')$$,
  '42501', null, '관리자도 표를 직접 고칠 수 없다');
select lives_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000b', true)$$, '회원을 관리자로 등록한다');
select lives_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000b', true)$$, '두 번 눌러도 괜찮다');
select results_eq('select count(*)::int from public.list_members() where is_admin', array[2], '관리자가 두 명이 된다');

-- 새 관리자
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select lives_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000a', false)$$, '다른 관리자를 뺄 수 있다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000b', false)$$,
  'last_admin', '혼자 남으면 스스로 내려놓을 수 없다');

-- 권한이 빠진 사람
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select throws_ok('select * from public.list_members()', 'forbidden', '권한이 빠지면 바로 목록을 볼 수 없다');
select throws_ok($$select public.set_admin('00000000-0000-0000-0000-00000000000a', true)$$,
  'forbidden', '권한이 빠지면 스스로 되돌릴 수 없다');
reset role;
select results_eq('select user_id from public.admins',
  array['00000000-0000-0000-0000-00000000000b'::uuid], '남은 관리자만 저장되어 있다');

select * from finish();
rollback;
