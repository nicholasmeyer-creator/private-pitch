-- Private Pitch production security remediation.
-- Apply to a local Supabase database first, review the audit output, then apply to hosted.

begin;

create extension if not exists "unaccent";
create extension if not exists "pg_trgm";

alter table if exists public.pp_accounts enable row level security;
alter table if exists public.pp_suburbs enable row level security;
alter table if exists public.pp_listings enable row level security;
alter table if exists public.pp_proposals enable row level security;
alter table if exists public.pp_notifications enable row level security;
alter table if exists public.pp_proposal_events enable row level security;

do $$
begin
  if to_regclass('public.pp_valuation_estimates') is not null then
    execute 'alter table public.pp_valuation_estimates enable row level security';
  end if;

  if to_regclass('public.pp_valuation_rates') is not null then
    execute 'alter table public.pp_valuation_rates enable row level security';
  end if;
end $$;

revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate, references, trigger on tables from anon, authenticated;

revoke all on table public.pp_accounts from anon;
revoke all on table public.pp_notifications from anon;
revoke all on table public.pp_proposal_events from anon;
revoke all on table public.pp_proposals from anon;
revoke all on table public.pp_listings from anon;

do $$
begin
  if to_regclass('public.pp_valuation_estimates') is not null then
    execute 'revoke all on table public.pp_valuation_estimates from anon, authenticated';
  end if;

  if to_regclass('public.pp_valuation_rates') is not null then
    execute 'revoke all on table public.pp_valuation_rates from anon, authenticated';
  end if;
end $$;

revoke all on table public.pp_accounts from authenticated;
revoke all on table public.pp_notifications from authenticated;
revoke all on table public.pp_proposal_events from authenticated;
revoke all on table public.pp_proposals from authenticated;
revoke all on table public.pp_listings from authenticated;
revoke all on table public.pp_suburbs from authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.pp_suburbs to anon, authenticated;
grant select, insert on table public.pp_accounts to authenticated;
grant update (email, name, agency, onboarding_complete) on table public.pp_accounts to authenticated;
grant select, insert on table public.pp_listings to authenticated;
grant update (suburb_id, suburb, property_type, size, price_range, timing, note, lat, lng, anonymous_pin_generated_at, anonymous_pin_version, anonymous_pin_strategy, status) on table public.pp_listings to authenticated;
grant select, insert on table public.pp_proposals to authenticated;
grant select on table public.pp_notifications to authenticated;
grant update (read_at) on table public.pp_notifications to authenticated;
grant select on table public.pp_proposal_events to authenticated;

create or replace function public.pp_current_account_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.pp_accounts where id = auth.uid();
$$;

create or replace function public.pp_listing_is_active(listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.pp_listings
    where id = listing_id
      and status = 'active'
  );
$$;

create or replace function public.pp_can_access_proposal(proposal_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.pp_proposals p
    join public.pp_listings l on l.id = p.listing_id
    where p.id = proposal_id
      and (
        p.agent_account_id = auth.uid()
        or l.owner_account_id = auth.uid()
        or public.pp_current_account_role() = 'admin'
      )
  );
$$;

create or replace function public.pp_prevent_account_identity_or_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Account id cannot be changed';
  end if;

  if new.role is distinct from old.role and public.pp_current_account_role() <> 'admin' then
    raise exception 'Account role cannot be changed by this user';
  end if;

  return new;
end;
$$;

drop trigger if exists pp_accounts_prevent_identity_role_change on public.pp_accounts;
create trigger pp_accounts_prevent_identity_role_change
before update on public.pp_accounts
for each row execute function public.pp_prevent_account_identity_or_role_change();

create or replace function public.pp_prevent_listing_owner_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_account_id is distinct from old.owner_account_id then
    raise exception 'Listing owner cannot be changed';
  end if;

  return new;
end;
$$;

drop trigger if exists pp_listings_prevent_owner_change on public.pp_listings;
create trigger pp_listings_prevent_owner_change
before update on public.pp_listings
for each row execute function public.pp_prevent_listing_owner_change();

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

drop policy if exists "Public can read active suburbs" on public.pp_suburbs;
drop policy if exists "Anon can read active suburbs" on public.pp_suburbs;
drop policy if exists "Authenticated can read active suburbs" on public.pp_suburbs;
create policy "Anon can read active suburbs" on public.pp_suburbs
  for select to anon
  using (active = true);
create policy "Authenticated can read active suburbs" on public.pp_suburbs
  for select to authenticated
  using (active = true);

drop policy if exists "Users can read own account" on public.pp_accounts;
drop policy if exists "Users can update own account" on public.pp_accounts;
drop policy if exists "Users can insert own account" on public.pp_accounts;
drop policy if exists "Authenticated users can read own account" on public.pp_accounts;
drop policy if exists "Authenticated users can insert own account" on public.pp_accounts;
drop policy if exists "Authenticated users can update own account" on public.pp_accounts;
create policy "Authenticated users can read own account" on public.pp_accounts
  for select to authenticated
  using (id = auth.uid());
