create extension if not exists "pgcrypto";

create type public.app_role as enum ('owner', 'agent', 'admin');
create type public.property_status as enum ('active', 'paused', 'deleted');
create type public.pitch_status as enum ('pending', 'accepted', 'declined');
create type public.unlock_status as enum ('requested', 'approved', 'declined');
create type public.moderation_state as enum ('clean', 'masked', 'blocked');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null,
  display_name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table public.owner_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  preferred_contact text,
  privacy_acknowledged_at timestamptz
);

create table public.agent_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  agency text not null,
  ffc_number text not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.suburb_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  province text not null
);

create table public.agent_suburbs (
  agent_user_id uuid references public.agent_profiles(user_id) on delete cascade,
  suburb_id uuid references public.suburb_areas(id) on delete cascade,
  primary key (agent_user_id, suburb_id)
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.owner_profiles(user_id) on delete cascade,
  suburb_id uuid not null references public.suburb_areas(id),
  property_type text not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  parking integer not null default 0,
  target_price integer not null,
  approximate_price_band text not null,
  visibility_status public.property_status not null default 'active',
  exact_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_claims (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_user_id uuid not null references public.owner_profiles(user_id) on delete cascade,
  claim_method text not null,
  status text not null default 'mock_verified',
  created_at timestamptz not null default now()
);

create table public.pitches (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete cascade,
  pitch_text text not null,
  pitch_type text not null,
  status public.pitch_status not null default 'pending',
  owner_viewed_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  unlock_credit_cost integer not null default 3,
  created_at timestamptz not null default now(),
  unique (property_id, agent_user_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_user_id uuid not null references public.owner_profiles(user_id) on delete cascade,
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete cascade,
  pitch_id uuid not null references public.pitches(id) on delete cascade,
  unlock_status public.unlock_status,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_user_id uuid not null references public.users(id) on delete cascade,
  sender_role public.app_role not null,
  raw_text text not null,
  delivered_text text not null,
  moderation_state public.moderation_state not null default 'clean',
  moderation_reason text,
  created_at timestamptz not null default now()
);

create table public.contact_unlock_requests (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete cascade,
  owner_user_id uuid not null references public.owner_profiles(user_id) on delete cascade,
  status public.unlock_status not null default 'requested',
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  declined_at timestamptz,
  ledger_entry_id uuid
);

create table public.credit_wallets (
  agent_user_id uuid primary key references public.agent_profiles(user_id) on delete cascade,
  balance integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete cascade,
  amount integer not null,
  reason text not null,
  unlock_request_id uuid references public.contact_unlock_requests(id),
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

alter table public.contact_unlock_requests
  add constraint contact_unlock_requests_ledger_entry_id_fkey
  foreign key (ledger_entry_id) references public.credit_ledger(id);

create table public.moderation_events (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  actor_user_id uuid references public.users(id) on delete set null,
  message_preview text not null,
  reason text not null,
  state public.moderation_state not null,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.users(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create view public.anonymous_property_cards
with (security_invoker = false) as
select
  p.id,
  p.suburb_id,
  s.name as suburb_name,
  s.province,
  p.property_type,
  p.bedrooms,
  p.bathrooms,
  p.parking,
  p.target_price,
  p.approximate_price_band,
  p.visibility_status,
  p.created_at
from public.properties p
join public.suburb_areas s on s.id = p.suburb_id
where p.visibility_status = 'active'
and exists (
  select 1 from public.agent_suburbs a
  where a.agent_user_id = auth.uid()
  and a.suburb_id = p.suburb_id
);

alter table public.users enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.agent_profiles enable row level security;
alter table public.suburb_areas enable row level security;
alter table public.agent_suburbs enable row level security;
alter table public.properties enable row level security;
alter table public.property_claims enable row level security;
alter table public.pitches enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.contact_unlock_requests enable row level security;
alter table public.credit_wallets enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.moderation_events enable row level security;
alter table public.audit_events enable row level security;

create policy "users can read own profile" on public.users
  for select using (auth.uid() = id);

create policy "owners manage own listings" on public.properties
  for all using (auth.uid() = owner_user_id)
  with check (auth.uid() = owner_user_id);

create policy "owners read pitches for own properties" on public.pitches
  for select using (
    exists (
      select 1 from public.properties p
      where p.id = pitches.property_id
      and p.owner_user_id = auth.uid()
    )
  );

create policy "agents manage own pitches" on public.pitches
  for all using (auth.uid() = agent_user_id)
  with check (auth.uid() = agent_user_id);

create policy "conversation participants can read" on public.conversations
  for select using (auth.uid() = owner_user_id or auth.uid() = agent_user_id);

create policy "conversation participants can read messages" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
      and (c.owner_user_id = auth.uid() or c.agent_user_id = auth.uid())
    )
  );

create policy "participants can insert messages" on public.messages
  for insert with check (
    sender_user_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
      and (c.owner_user_id = auth.uid() or c.agent_user_id = auth.uid())
    )
  );

create policy "owners manage unlock decisions" on public.contact_unlock_requests
  for update using (auth.uid() = owner_user_id)
  with check (auth.uid() = owner_user_id);

create policy "agents create own unlock requests" on public.contact_unlock_requests
  for insert with check (auth.uid() = agent_user_id);

create policy "agents read own wallet" on public.credit_wallets
  for select using (auth.uid() = agent_user_id);

create policy "agents read own ledger" on public.credit_ledger
  for select using (auth.uid() = agent_user_id);

create policy "admins read moderation" on public.moderation_events
  for select using (
    exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin')
  );

create policy "admins read audit" on public.audit_events
  for select using (
    exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin')
  );
