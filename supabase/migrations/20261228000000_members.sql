-- 회원가입: 회원 정보, 본인 탈퇴, 보관 기간이 지난 개인정보 삭제
-- 비밀번호와 이메일은 Supabase Auth(auth.users)만 가지고, 여기에는 이름과 동의 기록만 둔다.

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 50),
  -- 동의한 개인정보 처리방침의 시행일(lib/privacy.ts)
  privacy_version text not null check (privacy_version ~ '^\d{4}-\d{2}-\d{2}$'),
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;

create policy "회원은 본인 정보만 조회" on public.members
  for select to authenticated using (user_id = (select auth.uid()));
create policy "임원진은 회원 목록을 조회" on public.members
  for select to authenticated using ((select private.is_admin()));

-- 가입하면 회원 정보를 만든다. Supabase 화면에서 직접 만든 계정은 이름이 없으므로 건너뛴다.
-- 이름이나 동의 기록이 잘못되면 오류가 나고 계정도 만들어지지 않는다.
create function private.create_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.raw_user_meta_data ? 'name' then
    insert into public.members (user_id, name, privacy_version)
    values (
      new.id,
      btrim(new.raw_user_meta_data ->> 'name'),
      new.raw_user_meta_data ->> 'privacy_version'
    );
  end if;
  return new;
end;
$$;

revoke all on function private.create_member() from public;

create trigger create_member
  after insert on auth.users
  for each row execute function private.create_member();

-- 본인 탈퇴 -------------------------------------------------------------------
-- 계정을 지우면 회원 정보와 로그인 기록도 함께 지워진다.
-- 관리자가 모두 사라지지 않도록 임원진은 스스로 탈퇴할 수 없다: admin_account
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select private.is_admin()) then
    raise exception 'admin_account';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- 보관 기간이 지난 개인정보 삭제 ---------------------------------------------------
-- 밖에서 부를 수 있던 함수를 없애고 DB 안의 예약 작업(pg_cron)이 매일 03시(한국 시각)에 지운다.
drop function public.purge_expired_applications();

create function private.purge_expired_data()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.applications a
  using public.recruitments r
  where r.id = a.recruitment_id
    and now() > r.closes_at + make_interval(days => r.retention_days);

  -- 하루가 지나도록 메일 확인을 마치지 않은 가입
  delete from auth.users u
  using public.members m
  where m.user_id = u.id
    and u.email_confirmed_at is null
    and u.created_at < now() - interval '1 day'
    and not exists (select 1 from public.admins a where a.user_id = u.id);
$$;

revoke all on function private.purge_expired_data() from public;

create extension if not exists pg_cron;
select cron.schedule('purge-expired-data', '0 18 * * *', 'select private.purge_expired_data()');
