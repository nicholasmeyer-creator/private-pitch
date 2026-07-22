-- Private Pitch auth confirmation and secure profile provisioning hardening.
-- Run after 202607220001_harden_public_access.sql.

begin;

create or replace function public.pp_create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  requested_name text;
  requested_agency text;
begin
  requested_role := case
    when new.raw_user_meta_data ->> 'role' in ('owner', 'agent') then new.raw_user_meta_data ->> 'role'
    else 'owner'
  end;

  requested_name := left(
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(coalesce(new.email, 'Private Pitch user'), '@', 1)),
    120
  );

  requested_agency := case
    when requested_role = 'agent' then left(nullif(trim(new.raw_user_meta_data ->> 'agency'), ''), 160)
    else null
  end;

  insert into public.pp_accounts (id, email, role, name, agency, onboarding_complete)
  values (
    new.id,
    coalesce(new.email, ''),
    requested_role,
    requested_name,
    requested_agency,
    false
  )
  on conflict (id) do update set
    email = excluded.email,
    name = excluded.name,
    agency = excluded.agency,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists pp_auth_user_created on auth.users;
create trigger pp_auth_user_created
after insert on auth.users
for each row execute function public.pp_create_profile_for_new_user();

revoke execute on function public.pp_create_profile_for_new_user() from public, anon, authenticated;

revoke insert on table public.pp_accounts from authenticated;

drop policy if exists "Users can insert own account" on public.pp_accounts;
drop policy if exists "Authenticated users can insert own account" on public.pp_accounts;

drop policy if exists "Authenticated users can read own account" on public.pp_accounts;
drop policy if exists "Authenticated users can update own account" on public.pp_accounts;
create policy "Authenticated users can read own account" on public.pp_accounts
  for select to authenticated
  using (id = auth.uid());
create policy "Authenticated users can update own account" on public.pp_accounts
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.pp_current_account_role());

-- Repair path for users created before this trigger was active. This insert is
-- intentionally idempotent and does not overwrite existing account roles.
insert into public.pp_accounts (id, email, role, name, agency, onboarding_complete)
select
  u.id,
  coalesce(u.email, ''),
  case when u.raw_user_meta_data ->> 'role' in ('owner', 'agent') then u.raw_user_meta_data ->> 'role' else 'owner' end,
  left(coalesce(nullif(trim(u.raw_user_meta_data ->> 'name'), ''), split_part(coalesce(u.email, 'Private Pitch user'), '@', 1)), 120),
  case
    when u.raw_user_meta_data ->> 'role' = 'agent' then left(nullif(trim(u.raw_user_meta_data ->> 'agency'), ''), 160)
    else null
  end,
  false
from auth.users u
where not exists (
  select 1
  from public.pp_accounts a
  where a.id = u.id
);

commit;