create policy "Authenticated users can insert own account" on public.pp_accounts
  for insert to authenticated
  with check (id = auth.uid() and role in ('owner', 'agent'));
create policy "Authenticated users can update own account" on public.pp_accounts
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.pp_current_account_role());

drop policy if exists "Agents can read anonymous active listings" on public.pp_listings;
drop policy if exists "Owners can create own listings" on public.pp_listings;
drop policy if exists "Owners can update own listings" on public.pp_listings;
drop policy if exists "Owners can read own listings" on public.pp_listings;
drop policy if exists "Owners can insert own listings" on public.pp_listings;
drop policy if exists "Owners can update own listings scoped" on public.pp_listings;
create policy "Owners can read own listings" on public.pp_listings
  for select to authenticated
  using (owner_account_id = auth.uid() or public.pp_current_account_role() = 'admin');
create policy "Owners can insert own listings" on public.pp_listings
  for insert to authenticated
  with check (owner_account_id = auth.uid() and public.pp_current_account_role() in ('owner', 'admin'));
create policy "Owners can update own listings scoped" on public.pp_listings
  for update to authenticated
  using (owner_account_id = auth.uid() or public.pp_current_account_role() = 'admin')
  with check (owner_account_id = auth.uid() or public.pp_current_account_role() = 'admin');

drop policy if exists "Proposal participants can read proposals" on public.pp_proposals;
drop policy if exists "Agents can create proposals" on public.pp_proposals;
drop policy if exists "Owners and agents can update proposals" on public.pp_proposals;
drop policy if exists "Proposal participants can read proposals scoped" on public.pp_proposals;
drop policy if exists "Agents can insert own proposals" on public.pp_proposals;
create policy "Proposal participants can read proposals scoped" on public.pp_proposals
  for select to authenticated
  using (
    agent_account_id = auth.uid()
    or exists (
      select 1
      from public.pp_listings
      where pp_listings.id = pp_proposals.listing_id
      and pp_listings.owner_account_id = auth.uid()
    )
    or public.pp_current_account_role() = 'admin'
  );
create policy "Agents can insert own proposals" on public.pp_proposals
  for insert to authenticated
  with check (
    agent_account_id = auth.uid()
    and public.pp_current_account_role() in ('agent', 'admin')
    and public.pp_listing_is_active(listing_id)
  );

drop policy if exists "Users can read own notifications" on public.pp_notifications;
drop policy if exists "Users can update own notifications" on public.pp_notifications;
drop policy if exists "Users can read own notifications scoped" on public.pp_notifications;
drop policy if exists "Users can mark own notifications read" on public.pp_notifications;
create policy "Users can read own notifications scoped" on public.pp_notifications
  for select to authenticated
  using (account_id = auth.uid());
create policy "Users can mark own notifications read" on public.pp_notifications
  for update to authenticated
  using (account_id = auth.uid())
  with check (account_id = auth.uid());

drop policy if exists "Proposal participants can read proposal events" on public.pp_proposal_events;
drop policy if exists "Proposal participants can create proposal events" on public.pp_proposal_events;
drop policy if exists "Proposal participants can read proposal events scoped" on public.pp_proposal_events;
create policy "Proposal participants can read proposal events scoped" on public.pp_proposal_events
  for select to authenticated
  using (
    actor_account_id = auth.uid()
    or public.pp_can_access_proposal(proposal_id)
  );

