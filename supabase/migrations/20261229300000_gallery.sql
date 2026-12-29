-- 갤러리: 관리자가 올린 활동 사진이 "갤러리"에 나온다.
--
-- 흐름
--   1. 관리자가 /admin/gallery에서 사진을 여러 장 고르면 브라우저가 한 장씩 줄여서 보낸다.
--   2. 사진 파일은 Storage의 photos 버킷에, 그 위치(예: gallery/….jpg)와 분류, 날짜는 이 표에 저장한다.
--   3. 올리기 전마다 photo_usage()로 보관함이 얼마나 찼는지 보고, 무료 한도에 가까우면 받지 않는다.
--      멈추는 기준은 lib/photos.ts의 STOP_BYTES에 있다.
--
-- 문제가 생기면
--   "row-level security" 오류: 로그인이 풀렸거나 admins 표에 없는 계정이다.
--   "check constraint" 오류: 오류에 나온 이름의 조건에 맞지 않는 값이다.

create table public.gallery_photos (
  id bigint generated always as identity primary key,
  category text not null check (category in ('정기 모임', '평일 연습', '총회', '경기')),
  -- 적지 않았으면 빈 글자. 화면에는 분류 이름이 대신 나온다.
  title text not null default '' check (title = btrim(title) and char_length(title) <= 50),
  taken_on date not null,
  -- photos 버킷 안의 위치
  photo_path text not null unique,
  created_at timestamptz not null default now()
);

-- 접근 권한 --------------------------------------------------------------------
-- 올리면 바로 공개된다. 올리고 지우는 것은 임원진만 할 수 있다.
alter table public.gallery_photos enable row level security;
revoke all on public.gallery_photos from anon, authenticated;
grant select on public.gallery_photos to anon, authenticated;
grant insert, delete on public.gallery_photos to authenticated;

create policy "갤러리는 누구나 조회" on public.gallery_photos
  for select to anon, authenticated using (true);
create policy "임원진은 갤러리에 추가" on public.gallery_photos
  for insert to authenticated with check ((select private.is_admin()));
create policy "임원진은 갤러리에서 삭제" on public.gallery_photos
  for delete to authenticated using ((select private.is_admin()));

-- 사진 보관함이 쓰는 용량(바이트). 공지와 선수 사진까지 모두 더한다.
-- security invoker라서 부른 사람이 볼 수 있는 파일만 더한다. 임원진이 아니면 0이 나온다.
create function public.photo_usage()
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(sum((metadata ->> 'size')::bigint), 0)::bigint
  from storage.objects
  where bucket_id = 'photos';
$$;

revoke all on function public.photo_usage() from public, anon, authenticated;
grant execute on function public.photo_usage() to authenticated;
