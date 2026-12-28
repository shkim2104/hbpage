-- 회원과 관리자: 관리자가 홈페이지에서 회원에게 관리자 권한을 주고 뺀다.
-- admins 표는 여전히 직접 고칠 수 없고, 아래 함수가 부른 사람을 확인한 뒤에만 바꾼다.

-- 회원 목록 --------------------------------------------------------------------
-- 이메일과 마지막 로그인은 auth.users에만 있어 함수로 읽는다. 메일 확인을 마친 계정만 나온다.
create function public.list_members()
returns table (
  user_id uuid,
  name text,
  email text,
  joined_at timestamptz,
  last_login_at timestamptz,
  is_admin boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'forbidden';
  end if;
  return query
    select u.id, m.name, u.email::text, u.created_at, u.last_sign_in_at, a.user_id is not null
    from auth.users u
    left join public.members m on m.user_id = u.id
    left join public.admins a on a.user_id = u.id
    where u.email_confirmed_at is not null or a.user_id is not null
    order by u.created_at desc, u.id;
end;
$$;

revoke all on function public.list_members() from public, anon, authenticated;
grant execute on function public.list_members() to authenticated;

-- 권한 주고 빼기 -----------------------------------------------------------------
-- 실패하면 message에 아래 코드 중 하나를 담아 오류를 낸다:
-- forbidden, member_not_found, last_admin
create function public.set_admin(p_user_id uuid, p_is_admin boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 두 관리자가 동시에 서로를 빼도 한 명은 남도록 차례로 처리한다.
  lock table public.admins in share row exclusive mode;

  if not (select private.is_admin()) then
    raise exception 'forbidden';
  end if;

  if p_is_admin then
    insert into public.admins (user_id)
    select id from auth.users where id = p_user_id and email_confirmed_at is not null
    on conflict (user_id) do nothing;
    if not exists (select 1 from public.admins where user_id = p_user_id) then
      raise exception 'member_not_found';
    end if;
  elsif p_is_admin is false then
    if not exists (select 1 from public.admins where user_id <> p_user_id) then
      raise exception 'last_admin';
    end if;
    delete from public.admins where user_id = p_user_id;
  end if;
end;
$$;

revoke all on function public.set_admin(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_admin(uuid, boolean) to authenticated;
