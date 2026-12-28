-- 공지와 배너: 공지 글 한 줄이 공지사항 목록, 공지 상세, 메인 배너에 함께 쓰인다.
--
-- 흐름
--   1. 관리자가 /admin/notices에서 글을 저장하면 notices 표에 한 줄이 생기거나 바뀐다.
--   2. 사진 파일은 Storage의 photos 버킷에, 그 위치(예: notices/….jpg)는 photo_path에 저장한다.
--   3. 방문자 화면은 로그인하지 않은 권한(anon)으로 읽는다. RLS 때문에 올린 글(is_published)만 보인다.
--
-- 문제가 생기면
--   "row-level security" 오류: 로그인이 풀렸거나 admins 표에 없는 계정이다.
--   "check constraint" 오류: 오류에 나온 이름의 칸이 아래 check 조건에 맞지 않는다.

create table public.notices (
  -- 주소(/notice/번호)에 쓰는 번호. DB가 매기며, 지운 글의 번호는 다시 쓰지 않는다.
  id bigint generated always as identity primary key,
  category text not null check (category in ('공지', '모집', '경기', '이벤트')),
  title text not null check (title = btrim(title) and char_length(title) between 1 and 100),
  -- 본문은 글자 그대로 저장한다. 소제목과 표로 바꾸는 규칙은 lib/notice-body.ts에 있다.
  body text not null default '' check (char_length(body) <= 20000),
  -- 화면에 보이는 날짜. 목록은 이 날짜가 최근인 순서로 나온다.
  notice_date date not null default (now() at time zone 'Asia/Seoul')::date,
  -- photos 버킷 안의 위치. 사진이 없으면 null
  photo_path text check (photo_path ~ '^notices/[0-9a-f-]{36}\.jpg$'),
  -- false는 임시 저장. 관리자에게만 보인다.
  is_published boolean not null default false,
  is_pinned boolean not null default false,
  -- 글 아래에 지원하기 버튼을 넣는다. 실제로는 모집을 받는 동안에만 보인다.
  show_apply boolean not null default false,

  -- 메인 배너
  in_banner boolean not null default false,
  -- 배너 제목 아래에 나오는 짧은 글. 예: 모집 기간 3월 2일 ~ 3월 9일
  banner_text text not null default '' check (char_length(banner_text) <= 60),
  -- 이날까지 배너에 나온다(한국 날짜). null이면 직접 끌 때까지 나온다.
  banner_until date,
  -- 작을수록 앞에 나온다. 0은 순서를 정한 적 없는 새 배너라서 맨 앞에 온다.
  banner_position integer not null default 0 check (banner_position >= 0),
  created_at timestamptz not null default now()
);

-- 접근 권한 --------------------------------------------------------------------
-- 권한은 두 겹이다. grant가 "이 표에 무엇을 할 수 있는지", policy가 "어떤 줄에 할 수 있는지"를 정한다.
alter table public.notices enable row level security;
revoke all on public.notices from anon, authenticated;
grant select on public.notices to anon, authenticated;
grant insert, update, delete on public.notices to authenticated;

create policy "올린 공지는 누구나 조회" on public.notices
  for select to anon, authenticated using (is_published);
create policy "임원진은 공지를 관리" on public.notices
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- 배너 순서 --------------------------------------------------------------------
-- 원하는 순서대로 늘어놓은 공지 번호를 받아 1, 2, 3…을 한 번에 매긴다.
-- 하나씩 고치다 중간에 끊기면 순서가 섞이므로 함수 하나로 묶었다.
-- security invoker라 부른 사람의 권한으로 실행되고, 임원진이 아니면 위의 RLS 때문에 한 줄도 바뀌지 않는다.
create function public.set_banner_order(p_ids bigint[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.notices n
  set banner_position = o.position
  from unnest(p_ids) with ordinality as o (id, position)
  where n.id = o.id;
$$;

revoke all on function public.set_banner_order(bigint[]) from public, anon, authenticated;
grant execute on function public.set_banner_order(bigint[]) to authenticated;

-- 사진 보관함 --------------------------------------------------------------------
-- public 버킷이라 주소를 아는 사람은 로그인 없이 사진을 볼 수 있다. 개인정보가 담긴 파일은 넣지 않는다.
-- 브라우저가 올리기 전에 JPG로 바꾸고 크기를 줄이므로(lib/resize-image.ts) JPG만, 3MB까지만 받는다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 3145728, array['image/jpeg']);

-- 지우려면 조회 권한도 있어야 한다. 같은 이름으로 덮어쓰지 않으므로 update 권한은 주지 않는다.
create policy "임원진은 사진을 조회" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
create policy "임원진은 사진을 추가" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and (select private.is_admin()));
create policy "임원진은 사진을 삭제" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
