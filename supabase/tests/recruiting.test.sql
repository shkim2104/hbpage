begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(19);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'member@example.com');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

insert into public.recruitments (id, title, opens_at, closes_at, is_published, retention_days, questions) values
  ('10000000-0000-0000-0000-000000000001', '진행 중', now() - interval '1 day', now() + interval '1 day', true, 90,
   '[{"id":"q1","label":"동기","type":"long","required":true,"options":[]},
     {"id":"q2","label":"경험","type":"select","required":false,"options":["있음","없음"]}]'),
  ('10000000-0000-0000-0000-000000000002', '비공개', now() - interval '1 day', now() + interval '1 day', false, 90, '[]'),
  ('10000000-0000-0000-0000-000000000003', '마감', now() - interval '9 days', now() - interval '5 days', true, 3, '[]'),
  ('10000000-0000-0000-0000-000000000004', '마감, 보관 중', now() - interval '9 days', now() - interval '5 days', true, 30, '[]');
insert into public.applications (recruitment_id, name, student_id, phone, email) values
  ('10000000-0000-0000-0000-000000000003', '만료', '20000001', '010-0000-0001', 'a@example.com'),
  ('10000000-0000-0000-0000-000000000004', '보관', '20000002', '010-0000-0002', 'b@example.com');

create function pg_temp.apply(r text, sid text, answers jsonb, consent boolean, phone text default '01012345678')
returns void language sql as $$
  select public.submit_application(('10000000-0000-0000-0000-00000000000' || r)::uuid,
    ' 홍길동 ', sid, phone, 'Hong@Example.com', answers, consent);
$$;

-- 지원자(로그인하지 않은 사람)
set local role anon;
select results_eq('select count(*)::int from public.recruitments', array[3], '비공개 모집은 보이지 않는다');
select throws_ok('select * from public.applications', '42501', null, '지원서를 읽을 수 없다');
select throws_ok('select * from public.admins', '42501', null, '임원진 목록을 읽을 수 없다');
select throws_ok($$insert into public.applications (recruitment_id, name, student_id, phone, email)
  values ('10000000-0000-0000-0000-000000000001', 'x', '20000009', '010-0000-0000', 'x@example.com')$$,
  '42501', null, '함수를 거치지 않고 지원서를 넣을 수 없다');
select throws_ok($$select pg_temp.apply('2', '22000001', '{}', true)$$, 'closed', '비공개 모집에는 지원할 수 없다');
select throws_ok($$select pg_temp.apply('3', '22000001', '{}', true)$$, 'closed', '마감된 모집에는 지원할 수 없다');
select throws_ok($$select pg_temp.apply('1', '22000001', '{"q1":"a"}', false)$$, 'consent_required', '동의가 필요하다');
select throws_ok($$select pg_temp.apply('1', '22000001', '{"q1":"  "}', true)$$, 'answer_required', '필수 답변이 필요하다');
select throws_ok($$select pg_temp.apply('1', '22000001', '{"q1":"a","q2":"모름"}', true)$$, 'invalid_input', '선택지에 없는 답은 받지 않는다');
select throws_ok($$select pg_temp.apply('1', '123', '{"q1":"a"}', true)$$, 'invalid_input', '학번 형식을 확인한다');
select throws_ok($$select pg_temp.apply('1', '22000001', '{"q1":"a"}', true, '123')$$, 'invalid_input', '연락처 형식을 확인한다');
select lives_ok($$select pg_temp.apply('1', '22000001', '{"q1":"a","q2":"있음"}', true)$$, '정상 지원서를 받는다');
select throws_ok($$select pg_temp.apply('1', '22000001', '{"q1":"b"}', true)$$, 'already_applied', '같은 학번은 한 번만 받는다');
select results_eq('select public.purge_expired_applications()', array[1], '보관 기간이 지난 지원서만 지운다');

-- 로그인했지만 임원진이 아닌 사람
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select is_empty('select * from public.applications', '임원진이 아니면 지원서가 보이지 않는다');
select throws_ok($$insert into public.admins values ('00000000-0000-0000-0000-00000000000b')$$,
  '42501', null, '스스로 임원진이 될 수 없다');

-- 임원진
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select results_eq($$select name || phone || email from public.applications where student_id = '22000001'$$,
  array['홍길동010-1234-5678hong@example.com'], '정리된 지원서를 읽는다');
select lives_ok($$update public.applications set status = 'accepted'$$, '심사 상태를 바꾼다');
select throws_ok($$update public.applications set name = 'x'$$, '42501', null, '지원서 내용은 고칠 수 없다');

select * from finish();
rollback;
