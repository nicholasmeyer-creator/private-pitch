# Private Pitch Map Architecture

## Current Implementation

Private Pitch uses a custom React map component in `src/App.tsx`. It does not use Google Maps, Mapbox, Leaflet, React Leaflet, or MapLibre.

The current map is built from three layers:

1. **Base map layer**: CARTO raster tiles using OpenStreetMap data.
2. **Suburb boundary layer**: non-interactive SVG polygons rendered above the base map.
3. **Property marker layer**: interactive anonymous listing markers rendered above boundaries.

Google Cloud, a Google Maps JavaScript API key, and a Google Map ID are not required.

## Tile Provider

The app uses CARTO's light OpenStreetMap basemap tiles:

```text
https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png
```

Attribution must remain visible:

```text
© OpenStreetMap contributors · CARTO
```

Do not proxy, cache, hide attribution, or add private provider tokens to browser code.

## Boundary Layer

Suburb boundaries are visual context only.

They must remain:

- non-clickable
- non-focusable
- without popups
- without hover behaviour
- visually subordinate to property markers

The current prototype contains approved centre/bounds fallback data for the supported demo suburbs. It does not yet contain a nationwide authoritative suburb GeoJSON dataset. Do not claim nationwide boundary coverage until an approved open dataset has been imported and validated.

## Supported Suburb Coverage

Current supported prototype suburbs:

- Claremont, Cape Town, Western Cape
- Newlands, Cape Town, Western Cape
- Rondebosch, Cape Town, Western Cape
- Sea Point, Cape Town, Western Cape
- Waterkloof, Pretoria, Gauteng
- Stellenbosch, Western Cape

Unsupported search results can appear in agent search, but they must not be used for homeowner anonymous pin creation until approved bounds or valid GeoJSON geometry exists.

## Adding Another Suburb

Add a canonical suburb record with:

- stable ID
- slug
- suburb name
- city or municipality
- province
- country code
- centre latitude and longitude
- approved bounds or valid GeoJSON geometry
- geometry source
- geometry version
- active status

Also seed the same record in `supabase/prototype.sql`.

For production coverage, create an import process that reads approved GeoJSON, validates Polygon/MultiPolygon geometry, calculates centre/bounds, records source/licence/version, and upserts by suburb + municipality/city + province. Do not match only on suburb name because South Africa has duplicate locality names.

## Anonymous Coordinate Generation

Anonymous pin generation lives in `lib/anonymous-pin.ts`.

The generator:

- uses secure randomness through `crypto.getRandomValues`
- supports Polygon and MultiPolygon geometry
- respects polygon holes
- supports approved bounds fallback
- records algorithm version, generation timestamp, and generation strategy
- rejects inactive or unsupported suburbs
- rejects malformed/empty geometry

The marker is approximate. It is not the exact property location and does not imply a street address.

Current Vite prototype note: listing creation still runs in the browser and writes directly to Supabase because this repository does not yet have server actions, API routes, or a trusted RPC mutation layer. The database schema is ready to persist generated coordinates and metadata. Before production, move `generateAnonymousPin` into a trusted backend/Supabase RPC flow so browsers cannot submit coordinates.

## Map-Safe Payloads

Agent-facing map data should include only:

- listing ID
- anonymous public latitude and longitude
- suburb ID/name
- property type
- bedroom/bathroom summary or size string
- price range
- timeline
- listing status
- proposal count where permitted
- created/listed date

Agent-facing data must not include owner name, owner email, owner phone, exact address, street name, street number, real property coordinates, or internal generation seeds.

## Existing Listing Backfill

Existing rows with valid anonymous `lat` and `lng` are preserved. Running `supabase/prototype.sql` adds nullable generation metadata columns. Existing rows can be backfilled later through a controlled admin process, but page load must not move their pins.

Backfill should be idempotent and should only generate coordinates when the listing has a valid canonical suburb and supported geometry or approved bounds.

## Troubleshooting

- **Blank map**: confirm the map container has a non-zero height and that `/app.css` is loaded.
- **Missing tiles**: check network access to `basemaps.cartocdn.com` and preserve attribution.
- **Unsupported suburb**: add approved suburb bounds or valid GeoJSON before enabling homeowner listing creation.
- **Invalid GeoJSON**: validate Polygon/MultiPolygon coordinate arrays in `[lng, lat]` order before importing.
- **Marker moved after refresh**: confirm the listing row already has persisted `lat` and `lng`; do not regenerate coordinates during render.
- **Vercel deployment**: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the existing Vercel project. Do not commit secrets.
