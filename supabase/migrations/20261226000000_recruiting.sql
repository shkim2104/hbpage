-- 신입부원 모집: 모집 공고, 지원서, 임원진 권한
-- 지원자는 로그인하지 않고 submit_application() 함수로만 지원서를 넣는다.
-- 지원서를 읽고 고칠 수 있는 것은 admins 표에 등록된 임원진뿐이다.

create schema if not exists private;

-- 임원진 --------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

grant usage on schema private to authenticated;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- 모집 공고 ------------------------------------------------------------------
create table public.recruitments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '' check (char_length(description) <= 5000),
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  -- 모집이 끝난 뒤 지원서를 보관하는 날수. 지원자에게 그대로 안내된다.
  retention_days integer not null default 90 check (retention_days between 1 and 365),
  -- [{ "id": "...", "label": "...", "type": "short|long|select", "required": true, "options": ["..."] }]
  questions jsonb not null default '[]' check (jsonb_typeof(questions) = 'array'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (closes_at > opens_at)
);

-- 지원서 ---------------------------------------------------------------------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  recruitment_id uuid not null references public.recruitments (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 50),
  student_id text not null check (student_id ~ '^[0-9]{8}$'),
  phone text not null check (phone ~ '^01[0-9]-[0-9]{3,4}-[0-9]{4}$'),
  email text not null check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  -- 제출 당시의 질문 문구까지 함께 남긴다: [{ "id", "label", "value" }]
  answers jsonb not null default '[]',
  status text not null default 'received' check (status in ('received', 'hold', 'accepted', 'rejected')),
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (recruitment_id, student_id)
);

-- 접근 권한 ------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.recruitments enable row level security;
alter table public.applications enable row level security;

revoke all on public.admins, public.recruitments, public.applications from anon, authenticated;
grant select on public.admins to authenticated;
grant select on public.recruitments to anon, authenticated;
grant insert, update, delete on public.recruitments to authenticated;
grant select, delete on public.applications to authenticated;
grant update (status) on public.applications to authenticated;

create policy "본인이 임원진인지 확인" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy "공개된 모집은 누구나 조회" on public.recruitments
  for select to anon, authenticated using (is_published);
create policy "임원진은 모집을 관리" on public.recruitments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "임원진은 지원서를 조회" on public.applications
  for select to authenticated using ((select private.is_admin()));
create policy "임원진은 심사 결과를 수정" on public.applications
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "임원진은 지원서를 삭제" on public.applications
  for delete to authenticated using ((select private.is_admin()));

-- 지원서 제출 ----------------------------------------------------------------
-- 실패하면 message에 아래 코드 중 하나를 담아 오류를 낸다:
-- closed, consent_required, invalid_input, answer_required, already_applied
create function public.submit_application(
  p_recruitment_id uuid,
  p_name text,
  p_student_id text,
  p_phone text,
  p_email text,
  p_answers jsonb, -- { "질문 id": "답변" }
  p_consent boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_questions jsonb;
  v_question jsonb;
  v_value text;
  v_answers jsonb := '[]';
  v_digits text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  select questions into v_questions
  from public.recruitments
  where id = p_recruitment_id and is_published and now() >= opens_at and now() < closes_at;
  if not found then
    raise exception 'closed';
  end if;

  if p_consent is not true then
    raise exception 'consent_required';
  end if;

  for v_question in select value from jsonb_array_elements(v_questions) loop
    v_value := btrim(coalesce(p_answers ->> (v_question ->> 'id'), ''));
    if v_value = '' and (v_question ->> 'required')::boolean then
      raise exception 'answer_required';
    end if;
    if char_length(v_value) > 2000 then
      raise exception 'invalid_input';
    end if;
    if v_value <> '' and v_question ->> 'type' = 'select'
       and not (v_question -> 'options') ? v_value then
      raise exception 'invalid_input';
    end if;
    v_answers := v_answers || jsonb_build_object(
      'id', v_question ->> 'id', 'label', v_question ->> 'label', 'value', v_value);
  end loop;

  insert into public.applications (recruitment_id, name, student_id, phone, email, answers)
  values (
    p_recruitment_id,
    btrim(p_name),
    btrim(p_student_id),
    regexp_replace(v_digits, '^(\d{3})(\d{3,4})(\d{4})$', '\1-\2-\3'),
    lower(btrim(p_email)),
    v_answers
  );
exception
  when unique_violation then
    raise exception 'already_applied';
  when check_violation or not_null_violation then
    raise exception 'invalid_input';
end;
$$;

revoke all on function public.submit_application from public, anon, authenticated;
grant execute on function public.submit_application to anon, authenticated;

-- 보관 기간이 지난 지원서 삭제 ---------------------------------------------------
-- 매일 /api/cron 이 부른다. 기간이 지난 것만 지우므로 누가 불러도 결과가 같다.
create function public.purge_expired_applications()
returns integer
language sql
security definer
set search_path = ''
as $$
  with deleted as (
    delete from public.applications a
    using public.recruitments r
    where r.id = a.recruitment_id
      and now() > r.closes_at + make_interval(days => r.retention_days)
    returning 1
  )
  select count(*)::integer from deleted;
$$;

revoke all on function public.purge_expired_applications from public, anon, authenticated;
grant execute on function public.purge_expired_applications to anon;
