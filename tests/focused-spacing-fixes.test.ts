import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const focusedLayer = styles.slice(styles.indexOf("/* Focused onboarding and property-map spacing corrections */"));

describe("focused onboarding and map spacing fixes", () => {
  it("aligns the onboarding icon and eyebrow in a compact kicker row", () => {
    expect(appSource).toContain("pp-onboarding-kicker");
    expect(focusedLayer).toContain(".pp-onboarding-kicker");
    expect(focusedLayer).toContain("display: inline-flex");
    expect(focusedLayer).toContain(".pp-onboarding-kicker .eyebrow");
  });

  it("keeps the onboarding modal compact and content-led", () => {
    expect(focusedLayer).toContain("max-width: min(640px, calc(100vw - 40px))");
    expect(focusedLayer).toContain("max-height: min(82vh, 620px)");
    expect(focusedLayer).toContain("min-height: 210px");
    expect(focusedLayer).not.toContain("min-height: 260px");
  });

  it("preserves readable skip-onboarding hover contrast inside dialog footer", () => {
    expect(focusedLayer).toContain(".pp-dialog-actions .ghost-button:hover");
    expect(focusedLayer).toContain("color: var(--ink)");
  });

  it("targets only the Property Map page for the reduced header-to-map gap", () => {
    expect(appSource).toContain("pp-page-stack pp-map-page");
    expect(focusedLayer).toContain(".pp-map-page");
    expect(focusedLayer).toContain("gap: 10px");
    expect(focusedLayer).toContain("padding-bottom: 10px");
  });
});
