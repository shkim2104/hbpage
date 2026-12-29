-- 갤러리 게시물의 접근 권한 테스트. 마지막에 rollback하므로 DB에 아무것도 남지 않는다.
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
select lives_ok($$insert into public.gallery_posts (category, title, body, taken_on, photo_paths)
  values ('경기', '권한 시험', '내용', '2026-12-01', array['gallery/1.jpg', 'gallery/2.jpg'])$$, '관리자는 게시물을 올린다');
select lives_ok($$insert into public.gallery_posts (category, taken_on, photo_paths)
  select '경기', '2026-12-01', array_agg('gallery/' || n) from generate_series(1, 20) n$$, '사진은 스무 장까지 된다');
select throws_ok($$insert into public.gallery_posts (category, taken_on, photo_paths)
  select '경기', '2026-12-01', array_agg('gallery/' || n) from generate_series(1, 21) n$$, '23514', null, '스물한 장은 안 된다');
select throws_ok($$insert into public.gallery_posts (category, taken_on, photo_paths) values ('경기', '2026-12-01', '{}')$$,
  '23514', null, '사진 없는 게시물은 안 된다');
select throws_ok($$insert into public.gallery_posts (category, taken_on, photo_paths) values ('소풍', '2026-12-01', '{a}')$$,
  '23514', null, '정해진 분류만 쓸 수 있다');
select results_eq($$with r as (update public.gallery_posts set title = '고친 제목', photo_paths = '{gallery/2.jpg}'
  where title = '권한 시험' returning 1) select count(*)::int from r$$, array[1], '관리자는 게시물을 고친다');

-- 일반 회원
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$insert into public.gallery_posts (category, taken_on, photo_paths) values ('경기', '2026-12-01', '{a}')$$,
  '42501', null, '회원은 게시물을 올릴 수 없다');
select results_eq($$with r as (update public.gallery_posts set title = 'x' returning 1) select count(*)::int from r$$,
  array[0], '회원은 게시물을 고칠 수 없다');
select results_eq($$with r as (delete from public.gallery_posts returning 1) select count(*)::int from r$$,
  array[0], '회원은 게시물을 지울 수 없다');

-- 로그인하지 않은 사람
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select ok(exists (select from public.gallery_posts where title = '고친 제목'), '방문자는 게시물을 본다');
select throws_ok($$insert into public.gallery_posts (category, taken_on, photo_paths) values ('경기', '2026-12-01', '{a}')$$,
  '42501', null, '방문자는 게시물을 올릴 수 없다');
select throws_ok($$update public.gallery_posts set title = 'x'$$, '42501', null, '방문자는 게시물을 고칠 수 없다');
select throws_ok('delete from public.gallery_posts', '42501', null, '방문자는 게시물을 지울 수 없다');

reset role;
select * from finish();
rollback;
