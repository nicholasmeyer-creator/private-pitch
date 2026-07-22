import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const prototypeSql = readFileSync("supabase/prototype.sql", "utf8");
const hardeningSql = readFileSync("supabase/migrations/202607220001_harden_public_access.sql", "utf8");

describe("homeowner first-login onboarding", () => {
  it("reuses the account onboarding_complete field and safe account grants", () => {
    expect(prototypeSql).toContain("onboarding_complete boolean not null default false");
    expect(hardeningSql).toContain("grant update (email, name, agency, onboarding_complete) on table public.pp_accounts to authenticated");
    expect(appSource).toContain("onboardingComplete");
    expect(appSource).toContain("onboarding_complete");
  });

  it("opens automatically only for homeowner accounts that have not completed onboarding", () => {
    expect(appSource).toContain('account?.role === "owner" && account.onboardingComplete !== true');
    expect(appSource).toContain("HomeownerOnboardingDialog");
    expect(appSource).not.toContain('account?.role === "agent" && account.onboardingComplete !== true');
  });

  it("includes the four required premium onboarding steps", () => {
    [
      "Sell privately before going public",
      "Your exact details remain hidden",
      "Compare how agents would sell your property",
      "Choose when to take the next step"
    ].forEach((heading) => expect(appSource).toContain(heading));
  });

  it("provides required controls and contextual final actions", () => {
    ["Skip onboarding", "Back", "Next", "Add my first property", "View my properties", "Explore dashboard"].forEach((label) => {
      expect(appSource).toContain(label);
    });
  });

  it("can be reopened from owner account settings", () => {
    expect(appSource).toContain("Homeowner onboarding");
    expect(appSource).toContain("View onboarding");
    expect(appSource).toContain('role === "owner" ?');
  });

  it("adds accessible dialog semantics and responsive styling", () => {
    expect(appSource).toContain('role="dialog"');
    expect(appSource).toContain('aria-modal="true"');
    expect(appSource).toContain("aria-labelledby");
    expect(styles).toContain(".pp-onboarding-dialog");
    expect(styles).toContain("@media (max-width: 560px)");
  });
});
