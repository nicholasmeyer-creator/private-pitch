create extension if not exists "pgcrypto";
create extension if not exists "unaccent";
create extension if not exists "pg_trgm";

create table if not exists public.pp_accounts (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('owner', 'agent', 'admin')),
  name text not null,
  agency text,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pp_accounts drop column if exists password;
alter table public.pp_accounts add column if not exists onboarding_complete boolean not null default false;
alter table public.pp_accounts add column if not exists updated_at timestamptz not null default now();
alter table public.pp_accounts drop constraint if exists pp_accounts_role_check;
alter table public.pp_accounts add constraint pp_accounts_role_check check (role in ('owner', 'agent', 'admin'));

create table if not exists public.pp_suburbs (
  id text primary key,
  slug text not null unique,
  name text not null,
  city text not null,
  province text not null,
  country_code text not null default 'ZA',
  center_lat double precision not null,
  center_lng double precision not null,
  bounds jsonb,
  geometry jsonb,
  geometry_source text not null,
  geometry_version text not null,
  search_text text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pp_suburbs add column if not exists search_text text;

create table if not exists public.pp_listings (
  id uuid primary key default gen_random_uuid(),
  owner_account_id uuid references public.pp_accounts(id) on delete cascade,
  suburb_id text references public.pp_suburbs(id),
  suburb text not null,
  property_type text not null,
  size text not null,
  price_range text not null,
  timing text not null,
  note text not null,
  lat double precision not null,
  lng double precision not null,
  anonymous_pin_generated_at timestamptz,
  anonymous_pin_version text,
  anonymous_pin_strategy text,
  status text not null default 'active' check (status in ('active', 'archived', 'closed', 'matched', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pp_listings add column if not exists suburb_id text references public.pp_suburbs(id);
alter table public.pp_listings add column if not exists anonymous_pin_generated_at timestamptz;
alter table public.pp_listings add column if not exists anonymous_pin_version text;
alter table public.pp_listings add column if not exists anonymous_pin_strategy text;
alter table public.pp_listings add column if not exists status text not null default 'active';
alter table public.pp_listings add column if not exists updated_at timestamptz not null default now();

create table if not exists public.pp_proposals (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.pp_listings(id) on delete cascade,
  agent_account_id uuid references public.pp_accounts(id) on delete cascade,
  agent_name text not null,
  agency text not null,
  status text not null default 'Submitted' check (status in ('Accepted', 'Contact shared', 'Declined', 'New', 'Shortlisted', 'Submitted', 'Viewed', 'Withdrawn')),
  pitch text not null,
  commission text,
  marketing_plan text,
  experience text,
  timeline text,
  valuation text,
  viewed_at timestamptz,
  shortlisted_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  withdrawn_at timestamptz,
  contact_shared_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pp_proposals add column if not exists commission text;
alter table public.pp_proposals add column if not exists marketing_plan text;
alter table public.pp_proposals add column if not exists experience text;
alter table public.pp_proposals add column if not exists timeline text;
alter table public.pp_proposals add column if not exists valuation text;
alter table public.pp_proposals add column if not exists viewed_at timestamptz;
alter table public.pp_proposals add column if not exists shortlisted_at timestamptz;
alter table public.pp_proposals add column if not exists accepted_at timestamptz;
alter table public.pp_proposals add column if not exists declined_at timestamptz;
alter table public.pp_proposals add column if not exists withdrawn_at timestamptz;
alter table public.pp_proposals add column if not exists contact_shared_at timestamptz;
alter table public.pp_proposals add column if not exists updated_at timestamptz not null default now();

create table if not exists public.pp_notifications (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.pp_accounts(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.pp_proposal_events (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid references public.pp_proposals(id) on delete cascade,
  actor_account_id uuid references public.pp_accounts(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.pp_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pp_accounts_touch_updated_at on public.pp_accounts;
create trigger pp_accounts_touch_updated_at before update on public.pp_accounts for each row execute function public.pp_touch_updated_at();

drop trigger if exists pp_listings_touch_updated_at on public.pp_listings;
create trigger pp_listings_touch_updated_at before update on public.pp_listings for each row execute function public.pp_touch_updated_at();

drop trigger if exists pp_proposals_touch_updated_at on public.pp_proposals;
create trigger pp_proposals_touch_updated_at before update on public.pp_proposals for each row execute function public.pp_touch_updated_at();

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
    case when new.raw_user_meta_data ->> 'role' in ('owner', 'agent', 'admin') then new.raw_user_meta_data ->> 'role' else 'owner' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(coalesce(new.email, 'Private Pitch user'), '@', 1)),
    nullif(new.raw_user_meta_data ->> 'agency', '')
  )
  on conflict (id) do update set
    email = excluded.email,
    role = excluded.role,
    name = excluded.name,
    agency = excluded.agency,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists pp_auth_user_created on auth.users;
create trigger pp_auth_user_created after insert on auth.users for each row execute function public.pp_create_profile_for_new_user();

alter table public.pp_accounts enable row level security;
alter table public.pp_suburbs enable row level security;
alter table public.pp_listings enable row level security;
alter table public.pp_proposals enable row level security;
alter table public.pp_notifications enable row level security;
alter table public.pp_proposal_events enable row level security;

drop policy if exists "Public can read active suburbs" on public.pp_suburbs;
create policy "Public can read active suburbs" on public.pp_suburbs for select using (active = true);

drop policy if exists "Users can read own account" on public.pp_accounts;
create policy "Users can read own account" on public.pp_accounts for select using (auth.uid() = id);

drop policy if exists "Users can update own account" on public.pp_accounts;
create policy "Users can update own account" on public.pp_accounts for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can insert own account" on public.pp_accounts;
create policy "Users can insert own account" on public.pp_accounts for insert with check (auth.uid() = id);

drop policy if exists "Agents can read anonymous active listings" on public.pp_listings;
create policy "Agents can read anonymous active listings" on public.pp_listings for select using (status = 'active' or owner_account_id = auth.uid());

drop policy if exists "Owners can create own listings" on public.pp_listings;
create policy "Owners can create own listings" on public.pp_listings for insert with check (owner_account_id = auth.uid());

drop policy if exists "Owners can update own listings" on public.pp_listings;
create policy "Owners can update own listings" on public.pp_listings for update using (owner_account_id = auth.uid()) with check (owner_account_id = auth.uid());

drop policy if exists "Proposal participants can read proposals" on public.pp_proposals;
create policy "Proposal participants can read proposals" on public.pp_proposals for select using (
  agent_account_id = auth.uid()
  or exists (
    select 1 from public.pp_listings
    where pp_listings.id = pp_proposals.listing_id
    and pp_listings.owner_account_id = auth.uid()
  )
);

drop policy if exists "Agents can create proposals" on public.pp_proposals;
create policy "Agents can create proposals" on public.pp_proposals for insert with check (agent_account_id = auth.uid());

drop policy if exists "Owners and agents can update proposals" on public.pp_proposals;
create policy "Owners and agents can update proposals" on public.pp_proposals for update using (
  agent_account_id = auth.uid()
  or exists (
    select 1 from public.pp_listings
    where pp_listings.id = pp_proposals.listing_id
    and pp_listings.owner_account_id = auth.uid()
  )
);

drop policy if exists "Users can read own notifications" on public.pp_notifications;
create policy "Users can read own notifications" on public.pp_notifications for select using (account_id = auth.uid());

drop policy if exists "Users can update own notifications" on public.pp_notifications;
create policy "Users can update own notifications" on public.pp_notifications for update using (account_id = auth.uid()) with check (account_id = auth.uid());

drop policy if exists "Proposal participants can read proposal events" on public.pp_proposal_events;
create policy "Proposal participants can read proposal events" on public.pp_proposal_events for select using (
  actor_account_id = auth.uid()
  or exists (
    select 1
    from public.pp_proposals
    join public.pp_listings on pp_listings.id = pp_proposals.listing_id
    where pp_proposals.id = pp_proposal_events.proposal_id
    and (pp_proposals.agent_account_id = auth.uid() or pp_listings.owner_account_id = auth.uid())
  )
);

drop policy if exists "Proposal participants can create proposal events" on public.pp_proposal_events;
create policy "Proposal participants can create proposal events" on public.pp_proposal_events for insert with check (
  actor_account_id = auth.uid()
  and exists (
    select 1
    from public.pp_proposals
    join public.pp_listings on pp_listings.id = pp_proposals.listing_id
    where pp_proposals.id = pp_proposal_events.proposal_id
    and (pp_proposals.agent_account_id = auth.uid() or pp_listings.owner_account_id = auth.uid())
  )
);

create or replace function public.pp_normalize_search(value text)
returns text
language sql
immutable
as $$
  select lower(public.unaccent(coalesce(value, '')));
$$;

create or replace function public.pp_search_suburbs(search_query text, result_limit integer default 8)
returns table (
  id text,
  name text,
  city text,
  province text,
  country_code text,
  center_lat double precision,
  center_lng double precision,
  bounds jsonb,
  geometry_source text,
  geometry_version text,
  slug text,
  active boolean,
  rank numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with query as (
    select public.pp_normalize_search(search_query) as q
  )
  select
    s.id,
    s.name,
    s.city,
    s.province,
    s.country_code,
    s.center_lat,
    s.center_lng,
    s.bounds,
    s.geometry_source,
    s.geometry_version,
    s.slug,
    s.active,
    case
      when public.pp_normalize_search(s.name) = query.q then 100
      when public.pp_normalize_search(s.name) like query.q || '%' then 80
      when s.search_text like query.q || '%' then 60
      else similarity(s.search_text, query.q) * 40
    end as rank
  from public.pp_suburbs s, query
  where
    s.active = true
    and length(query.q) >= 2
    and (
      s.search_text like '%' || query.q || '%'
      or s.search_text % query.q
    )
  order by rank desc, s.name asc, s.city asc, s.province asc
  limit least(greatest(result_limit, 1), 12);
$$;

create index if not exists pp_suburbs_name_city_province_idx on public.pp_suburbs (name, city, province);
create index if not exists pp_suburbs_slug_idx on public.pp_suburbs (slug);
create index if not exists pp_suburbs_search_text_trgm_idx on public.pp_suburbs using gin (search_text gin_trgm_ops);
create index if not exists pp_listings_created_at_idx on public.pp_listings (created_at desc);
create index if not exists pp_listings_owner_idx on public.pp_listings (owner_account_id);
create index if not exists pp_listings_active_idx on public.pp_listings (status) where status = 'active';
create index if not exists pp_listings_suburb_id_idx on public.pp_listings (suburb_id);
create index if not exists pp_listings_pin_generation_idx on public.pp_listings (anonymous_pin_generated_at);
create index if not exists pp_proposals_listing_id_idx on public.pp_proposals (listing_id);
create index if not exists pp_proposals_agent_idx on public.pp_proposals (agent_account_id);
create index if not exists pp_notifications_account_idx on public.pp_notifications (account_id, created_at desc);

insert into public.pp_suburbs (id, slug, name, city, province, country_code, center_lat, center_lng, bounds, geometry_source, geometry_version, search_text, active)
values
  ('suburb-claremont-cpt-wc', 'claremont-cape-town-western-cape', 'Claremont', 'Cape Town', 'Western Cape', 'ZA', -33.9822, 18.4656, '{"north":-33.9672,"south":-34.0008,"east":18.4894,"west":18.4388}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Claremont Cape Town Western Cape South Africa'), true),
  ('suburb-newlands-cpt-wc', 'newlands-cape-town-western-cape', 'Newlands', 'Cape Town', 'Western Cape', 'ZA', -33.9704, 18.4495, '{"north":-33.9536,"south":-33.9854,"east":18.4734,"west":18.4228}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Newlands Cape Town Western Cape South Africa'), true),
  ('suburb-rondebosch-cpt-wc', 'rondebosch-cape-town-western-cape', 'Rondebosch', 'Cape Town', 'Western Cape', 'ZA', -33.9635, 18.4764, '{"north":-33.9464,"south":-33.9807,"east":18.5068,"west":18.4514}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Rondebosch Cape Town Western Cape South Africa'), true),
  ('suburb-sea-point-cpt-wc', 'sea-point-cape-town-western-cape', 'Sea Point', 'Cape Town', 'Western Cape', 'ZA', -33.9185, 18.3890, '{"north":-33.9054,"south":-33.9334,"east":18.4106,"west":18.3678}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Sea Point Cape Town Western Cape South Africa'), true),
  ('suburb-waterkloof-pretoria-gp', 'waterkloof-pretoria-gauteng', 'Waterkloof', 'Pretoria', 'Gauteng', 'ZA', -25.7834, 28.2380, '{"north":-25.7652,"south":-25.8054,"east":28.2742,"west":28.2046}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Waterkloof Pretoria Gauteng South Africa'), true),
  ('suburb-stellenbosch-wc', 'stellenbosch-western-cape', 'Stellenbosch', 'Stellenbosch', 'Western Cape', 'ZA', -33.9321, 18.8602, '{"north":-33.9068,"south":-33.9662,"east":18.9258,"west":18.8020}'::jsonb, 'Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion', 'fallback-2026-07', public.pp_normalize_search('Stellenbosch Western Cape South Africa'), true)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  city = excluded.city,
  province = excluded.province,
  center_lat = excluded.center_lat,
  center_lng = excluded.center_lng,
  bounds = excluded.bounds,
  geometry_source = excluded.geometry_source,
  geometry_version = excluded.geometry_version,
  search_text = excluded.search_text,
  active = excluded.active,
  updated_at = now();
