import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const focusedLayer = styles.slice(styles.indexOf("/* Focused Add Property form and login prompt corrections */"));

describe("Add Property form and login prompt layout fixes", () => {
  it("keeps the login account switch as one centred inline sentence", () => {
    expect(appSource).toContain('<p className="auth-switch">');
    expect(appSource).toContain('<span>{isSignup ? "Already have an account?" : "Need an account?"}</span>');
    expect(focusedLayer).toContain(".auth-switch");
    expect(focusedLayer).toContain("align-items: baseline");
    expect(focusedLayer).toContain("justify-content: center");
  });

  it("reserves left and right space inside the searchable suburb combobox", () => {
    expect(appSource).toContain('<div className="pp-autocomplete">');
    expect(focusedLayer).toContain(".pp-autocomplete > svg");
    expect(focusedLayer).toContain("pointer-events: none");
    expect(focusedLayer).toContain("padding-left: 42px");
    expect(focusedLayer).toContain("padding-right: 42px");
  });

  it("aligns Add Property form fields with consistent control sizing", () => {
    expect(focusedLayer).toContain(".form-grid > .pp-combobox");
    expect(focusedLayer).toContain("grid-column: 1 / -1");
    expect(focusedLayer).toContain("height: 42px");
    expect(focusedLayer).toContain("box-sizing: border-box");
  });

  it("normalizes native select arrows with a comfortable right inset", () => {
    expect(focusedLayer).toContain(".form-grid select");
    expect(focusedLayer).toContain("appearance: none");
    expect(focusedLayer).toContain("background-position: right 14px center");
    expect(focusedLayer).toContain("padding-right: 42px");
  });
});
