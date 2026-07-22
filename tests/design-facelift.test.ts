import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const audit = readFileSync("docs/design-facelift-audit.md", "utf8");
const faceliftLayer = styles.slice(styles.indexOf("/* Premium product facelift layer */"));

describe("premium product facelift guardrails", () => {
  it("documents the route and shared-component audit before implementation", () => {
    expect(audit).toContain("Public Website");
    expect(audit).toContain("Homeowner Workspace");
    expect(audit).toContain("Estate-Agent Workspace");
    expect(audit).toContain("Shared Components");
  });

  it("centralizes the rebuilt visual system in CSS tokens", () => {
    ["--stone", "--line-soft", "--surface-raised", "--shadow-soft", "--radius-sm", "--space-4", "--container", "--focus"].forEach((token) => {
      expect(styles).toContain(token);
    });
  });

  it("adds a premium facelift layer for app shell, cards, maps, forms, and dialogs", () => {
    expect(styles).toContain("/* Premium product facelift layer */");
    expect(faceliftLayer).toContain(".pp-sidebar button.active");
    expect(faceliftLayer).toContain(".pp-map-tile");
    expect(faceliftLayer).toContain(".pp-onboarding-dialog");
    expect(faceliftLayer).toContain(".pp-login-card");
  });

  it("keeps application headings restrained compared with public hero headings", () => {
    expect(styles).toContain(".pp-page-head h1");
    expect(styles).toContain("font-size: clamp(28px, 3vw, 34px)");
    expect(styles).not.toContain("hero-sized typography inside the application");
  });

  it("adds compact authenticated header utility controls", () => {
    expect(appSource).toContain("pp-header-icon");
    expect(appSource).toContain("pp-user-menu");
    expect(appSource).toContain("View website");
  });

  it("redesigns onboarding away from the oversized previous modal treatment", () => {
    expect(faceliftLayer).toContain("max-width: 660px");
    expect(styles).toContain("/* Focused onboarding and property-map spacing corrections */");
    expect(styles).toContain("max-width: min(640px, calc(100vw - 40px))");
    expect(faceliftLayer).not.toContain("max-width: 760px");
    expect(faceliftLayer).not.toContain("font-size: 32px");
  });
});
