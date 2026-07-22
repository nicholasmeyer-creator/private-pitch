import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const migration = readFileSync("supabase/migrations/202607220002_auth_confirmation_profile_provisioning.sql", "utf8");
const emailTemplate = readFileSync("supabase/email-templates/confirm-signup.html", "utf8");
const docs = readFileSync("docs/auth-email-confirmation.md", "utf8");

describe("signup confirmation flow", () => {
  it("shows a confirmation-required state with resend and recovery actions", () => {
    expect(appSource).toContain("Please check your email");
    expect(appSource).toContain("Please check your email to confirm your email address.");
    expect(appSource).toContain("Open the email and select Confirm");
    expect(appSource).toContain("Resend confirmation email");
    expect(appSource).toContain("Use a different email address");
    expect(appSource).toContain("Back to sign in");
  });

  it("does not read or insert pp_accounts before handling confirmation-required signup", () => {
    const signUpIndex = appSource.indexOf("supabase.auth.signUp");
    const noSessionIndex = appSource.indexOf("if (!authData.session)", signUpIndex);
    const accountReadIndex = appSource.indexOf("fetchRemoteAccount(userId)", signUpIndex);

    expect(signUpIndex).toBeGreaterThan(-1);
    expect(noSessionIndex).toBeGreaterThan(signUpIndex);
    expect(accountReadIndex).toBeGreaterThan(noSessionIndex);
    expect(appSource).not.toContain('.from("pp_accounts")\n                    .insert');
  });

  it("supports resending confirmation emails through Supabase auth", () => {
    expect(appSource).toContain("supabase.auth.resend");
    expect(appSource).toContain('type: "signup"');
    expect(appSource).toContain("emailRedirectTo: authRedirectUrl()");
  });

  it("handles confirmation callback links at the app root", () => {
    expect(appSource).toContain("exchangeCodeForSession(authCode)");
    expect(appSource).toContain("authClient.auth.getSession()");
    expect(appSource).toContain("fetchRemoteAccount(userId)");
    expect(appSource).toContain('setView(account.role === "agent" ? "agent" : "owner")');
  });

  it("does not expose raw database or Supabase setup errors in the auth UI", () => {
    const loginScreen = appSource.slice(appSource.indexOf("function LoginScreen"), appSource.indexOf("function AppHeader"));
    expect(loginScreen).not.toContain("Row Level Security");
    expect(loginScreen).not.toContain("setup SQL");
    expect(loginScreen).not.toContain("Supabase error");
  });
});

describe("secure auth profile provisioning", () => {
  it("creates owner or agent accounts from auth users without allowing admin self-selection", () => {
    expect(migration).toContain("create or replace function public.pp_create_profile_for_new_user()");
    expect(migration).toContain("create trigger pp_auth_user_created");
    expect(migration).toContain("new.raw_user_meta_data ->> 'role' in ('owner', 'agent')");
    expect(migration).not.toContain("in ('owner', 'agent', 'admin')");
  });

  it("removes direct authenticated inserts into pp_accounts", () => {
    expect(migration).toContain("revoke insert on table public.pp_accounts from authenticated");
    expect(migration).toContain('drop policy if exists "Authenticated users can insert own account"');
    expect(migration).not.toContain('create policy "Authenticated users can insert own account"');
  });

  it("repairs missing profiles without overwriting existing roles", () => {
    expect(migration).toContain("where not exists");
    expect(migration).toContain("on conflict (id) do update set");
    expect(migration).not.toContain("role = excluded.role");
  });
});

describe("branded confirmation email setup", () => {
  it("adds a Private Pitch confirmation email template", () => {
    expect(emailTemplate).toContain("Private Pitch");
    expect(emailTemplate).toContain("Confirm email address");
    expect(emailTemplate).toContain("{{ .ConfirmationURL }}");
    expect(emailTemplate).not.toContain("Supabase");
  });

  it("documents hosted auth URLs and SMTP configuration", () => {
    expect(docs).toContain("https://privatepitch.vercel.app");
    expect(docs).toContain("http://127.0.0.1:3000/");
    expect(docs).toContain("Authentication > SMTP Settings");
    expect(docs).toContain("no-reply@privatepitch.co.za");
  });
});
