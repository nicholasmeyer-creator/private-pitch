import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/App.tsx", "utf8");
const styles = readFileSync("src/styles.css", "utf8");
const privacyReviewSource = appSource.slice(appSource.indexOf('<section className="form-section privacy-section">'), appSource.indexOf("{valueNoticeOpen"));

function countOccurrences(source: string, value: string) {
  return source.split(value).length - 1;
}

describe("Add Property privacy review visual states", () => {
  it("renders can-see and cannot-see privacy panels with existing icons", () => {
    expect(appSource).toContain('className="privacy-panel can-see"');
    expect(appSource).toContain('<Icon name="eye" />');
    expect(appSource).toContain('className="privacy-panel cannot-see"');
    expect(appSource).toContain('<Icon name="lock" />');
    expect(appSource).toContain('className="privacy-panel-content"');
    expect(countOccurrences(privacyReviewSource, 'className="privacy-panel-icon"')).toBe(2);
    expect(countOccurrences(privacyReviewSource, 'className="privacy-panel-content"')).toBe(2);
    expect(countOccurrences(privacyReviewSource, '<Icon name="eye" />')).toBe(1);
    expect(countOccurrences(privacyReviewSource, '<Icon name="lock" />')).toBe(1);
  });

  it("preserves the privacy rules shown to homeowners", () => {
    expect(appSource).toContain("Suburb, approximate marker, property details, price expectation, timeline, and your public note.");
    expect(appSource).toContain("Your name, phone, email, street address, street number, or exact property location.");
  });

  it("uses restrained differentiated accents instead of warning-style cards", () => {
    expect(styles).toContain(".privacy-panel.can-see");
    expect(styles).toContain(".privacy-panel.cannot-see");
    expect(styles).toContain("border-left: 3px solid");
    expect(styles).toContain("rgba(32, 95, 70, 0.68)");
    expect(styles).toContain("rgba(143, 63, 54, 0.58)");
  });

  it("keeps icon tiles and copy aligned with consistent spacing", () => {
    expect(styles).toContain("grid-template-columns: 34px minmax(0, 1fr)");
    expect(styles).toContain("column-gap: 10px");
    expect(styles).toContain("padding: 16px 18px");
    expect(styles).toContain("flex: 0 0 34px");
    expect(styles).toContain(".privacy-panel-content");
    expect(styles).toContain("min-width: 0");
    expect(styles).toContain("gap: 4px");
    expect(styles).not.toContain(".privacy-summary div,");
    expect(styles).not.toContain(".privacy-summary span");
    expect(styles).toContain(".privacy-panel-content span");
  });
});
