-- Rollback helper for 202607220002_auth_confirmation_profile_provisioning.sql.
-- Review before use. This restores authenticated profile inserts for the older prototype flow.

begin;

grant insert on table public.pp_accounts to authenticated;

drop policy if exists "Authenticated users can insert own account" on public.pp_accounts;
create policy "Authenticated users can insert own account" on public.pp_accounts
  for insert to authenticated
  with check (id = auth.uid() and role in ('owner', 'agent'));

create or replace function public.pp_create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.pp_accounts (id, email, role, name, agency)
  values (
    new.id,
    coalesce(new.email, ''),
    case when new.raw_user_meta_data ->> 'role' in ('owner', 'agent') then new.raw_user_meta_data ->> 'role' else 'owner' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(coalesce(new.email, 'Private Pitch user'), '@', 1)),
    nullif(new.raw_user_meta_data ->> 'agency', '')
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

commit;
