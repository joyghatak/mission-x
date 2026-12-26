-- Mission X: invitation-only owner access.
-- Existing student accounts are never promoted by this migration.

begin;

create table if not exists private.owner_email_invites (
  email text primary key,
  created_at timestamptz not null default now(),
  consumed_at timestamptz,
  consumed_user_id uuid references auth.users(id) on delete set null,
  constraint owner_email_invites_normalized_ck
    check (email = lower(btrim(email)) and email <> '')
);

alter table private.owner_email_invites enable row level security;
revoke all on table private.owner_email_invites from public, anon, authenticated, service_role;

-- Called only by the local provisioning script using a server-side Supabase secret/service key.
create or replace function public.prepare_owner_email_invite(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Service role required';
  end if;

  if v_email = '' or v_email !~ '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$' then
    raise exception 'A valid email address is required';
  end if;

  if exists (
    select 1
    from auth.users u
    join public.user_roles r on r.user_id = u.id
    where lower(u.email) = v_email
      and r.role = 'student'::public.app_role
  ) then
    raise exception 'This email already has the student role. Provide a different email.';
  end if;

  if exists (select 1 from auth.users u where lower(u.email) = v_email) then
    raise exception 'This email already has a Supabase Auth account; handle it as an existing account.';
  end if;

  insert into private.owner_email_invites (email, created_at, consumed_at, consumed_user_id)
  values (v_email, now(), null, null)
  on conflict (email) do update
    set created_at = excluded.created_at,
        consumed_at = null,
        consumed_user_id = null;
end;
$$;

revoke all on function public.prepare_owner_email_invite(text) from public, anon, authenticated;
grant execute on function public.prepare_owner_email_invite(text) to service_role;

create or replace function public.cancel_owner_email_invite(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Service role required';
  end if;

  delete from private.owner_email_invites
  where email = v_email and consumed_at is null;
end;
$$;

revoke all on function public.cancel_owner_email_invite(text) from public, anon, authenticated;
grant execute on function public.cancel_owner_email_invite(text) to service_role;

-- New accounts on the owner allowlist receive ONLY the owner role.
-- Everyone else continues to receive the default student role.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(new.email, '')));
  v_owner_invite_pending boolean := false;
begin
  insert into public.profiles (id, display_name, phone, phone_verified_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    new.phone,
    new.phone_confirmed_at
  )
  on conflict (id) do nothing;

  if v_email <> '' then
    select true
      into v_owner_invite_pending
    from private.owner_email_invites i
    where i.email = v_email
      and i.consumed_at is null
    for update;
  end if;

  if coalesce(v_owner_invite_pending, false) then
    insert into public.user_roles (user_id, role)
    values (new.id, 'owner'::public.app_role)
    on conflict do nothing;

    update private.owner_email_invites
    set consumed_at = now(), consumed_user_id = new.id
    where email = v_email and consumed_at is null;
  else
    insert into public.user_roles (user_id, role)
    values (new.id, 'student'::public.app_role)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

-- Disable the old self-service owner escalation function.
create or replace function public.request_owner_role()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'Owner access is invitation-only. Contact a Mission X administrator.';
end;
$$;

revoke all on function public.request_owner_role() from public, anon, authenticated;

grant usage on schema public to service_role;

grant select, insert
on public.user_roles
to service_role;

commit;
