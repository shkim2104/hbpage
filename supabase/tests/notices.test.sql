-- 공지와 배너의 접근 권한 테스트. 마지막에 rollback하므로 DB에 아무것도 남지 않는다.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(20);

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{}', now());
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');

-- 관리자
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select lives_ok($$insert into public.notices (category, title, is_published, in_banner)
  values ('모집', '첫 글', true, true), ('공지', '둘째 글', true, true)$$, '관리자는 글을 올린다');
select lives_ok($$insert into public.notices (category, title) values ('공지', '임시 글')$$, '관리자는 임시 저장한다');
select results_eq('select count(*)::int from public.notices', array[3], '관리자는 임시 저장한 글도 본다');
select throws_ok($$insert into public.notices (category, title) values ('없는 분류', '글')$$,
  '23514', null, '정해진 분류만 쓸 수 있다');
select throws_ok($$insert into public.notices (category, title) values ('공지', '')$$,
  '23514', null, '제목 없이 저장할 수 없다');
select throws_ok($$insert into public.notices (category, title, photo_path) values ('공지', '글', 'https://example.com/a.jpg')$$,
  '23514', null, '사진은 보관함 안의 위치만 저장한다');
select results_eq($$select banner_pc_x::int, banner_pc_zoom::int, banner_mobile_y::int from public.notices where title = '첫 글'$$,
  $$values (50, 100, 50)$$, '배너 사진은 가운데, 100%로 시작한다');
select lives_ok($$update public.notices set banner_pc_x = 0, banner_mobile_zoom = 200 where title = '첫 글'$$,
  '관리자는 배너 사진의 크기와 위치를 바꾼다');
select throws_ok($$update public.notices set banner_pc_zoom = 201 where title = '첫 글'$$,
  '23514', null, '정해진 범위를 벗어난 크기는 저장할 수 없다');
select lives_ok($$select public.set_banner_order(array(select id from public.notices where in_banner order by id desc))$$,
  '관리자는 배너 순서를 바꾼다');
select results_eq($$select title from public.notices where in_banner order by banner_position$$,
  $$values ('둘째 글'), ('첫 글')$$, '정한 순서가 저장된다');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('photos', 'notices/a.jpg')$$, '관리자는 사진을 올린다');

-- 일반 회원
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select results_eq('select count(*)::int from public.notices', array[2], '회원에게는 임시 글이 보이지 않는다');
select throws_ok($$insert into public.notices (category, title) values ('공지', '회원 글')$$,
  '42501', null, '회원은 글을 쓸 수 없다');
select results_eq($$with changed as (update public.notices set title = '바뀜' returning 1) select count(*)::int from changed$$,
  array[0], '회원은 글을 고칠 수 없다');
select results_eq($$with gone as (delete from public.notices returning 1) select count(*)::int from gone$$,
  array[0], '회원은 글을 지울 수 없다');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('photos', 'notices/b.jpg')$$,
  '42501', null, '회원은 사진을 올릴 수 없다');

-- 로그인하지 않은 사람
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select results_eq('select count(*)::int from public.notices', array[2], '방문자에게는 올린 글만 보인다');
select throws_ok($$insert into public.notices (category, title) values ('공지', '방문자 글')$$,
  '42501', null, '방문자는 글을 쓸 수 없다');
select throws_ok('select public.set_banner_order(array[1]::bigint[])', '42501', null, '방문자는 순서를 바꿀 수 없다');

reset role;
select * from finish();
rollback;
