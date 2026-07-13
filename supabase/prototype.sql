create extension if not exists "pgcrypto";

create table if not exists public.pp_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password text not null,
  role text not null check (role in ('owner', 'agent')),
  name text not null,
  agency text,
  created_at timestamptz not null default now()
);

create table if not exists public.pp_listings (
  id uuid primary key default gen_random_uuid(),
  owner_account_id uuid references public.pp_accounts(id) on delete set null,
  suburb text not null,
  property_type text not null,
  size text not null,
  price_range text not null,
  timing text not null,
  note text not null,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);

create table if not exists public.pp_proposals (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.pp_listings(id) on delete cascade,
  agent_account_id uuid references public.pp_accounts(id) on delete set null,
  agent_name text not null,
  agency text not null,
  status text not null default 'Submitted',
  pitch text not null,
  created_at timestamptz not null default now()
);

alter table public.pp_accounts disable row level security;
alter table public.pp_listings disable row level security;
alter table public.pp_proposals disable row level security;

create index if not exists pp_listings_created_at_idx on public.pp_listings (created_at desc);
create index if not exists pp_proposals_listing_id_idx on public.pp_proposals (listing_id);
