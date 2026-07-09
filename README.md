# Private Pitch

Privacy-first property owner and estate agent matching prototype.

Owners can create anonymous suburb-level listings, agents can submit proposals, and contact details stay locked until the owner approves an unlock request. The first build runs in demo mode with seeded local data, while the database schema and RLS policies are ready for Supabase.

## Tech Stack

- TypeScript
- React
- Vite-compatible static React build
- CSS
- Supabase Auth, Postgres, RLS, and Realtime
- Vercel deployment target
- Vitest for privacy-critical logic tests

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Demo mode is enabled by default. Add real Supabase values to `.env.local` when the live backend is ready.

## Main Screens

- `/` public entry page
- Public landing page with owner and agent sign-up paths
- Owner sign-up and onboarding flow
- Agent sign-up and onboarding flow
- Owner dashboard, anonymous listing flow, proposal inbox, safe chat placeholder
- Agent anonymous feed, proposal builder, wallet/pipeline, safe chat placeholder

## Supabase Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Add these variables to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_DEMO_MODE=false
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_DEMO_MODE=false
```

The schema separates anonymous listing data from sensitive owner data. Agents should use anonymous cards and never query exact address or owner contact fields before unlock.

## Privacy Rules Implemented

- Anonymous agent cards omit owner ID and exact address.
- Message moderation masks SA phone numbers.
- Message moderation masks email addresses.
- Messages with contact-bypass phrases are blocked.
- Owners can receive proposals without a fixed proposal limit.
- Credit deduction is tied to owner-approved unlocks.
- Admin screens expose moderation and audit review flows.

## Commands

```bash
npm run dev
npm run build
npm run test
```

## MVP Non-Goals

- Real payment processing
- Automated property deed verification
- Automated valuation API
- Full map/geospatial browsing
- Native mobile app
- Production-grade identity verification
