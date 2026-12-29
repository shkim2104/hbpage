-- 갤러리 게시물: 인스타그램처럼 게시물 하나에 사진 1~20장과 제목, 내용을 함께 담는다.
--
-- 흐름
--   1. 관리자가 /admin/gallery에서 사진을 고르고 저장하면, 사진 파일은 Storage의 photos 버킷에 올라가고
--      그 위치(예: gallery/….jpg)를 보여 줄 순서대로 photo_paths에 적는다. 첫 번째가 대표 사진이다.
--   2. 수정하면 같은 줄의 글과 photo_paths를 한 번에 바꾼다. 사진과 글이 따로 저장되어 어긋나는 일이 없다.
--
-- 예전 표(gallery_photos)
--   사진 한 장이 한 줄이던 표다. 맨 아래에서 게시물로 옮긴 뒤에도 지우지 않는다.
--   새 화면을 배포하기 전까지 정식 홈페이지가 이 표를 읽기 때문이다. 배포한 뒤에는 아무 데서도 쓰지 않는다.
--
-- 문제가 생기면
--   "row-level security" 오류: 로그인이 풀렸거나 admins 표에 없는 계정이다.
--   "check constraint" 오류: 오류에 나온 이름의 조건에 맞지 않는 값이다.

create table public.gallery_posts (
  id bigint generated always as identity primary key,
  category text not null check (category in ('정기 모임', '평일 연습', '총회', '경기')),
  -- 적지 않았으면 빈 글자. 화면에는 분류 이름이 대신 나온다.
  title text not null default '' check (title = btrim(title) and char_length(title) <= 50),
  body text not null default '' check (char_length(body) <= 1000),
  taken_on date not null,
  photo_paths text[] not null,
  created_at timestamptz not null default now(),
  -- 장수를 바꾸려면 lib/content/types.ts의 MAX_POST_PHOTOS도 함께 바꾼다.
  constraint gallery_posts_photo_count
    check (cardinality(photo_paths) between 1 and 20 and array_position(photo_paths, null) is null)
);

-- 접근 권한 --------------------------------------------------------------------
-- 올리면 바로 공개된다. 올리고 고치고 지우는 것은 임원진만 할 수 있다.
alter table public.gallery_posts enable row level security;
revoke all on public.gallery_posts from anon, authenticated;
grant select on public.gallery_posts to anon, authenticated;
grant insert, update, delete on public.gallery_posts to authenticated;

create policy "갤러리 게시물은 누구나 조회" on public.gallery_posts
  for select to anon, authenticated using (true);
create policy "임원진은 갤러리 게시물을 추가" on public.gallery_posts
  for insert to authenticated with check ((select private.is_admin()));
create policy "임원진은 갤러리 게시물을 수정" on public.gallery_posts
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "임원진은 갤러리 게시물을 삭제" on public.gallery_posts
  for delete to authenticated using ((select private.is_admin()));

-- 이미 올린 사진 옮기기 -----------------------------------------------------------
-- 분류, 제목, 날짜가 모두 같은 사진은 한 번에 올린 것이므로 게시물 하나로 묶는다.
-- 스무 장이 넘으면 올린 순서대로 스무 장씩 나눈다. 사진 파일은 옮기지 않고 위치만 옮겨 적는다.
insert into public.gallery_posts (category, title, taken_on, photo_paths, created_at)
select category, title, taken_on, array_agg(photo_path order by id), min(created_at)
from (
  select *, (row_number() over (partition by category, title, taken_on order by id) - 1) / 20 as part
  from public.gallery_photos
) as photos
group by category, title, taken_on, part
order by min(id);