create or replace function public.pp_public_listings(result_limit integer default 24)
returns table (
  id uuid,
  suburb text,
  suburb_id text,
  property_type text,
  size text,
  price_range text,
  timing text,
  lat double precision,
  lng double precision,
  proposal_count bigint,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    l.id,
    l.suburb,
    l.suburb_id,
    l.property_type,
    l.size,
    l.price_range,
    l.timing,
    l.lat,
    l.lng,
    count(p.id) as proposal_count,
    l.created_at
  from public.pp_listings l
  left join public.pp_proposals p on p.listing_id = l.id
  where l.status = 'active'
  group by l.id
  order by l.created_at desc
  limit least(greatest(result_limit, 1), 50);
$$;

create or replace function public.pp_agent_listings(search_suburb text default null, result_limit integer default 60)
returns table (
  id uuid,
  suburb text,
  suburb_id text,
  property_type text,
  size text,
  price_range text,
  timing text,
  public_note text,
  lat double precision,
  lng double precision,
  proposal_count bigint,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    l.id,
    l.suburb,
    l.suburb_id,
    l.property_type,
    l.size,
    l.price_range,
    l.timing,
    l.note as public_note,
    l.lat,
    l.lng,
    count(p.id) as proposal_count,
    l.created_at
  from public.pp_listings l
  left join public.pp_proposals p on p.listing_id = l.id
  where
    l.status = 'active'
    and public.pp_current_account_role() in ('agent', 'admin')
    and (search_suburb is null or public.pp_normalize_search(l.suburb) like '%' || public.pp_normalize_search(search_suburb) || '%')
  group by l.id
  order by l.created_at desc
  limit least(greatest(result_limit, 1), 100);
$$;

create or replace function public.pp_transition_proposal_status(proposal_id uuid, next_status text)
returns table (
  id uuid,
  listing_id uuid,
  agent_name text,
  agency text,
  status text,
  pitch text,
  commission text,
  marketing_plan text,
  experience text,
  timeline text,
  valuation text,
  viewed_at timestamptz,
  shortlisted_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  contact_shared_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_role text;
  owns_listing boolean;
  owns_proposal boolean;
  event_name text;
begin
  if next_status not in ('Accepted', 'Contact shared', 'Declined', 'Shortlisted', 'Viewed', 'Withdrawn') then
    raise exception 'Unsupported proposal status';
  end if;

  select public.pp_current_account_role() into current_role;

  select
    exists (
      select 1
      from public.pp_proposals p
      join public.pp_listings l on l.id = p.listing_id
      where p.id = proposal_id and l.owner_account_id = auth.uid()
    ),
    exists (
      select 1
      from public.pp_proposals p
      where p.id = proposal_id and p.agent_account_id = auth.uid()
    )
  into owns_listing, owns_proposal;

  if next_status = 'Withdrawn' then
    if not owns_proposal and current_role <> 'admin' then
      raise exception 'Only the proposing agent can withdraw this proposal';
    end if;
  elsif not owns_listing and current_role <> 'admin' then
    raise exception 'Only the listing owner can change this proposal status';
  end if;

  update public.pp_proposals p
  set
    status = next_status,
    viewed_at = case when next_status = 'Viewed' then now() else p.viewed_at end,
    shortlisted_at = case when next_status = 'Shortlisted' then now() when next_status = 'Viewed' then null else p.shortlisted_at end,
    accepted_at = case when next_status in ('Accepted', 'Contact shared') then now() else p.accepted_at end,
    declined_at = case when next_status = 'Declined' then now() else p.declined_at end,
    withdrawn_at = case when next_status = 'Withdrawn' then now() else p.withdrawn_at end,
    contact_shared_at = case when next_status = 'Contact shared' then now() else p.contact_shared_at end,
    updated_at = now()
  where p.id = proposal_id;

  if not found then
    raise exception 'Proposal not found';
  end if;

  event_name := 'proposal_' || replace(lower(next_status), ' ', '_');
  insert into public.pp_proposal_events (proposal_id, actor_account_id, event_type, metadata)
  values (proposal_id, auth.uid(), event_name, jsonb_build_object('status', next_status));

  return query
  select
    p.id,
    p.listing_id,
    p.agent_name,
    p.agency,
    p.status,
    p.pitch,
    p.commission,
    p.marketing_plan,
    p.experience,
    p.timeline,
    p.valuation,
    p.viewed_at,
    p.shortlisted_at,
    p.accepted_at,
    p.declined_at,
    p.contact_shared_at,
    p.created_at
  from public.pp_proposals p
  where p.id = proposal_id;
end;
$$;

revoke execute on function public.pp_current_account_role() from public, anon, authenticated;
revoke execute on function public.pp_listing_is_active(uuid) from public, anon, authenticated;
revoke execute on function public.pp_can_access_proposal(uuid) from public, anon, authenticated;
revoke execute on function public.pp_prevent_account_identity_or_role_change() from public, anon, authenticated;
revoke execute on function public.pp_prevent_listing_owner_change() from public, anon, authenticated;
revoke execute on function public.pp_create_profile_for_new_user() from public, anon, authenticated;
revoke execute on function public.pp_public_listings(integer) from public, anon, authenticated;
revoke execute on function public.pp_agent_listings(text, integer) from public, anon, authenticated;
revoke execute on function public.pp_transition_proposal_status(uuid, text) from public, anon, authenticated;

grant execute on function public.pp_search_suburbs(text, integer) to anon, authenticated;
grant execute on function public.pp_current_account_role() to authenticated;
grant execute on function public.pp_listing_is_active(uuid) to authenticated;
grant execute on function public.pp_can_access_proposal(uuid) to authenticated;
grant execute on function public.pp_public_listings(integer) to anon, authenticated;
grant execute on function public.pp_agent_listings(text, integer) to authenticated;
grant execute on function public.pp_transition_proposal_status(uuid, text) to authenticated;

commit;
