# Authenticated product redesign notes

## Product shell

The authenticated app uses one shared shell for owner, agent, and admin workspaces:

- compact sticky header
- role-specific sidebar navigation
- neutral warm application background
- white content surfaces
- restrained borders instead of heavy shadows
- `View website` as a subtle secondary action

The owner navigation is:

- Overview
- My properties
- Add property
- Property map
- Proposals
- Notifications
- Account settings

The standalone Property Estimate navigation item has been removed.

## Design system

Colours are centralized in `src/styles.css` CSS variables:

- `--cloud`: warm off-white application background
- `--paper` / `--surface`: white surfaces
- `--ink`: primary charcoal text
- `--muted`: secondary neutral text
- `--fern`: primary forest green
- `--fern-soft`: subtle selected state
- `--line`: warm neutral border
- `--gold`: restrained accent
- `--danger`: restrained red

Authenticated page headings are smaller than landing-page headings. Form labels use normal compact label sizes, placeholders are grey and regular weight, and cards use controlled spacing.

## Add Property workflow

The Add Property page is now a product workflow with these sections:

- Location
- Property details
- Selling preferences
- Privacy review

The suburb field is a searchable combobox. Users must select a valid result before publishing. Typed but unselected text is rejected.

## South African suburb search

The app first calls Supabase RPC `pp_search_suburbs(search_query, result_limit)`, which searches `pp_suburbs.search_text` with `unaccent` and `pg_trgm` ranking.

The frontend does not render the full suburb table.

If the RPC is unavailable in local development, the app falls back to Photon/OpenStreetMap locality search filtered to South Africa and suburb-like place types. This is a development fallback, not the production data source.

The current prototype seed data still contains a small approved suburb set. A national rollout should import a permissively licensed South African locality dataset into `pp_suburbs`, preserving duplicate suburb names by municipality/city and province.

Suggested source to assess before import: OpenStreetMap-derived administrative/locality data through Nominatim/Photon-compatible exports. Confirm licence and attribution requirements before production import.

## Property value integration boundary

The standalone fake valuation workflow has been removed.

Inside Add Property, the `Get property value` action appears before the editable Price Range field and calls `handlePropertyValueRequest`. The homeowner-facing action uses benefit-led copy:

`Get an estimated property value`

`Use your location and property details to get an estimated value range. We’ll add the suggested range to the Price Range field for you to review and adjust before publishing.`

`This is an indicative estimate, not a formal property valuation.`

The current placeholder notice says:

`Estimated value not available yet`

No fake valuation is calculated, stored, seeded, or displayed. The future client API call should be connected inside `handlePropertyValueRequest`; when connected, it should return low and high values that populate the existing Price Range text field for homeowner review.

## Proposal state handling

Proposal detail actions use a pending state and update Supabase proposal status fields:

- Viewed
- Shortlisted
- Declined
- Accepted
- Contact shared

The app attempts to insert a `pp_proposal_events` row for supported audit history. RLS policies allow proposal participants to read and create those proposal events.

## Maps

Google Maps and Google Cloud are not used. The map continues to use OpenStreetMap/CARTO tiles with the existing anonymous suburb pin layer.

## Verification

Use:

```bash
npx tsc --noEmit
npm run test
npm run build
git diff --check
```

`npm run lint` currently fails until an ESLint v9 `eslint.config.js` is added.
