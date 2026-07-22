import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const prototypeSql = readFileSync("supabase/prototype.sql", "utf8");

function componentSource(name: string) {
  const start = appSource.indexOf(`function ${name}`);
  const next = appSource.indexOf("\nfunction ", start + 1);
  return appSource.slice(start, next === -1 ? appSource.length : next);
}

describe("authenticated product redesign guardrails", () => {
  it("removes Property Estimate from owner navigation and app source", () => {
    expect(appSource).not.toContain('id: "estimate"');
    expect(appSource).not.toContain("Property estimate");
    expect(appSource).not.toContain("PropertyEstimatePanel");
  });

  it("uses a searchable suburb combobox in Add Property instead of a native suburb select", () => {
    const createListing = componentSource("CreateListingPanel");
    expect(createListing).toContain("SuburbCombobox");
    expect(createListing).not.toContain("<select value={suburb}");
    expect(createListing).toContain("Choose a suburb from the search results");
  });

  it("keeps property value as a future integration notice, not a fake calculator", () => {
    const createListing = componentSource("CreateListingPanel");
    expect(createListing).toContain("Get an estimated property value");
    expect(createListing).toContain("Use your location and property details to get an estimated value range.");
    expect(createListing).toContain("This is an indicative estimate, not a formal property valuation.");
    expect(createListing).toContain("Get property value");
    expect(createListing).toContain("handlePropertyValueRequest");
    expect(createListing.indexOf("property-value-action")).toBeLessThan(createListing.indexOf("Price range"));
    expect(createListing).toContain('type="button" onClick={handlePropertyValueRequest}');
    expect(createListing).toContain("Estimated value not available yet");
    expect(createListing).not.toContain("future valuation API");
    expect(createListing).not.toContain("once the valuation service is connected");
    expect(appSource).not.toContain("calculateEstimate");
  });

  it("adds database-backed suburb search support without valuation seed data", () => {
    expect(prototypeSql).toContain("create or replace function public.pp_search_suburbs");
    expect(prototypeSql).toContain("pg_trgm");
    expect(prototypeSql).toContain("search_text");
    expect(prototypeSql).not.toContain("pp_valuation_rates");
  });

  it("uses a simplified public map preview side panel", () => {
    expect(appSource).toContain('id="map-preview"');
    expect(appSource).toContain('variant="preview"');
    expect(appSource).toContain("Select a property to view its approximate map location.");
    expect(appSource).not.toContain("Click a property to move the map to that pin. Hover to highlight it.");
  });
});
