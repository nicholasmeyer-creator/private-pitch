# Private Pitch Design Facelift Audit

## Public Website

- Header: functional but visually close to the app shell; needs slimmer buttons, quieter nav, and better alignment with authenticated screens.
- Hero: the strongest existing public section; preserve the concept and property visual, but tighten typography and button treatment.
- About, How It Works, Privacy: content is good, but repeated card grids and oversized labels make the page feel templated.
- Map preview: useful and on-brand, but the panel/card treatment needs to feel integrated rather than like a dashboard pasted into a landing page.
- Footer: should remain a proper footer, but with less visual weight and better spacing.

## Authentication

- Login/signup layout has the right property background, but the card is too large, headings are too heavy, role selection is bulky, and form controls feel oversized.
- Password visibility and role selection are functional; preserve behavior while making controls quieter and more product-like.

## Homeowner Workspace

- Overview, properties, proposals, notifications, and settings share business logic but rely on repeated high-padding cards.
- Page titles are too large for an application context.
- Metric cards and rows use too much weight and shadow.
- Add Property is clearer than earlier versions, but forms still need more density, finer labels, and quieter section framing.
- Property map is functionally good; visual integration needs lighter borders and less shadow.
- Proposal detail and comparison screens need better hierarchy between proposal content, status, metadata, and actions.
- Homeowner onboarding needs the largest visual correction: smaller modal, calmer header, finer progress, smaller icon, compact content, and integrated footer.

## Estate-Agent Workspace

- Opportunities, map, proposal submission, profile, and notifications reuse many owner styles. The information architecture is workable, but the visual density and cards need the same tightening.
- Agent map/list needs to feel like a professional search workspace rather than a loose dashboard.

## Administrator

- Admin overview is intentionally lightweight. It should inherit the same shell, row, metric, and status treatments rather than having a separate visual language.

## Shared Components

- Buttons: too bold and inconsistent in perceived importance.
- Inputs/selects/textareas: functional but chunky.
- Sidebar: active state is too pill-like; needs a fine indicator and compact rows.
- Cards/panels: too many shadows and rounded surfaces.
- Status badges: overused green pills; should become compact metadata chips.
- Dialogs: should use controlled width, subtle modal shadow, compact header/footer, and no large dark bars.
- Empty states: need to feel like small helpful states, not large cards.

## Implementation Direction

- Centralize tokens in `src/styles.css`.
- Use warm white and stone as the dominant palette.
- Restrict forest green to actions, active states, and small accents.
- Reduce application headings, modal headings, font weights, radii, shadows, and whitespace.
- Preserve all React business logic, Supabase queries, RLS assumptions, OpenStreetMap/CARTO, and the future-only valuation placeholder.
