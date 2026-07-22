-- Rollback helper for 202607220001_harden_public_access.sql.
-- Review before use. This restores the previous prototype access model and should not be used for production.

begin;

drop function if exists public.pp_transition_proposal_status(uuid, text);
drop function if exists public.pp_agent_listings(text, integer);
drop function if exists public.pp_public_listings(integer);

drop trigger if exists pp_accounts_prevent_identity_role_change on public.pp_accounts;
drop trigger if exists pp_listings_prevent_owner_change on public.pp_listings;
drop function if exists public.pp_prevent_account_identity_or_role_change();
drop function if exists public.pp_prevent_listing_owner_change();
drop function if exists public.pp_can_access_proposal(uuid);
drop function if exists public.pp_listing_is_active(uuid);
drop function if exists public.pp_current_account_role();

revoke all on table public.pp_accounts from anon, authenticated;
revoke all on table public.pp_notifications from anon, authenticated;
revoke all on table public.pp_proposal_events from anon, authenticated;
revoke all on table public.pp_proposals from anon, authenticated;
revoke all on table public.pp_listings from anon, authenticated;
revoke all on table public.pp_suburbs from anon, authenticated;

grant select on table public.pp_suburbs to anon, authenticated;
grant select, insert, update on table public.pp_accounts to authenticated;
grant select, insert, update on table public.pp_listings to authenticated;
grant select, insert, update on table public.pp_proposals to authenticated;
grant select, update on table public.pp_notifications to authenticated;
grant select, insert on table public.pp_proposal_events to authenticated;

drop policy if exists "Anon can read active suburbs" on public.pp_suburbs;
drop policy if exists "Authenticated can read active suburbs" on public.pp_suburbs;
create policy "Public can read active suburbs" on public.pp_suburbs
  for select
  using (active = true);

drop policy if exists "Authenticated users can read own account" on public.pp_accounts;
drop policy if exists "Authenticated users can insert own account" on public.pp_accounts;
drop policy if exists "Authenticated users can update own account" on public.pp_accounts;
create policy "Users can read own account" on public.pp_accounts
  for select
  using (auth.uid() = id);
create policy "Users can update own account" on public.pp_accounts
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
create policy "Users can insert own account" on public.pp_accounts
  for insert
  with check (auth.uid() = id);

drop policy if exists "Owners can read own listings" on public.pp_listings;
drop policy if exists "Owners can insert own listings" on public.pp_listings;
drop policy if exists "Owners can update own listings scoped" on public.pp_listings;
create policy "Agents can read anonymous active listings" on public.pp_listings
  for select
  using (status = 'active' or owner_account_id = auth.uid());
create policy "Owners can create own listings" on public.pp_listings
  for insert
  with check (owner_account_id = auth.uid());
create policy "Owners can update own listings" on public.pp_listings
  for update
  using (owner_account_id = auth.uid())
  with check (owner_account_id = auth.uid());

drop policy if exists "Proposal participants can read proposals scoped" on public.pp_proposals;
drop policy if exists "Agents can insert own proposals" on public.pp_proposals;
create policy "Proposal participants can read proposals" on public.pp_proposals
  for select
  using (
    agent_account_id = auth.uid()
    or exists (
      select 1 from public.pp_listings
      where pp_listings.id = pp_proposals.listing_id
      and pp_listings.owner_account_id = auth.uid()
    )
  );
create policy "Agents can create proposals" on public.pp_proposals
  for insert
  with check (agent_account_id = auth.uid());
create policy "Owners and agents can update proposals" on public.pp_proposals
  for update
  using (
    agent_account_id = auth.uid()
    or exists (
      select 1 from public.pp_listings
      where pp_listings.id = pp_proposals.listing_id
      and pp_listings.owner_account_id = auth.uid()
    )
  );

drop policy if exists "Users can read own notifications scoped" on public.pp_notifications;
drop policy if exists "Users can mark own notifications read" on public.pp_notifications;
create policy "Users can read own notifications" on public.pp_notifications
  for select
  using (account_id = auth.uid());
create policy "Users can update own notifications" on public.pp_notifications
  for update
  using (account_id = auth.uid())
  with check (account_id = auth.uid());

drop policy if exists "Proposal participants can read proposal events scoped" on public.pp_proposal_events;
create policy "Proposal participants can read proposal events" on public.pp_proposal_events
  for select
  using (
    actor_account_id = auth.uid()
    or exists (
      select 1
      from public.pp_proposals
      join public.pp_listings on pp_listings.id = pp_proposals.listing_id
      where pp_proposals.id = pp_proposal_events.proposal_id
      and (pp_proposals.agent_account_id = auth.uid() or pp_listings.owner_account_id = auth.uid())
    )
  );
create policy "Proposal participants can create proposal events" on public.pp_proposal_events
  for insert
  with check (
    actor_account_id = auth.uid()
    and exists (
      select 1
      from public.pp_proposals
      join public.pp_listings on pp_listings.id = pp_proposals.listing_id
      where pp_proposals.id = pp_proposal_events.proposal_id
      and (pp_proposals.agent_account_id = auth.uid() or pp_listings.owner_account_id = auth.uid())
    )
  );

commit;
