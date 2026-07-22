# Private Pitch Auth Confirmation Setup

This project uses Supabase email/password auth with confirmation emails enabled.

## What Changed

- Signup now stops on a branded `Please check your email` screen when Supabase requires email confirmation.
- The browser no longer creates `pp_accounts` immediately after signup when there is no confirmed session.
- The database trigger `public.pp_create_profile_for_new_user()` creates the matching Private Pitch profile when Supabase creates the auth user.
- Existing auth users without a profile are repaired by the insert-only backfill in `supabase/migrations/202607220002_auth_confirmation_profile_provisioning.sql`.
- Login uses the stored owner/agent role from `pp_accounts`, so users are not asked to choose a workspace every time.

## Supabase SQL

Run this migration in the Supabase SQL editor after the base schema and hardening SQL:

`supabase/migrations/202607220002_auth_confirmation_profile_provisioning.sql`

Use `Run and enable RLS` if Supabase shows the RLS warning. The migration explicitly manages the account policies and removes direct authenticated inserts into `pp_accounts`.

Do not use the rollback file unless you intentionally need to restore the older prototype flow.

## Auth URL Settings

In Supabase, go to `Authentication > URL Configuration`.

Set the production Site URL:

`https://privatepitch.vercel.app`

Add these Redirect URLs:

- `https://privatepitch.vercel.app/`
- `http://127.0.0.1:3000/`
- `http://localhost:3000/`

The app handles Supabase confirmation links at the root URL and exchanges the confirmation code for a session.

## Branded Confirmation Email

In Supabase, go to `Authentication > Emails > Confirm signup`.

Recommended subject:

`Confirm your Private Pitch email`

Use the template in:

`supabase/email-templates/confirm-signup.html`

The template uses Supabase’s hosted `{{ .ConfirmationURL }}` variable. Do not replace it with a local URL.

## SMTP

For client-facing testing, configure custom SMTP in `Authentication > SMTP Settings`.

Recommended sender name:

`Private Pitch`

Recommended sender email:

`no-reply@privatepitch.co.za`

Before production, verify SPF, DKIM, and DMARC for the sending domain so confirmation emails are less likely to land in spam.

## Manual Test

1. Open the public site.
2. Select `Create one`.
3. Choose `Property owner` or `Agent`.
4. Submit a new email and password.
5. Confirm the UI shows `Please check your email`.
6. Open the confirmation email and select `Confirm email address`.
7. Confirm the app signs into the correct owner or agent workspace.
8. Sign out or return later, then sign in with the same email and password.
9. Confirm the app uses the saved role without asking for the role again.
