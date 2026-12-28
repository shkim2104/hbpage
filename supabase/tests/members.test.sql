begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(20);

-- 가입 -----------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{"name":" 홍길동 ","privacy_version":"2026-12-28"}', now()),
  ('00000000-0000-0000-0000-00000000000c', 'c@example.com', '{"name":"김한방","privacy_version":"2026-12-28"}', now());
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

select results_eq('select name from public.members order by name', array['김한방', '홍길동'],
  '가입하면 회원 정보가 생기고, 직접 만든 계정은 건너뛴다');
select isnt((select consented_at from public.members where name = '홍길동'), null, '동의한 시각을 남긴다');
select throws_ok($$insert into auth.users (id, email, raw_user_meta_data)
  values (gen_random_uuid(), 'x@example.com', '{"name":"동의 없음"}')$$,
  '23502', null, '동의 기록이 없으면 가입할 수 없다');
select throws_ok($$insert into auth.users (id, email, raw_user_meta_data)
  values (gen_random_uuid(), 'x@example.com', '{"name":"  ","privacy_version":"2026-12-28"}')$$,
  '23514', null, '빈 이름으로 가입할 수 없다');

-- 로그인하지 않은 사람
set local role anon;
select throws_ok('select * from public.members', '42501', null, '로그인하지 않으면 회원 정보를 읽을 수 없다');
select throws_ok('select public.delete_my_account()', '42501', null, '로그인하지 않으면 탈퇴를 부를 수 없다');
select throws_ok('select private.purge_expired_data()', '42501', null, '밖에서 삭제 작업을 부를 수 없다');

-- 일반 회원
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select results_eq('select name from public.members', array['홍길동'], '본인 정보만 보인다');
select throws_ok($$update public.members set name = 'x'$$, '42501', null, '회원 정보를 직접 고칠 수 없다');
select throws_ok('delete from public.members', '42501', null, '회원 정보를 직접 지울 수 없다');
select throws_ok($$insert into public.admins values ('00000000-0000-0000-0000-00000000000b')$$,
  '42501', null, '스스로 임원진이 될 수 없다');
select throws_ok('select private.purge_expired_data()', '42501', null, '회원도 삭제 작업을 부를 수 없다');
select lives_ok('select public.delete_my_account()', '본인 계정을 지울 수 있다');

-- 임원진
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select results_eq('select name from public.members', array['김한방'], '임원진은 남은 회원을 모두 본다');
select throws_ok('select public.delete_my_account()', 'admin_account', '임원진은 스스로 탈퇴할 수 없다');
reset role;
select results_eq('select email::text from auth.users order by email', array['admin@example.com', 'c@example.com'],
  '탈퇴한 계정만 사라진다');

-- 보관 기간 --------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at, created_at) values
  (gen_random_uuid(), 'old@example.com', '{"name":"미확인","privacy_version":"2026-12-28"}', null, now() - interval '2 days'),
  (gen_random_uuid(), 'new@example.com', '{"name":"방금","privacy_version":"2026-12-28"}', null, now());
insert into public.recruitments (id, title, opens_at, closes_at, retention_days) values
  ('10000000-0000-0000-0000-000000000003', '만료', now() - interval '9 days', now() - interval '5 days', 3),
  ('10000000-0000-0000-0000-000000000004', '보관 중', now() - interval '9 days', now() - interval '5 days', 30);
insert into public.applications (recruitment_id, name, student_id, phone, email) values
  ('10000000-0000-0000-0000-000000000003', '만료', '20000001', '010-0000-0001', 'a@example.com'),
  ('10000000-0000-0000-0000-000000000004', '보관', '20000002', '010-0000-0002', 'b@example.com');
select lives_ok('select private.purge_expired_data()', '삭제 작업을 실행한다');
select results_eq('select name from public.applications', array['보관'], '보관 기간이 지난 지원서만 지운다');
select results_eq('select name from public.members order by name', array['김한방', '방금'],
  '하루 넘게 메일을 확인하지 않은 가입만 지운다');
select results_eq($$select count(*)::int from cron.job where jobname = 'purge-expired-data'$$, array[1],
  '매일 실행하도록 예약되어 있다');

select * from finish();
rollback;
