-- 갤러리의 접근 권한 테스트. 마지막에 rollback하므로 DB에 아무것도 남지 않는다.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', '{}', now());
insert into public.admins (user_id) values ('00000000-0000-0000-0000-00000000000a');
insert into storage.objects (bucket_id, name, metadata) values
  ('photos', 'gallery/test-1.jpg', '{"size": 1000}'), ('photos', 'notices/test-2.jpg', '{"size": 500}');

-- 관리자. 이미 있는 사진과 섞이지 않게 늘어난 만큼이 아니라 이상인지만 본다.
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select lives_ok($$insert into public.gallery_photos (category, taken_on, photo_path) values ('경기', '2026-12-01', 'gallery/test-1.jpg')$$,
  '관리자는 사진을 추가한다');
select throws_ok($$insert into public.gallery_photos (category, taken_on, photo_path) values ('소풍', '2026-12-01', 'gallery/x.jpg')$$,
  '23514', null, '정해진 분류만 쓸 수 있다');
select throws_ok($$insert into public.gallery_photos (category, taken_on, photo_path) values ('경기', '2026-12-01', 'gallery/test-1.jpg')$$,
  '23505', null, '같은 사진을 두 번 넣을 수 없다');
select throws_ok($$insert into public.gallery_photos (category, photo_path) values ('경기', 'gallery/y.jpg')$$,
  '23502', null, '날짜는 비울 수 없다');
select ok(public.photo_usage() >= 1500, '관리자는 보관함 전체 용량을 본다');

-- 일반 회원
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$insert into public.gallery_photos (category, taken_on, photo_path) values ('경기', '2026-12-01', 'gallery/z.jpg')$$,
  '42501', null, '회원은 사진을 추가할 수 없다');
select results_eq($$with gone as (delete from public.gallery_photos returning 1) select count(*)::int from gone$$,
  array[0], '회원은 사진을 지울 수 없다');
select is(public.photo_usage(), 0::bigint, '회원에게는 용량이 보이지 않는다');

-- 로그인하지 않은 사람
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select ok(exists (select from public.gallery_photos where photo_path = 'gallery/test-1.jpg'), '방문자는 사진을 본다');
select throws_ok($$insert into public.gallery_photos (category, taken_on, photo_path) values ('경기', '2026-12-01', 'gallery/z.jpg')$$,
  '42501', null, '방문자는 사진을 추가할 수 없다');
select throws_ok('delete from public.gallery_photos', '42501', null, '방문자는 사진을 지울 수 없다');
select throws_ok('select public.photo_usage()', '42501', null, '방문자는 용량을 볼 수 없다');

reset role;
select * from finish();
rollback;
