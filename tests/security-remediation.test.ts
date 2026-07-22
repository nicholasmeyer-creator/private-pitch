import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const migration = readFileSync("supabase/migrations/202607220001_harden_public_access.sql", "utf8");

describe("production RLS and grant remediation", () => {
  it("removes anonymous direct access to sensitive base tables", () => {
    ["pp_accounts", "pp_notifications", "pp_proposal_events", "pp_proposals", "pp_listings"].forEach((table) => {
      expect(migration).toContain(`revoke all on table public.${table} from anon`);
    });
    expect(migration).toContain("revoke all on table public.pp_valuation_estimates from anon, authenticated");
    expect(migration).toContain("revoke all on table public.pp_valuation_rates from anon, authenticated");
  });

  it("uses role-scoped policies for sensitive tables", () => {
    expect(migration).toContain("for select to authenticated");
    expect(migration).toContain("for insert to authenticated");
    expect(migration).toContain("for update to authenticated");
    expect(migration).not.toContain('create policy "Agents can read anonymous active listings"');
    expect(migration).not.toContain("using (status = 'active' or owner_account_id = auth.uid())");
  });

  it("creates explicit safe listing RPCs without owner identity columns", () => {
    expect(migration).toContain("create or replace function public.pp_public_listings");
    expect(migration).toContain("create or replace function public.pp_agent_listings");

    const publicListingRpc = migration.slice(
      migration.indexOf("create or replace function public.pp_public_listings"),
      migration.indexOf("create or replace function public.pp_agent_listings")
    );

    expect(publicListingRpc).toContain("property_type text");
    expect(publicListingRpc).toContain("proposal_count bigint");
    expect(publicListingRpc).not.toContain("owner_account_id");
    expect(publicListingRpc).not.toContain("email");
    expect(publicListingRpc).not.toContain("phone");
    expect(publicListingRpc).not.toContain("address");
    expect(publicListingRpc).not.toContain("anonymous_pin_strategy");
  });

  it("moves proposal status changes into trusted transition logic", () => {
    expect(migration).toContain("create or replace function public.pp_transition_proposal_status");
    expect(migration).toContain("create or replace function public.pp_listing_is_active");
    expect(migration).toContain("create or replace function public.pp_can_access_proposal");
    expect(migration).toContain("Only the listing owner can change this proposal status");
    expect(migration).toContain("Only the proposing agent can withdraw this proposal");
    expect(migration).toContain("insert into public.pp_proposal_events");
    expect(migration).not.toContain("grant update on table public.pp_proposals to authenticated");
  });
});

describe("browser Supabase query guardrails", () => {
  it("loads public and agent listings through safe RPC surfaces", () => {
    expect(appSource).toContain('supabase.rpc("pp_public_listings"');
    expect(appSource).toContain('supabase.rpc("pp_agent_listings"');
  });

  it("keeps owner full-listing reads explicit and avoids select star", () => {
    expect(appSource).not.toMatch(/select\(["']\*["']\)/);
    expect(appSource).toContain('.select("id,suburb,suburb_id,property_type,size,price_range,timing,note,lat,lng,status');
  });

  it("does not update proposals or insert proposal events directly from the browser", () => {
    expect(appSource).not.toContain('.from("pp_proposals").update');
    expect(appSource).not.toContain('.from("pp_proposal_events").insert');
    expect(appSource).toContain('supabase.rpc("pp_transition_proposal_status"');
  });
});
