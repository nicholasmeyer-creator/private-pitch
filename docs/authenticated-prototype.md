# Private Pitch authenticated prototype

This prototype uses Supabase Auth when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.

## Setup

1. Open Supabase SQL Editor.
2. Run `supabase/prototype.sql`.
3. In Supabase Auth settings for the prototype, disable email confirmation while testing client demos, or create users from the dashboard and confirm them manually.
4. Restart the local Vite server after changing `.env.local`.

## Test flow

1. Open `/`.
2. Click `Login`.
3. Click `Create one`.
4. Choose `Property owner`, create an account, and add a private listing.
5. Sign out by returning to the website, then create a second account as `Agent`.
6. Open the agent map or opportunities tab, find the suburb, and submit a proposal.
7. Sign back in as the owner and review the proposal in `Proposals`.

## Privacy notes

- Browser code uses only the Supabase anon key.
- The service-role key must stay out of Vercel environment variables for the frontend.
- Listings expose suburb, broad property details, and approximate anonymous pins.
- Exact address, street number, owner phone, and owner email are not stored on the listing table used by agents.
- Contact sharing is a separate proposal status: `Contact shared`.

## Current prototype boundaries

- Payments, deed verification, formal valuations, and real identity verification are not implemented.
- The map uses OpenStreetMap/CARTO tiles with approved suburb boundary fallbacks and Nominatim boundary enhancement.
- The standalone property estimate screen has been removed. `Get property value` is only a future integration notice until the client valuation API is connected.
