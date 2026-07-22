import { describe, expect, it } from "vitest";
import { generateAnonymousPin, pointInGeometry, type CanonicalSuburbForPin } from "@/lib/anonymous-pin";

const now = () => new Date("2026-07-21T10:00:00.000Z");

function sequence(values: number[]) {
  let index = 0;
  return () => values[index++ % values.length];
}

const squareSuburb: CanonicalSuburbForPin = {
  active: true,
  center: { lat: 0.5, lng: 0.5 },
  geometry: {
    type: "Polygon",
    coordinates: [[
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0]
    ]]
  },
  id: "square",
  name: "Square"
};

describe("anonymous coordinate generator", () => {
  it("returns a finite point inside a Polygon and records metadata", () => {
    const result = generateAnonymousPin(squareSuburb, { now, randomFraction: sequence([0.4, 0.4]) });

    expect(result.algorithmVersion).toBe("anonymous-pin-v1");
    expect(result.generatedAt).toBe("2026-07-21T10:00:00.000Z");
    expect(result.strategy).toBe("polygon");
    expect(Number.isFinite(result.lat)).toBe(true);
    expect(Number.isFinite(result.lng)).toBe(true);
    expect(pointInGeometry(result, squareSuburb.geometry!)).toBe(true);
  });

  it("supports MultiPolygon geometry", () => {
    const suburb: CanonicalSuburbForPin = {
      ...squareSuburb,
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]],
          [[[2, 2], [3, 2], [3, 3], [2, 3], [2, 2]]]
        ]
      },
      id: "multi",
      name: "Multi"
    };

    const result = generateAnonymousPin(suburb, { now, randomFraction: sequence([0.2, 0.2]) });
    expect(result.strategy).toBe("polygon");
    expect(pointInGeometry(result, suburb.geometry!)).toBe(true);
  });

  it("does not return a point inside polygon holes", () => {
    const suburb: CanonicalSuburbForPin = {
      ...squareSuburb,
      geometry: {
        type: "Polygon",
        coordinates: [
          [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]],
          [[1, 1], [3, 1], [3, 3], [1, 3], [1, 1]]
        ]
      },
      id: "hole",
      name: "Hole"
    };

    const result = generateAnonymousPin(suburb, { now, randomFraction: sequence([0.5, 0.5, 0.1, 0.1]) });
    expect(pointInGeometry(result, suburb.geometry!)).toBe(true);
    expect(result.lat).toBeLessThan(1);
  });

  it("uses approved bounds fallback when geometry is unavailable", () => {
    const result = generateAnonymousPin({
      active: true,
      bounds: { east: 20, north: -30, south: -31, west: 19 },
      center: { lat: -30.5, lng: 19.5 },
      id: "bounds",
      name: "Bounds"
    }, { now, randomFraction: sequence([0.5, 0.5]) });

    expect(result.strategy).toBe("approved_bounds");
    expect(result.lat).toBeGreaterThan(-31);
    expect(result.lat).toBeLessThan(-30);
    expect(result.lng).toBeGreaterThan(19);
    expect(result.lng).toBeLessThan(20);
  });

  it("rejects unsupported or inactive suburbs", () => {
    expect(() => generateAnonymousPin({ active: false, center: { lat: 0, lng: 0 }, id: "inactive", name: "Inactive" })).toThrow("not active");
    expect(() => generateAnonymousPin({ active: true, center: { lat: 0, lng: 0 }, id: "unsupported", name: "Unsupported" })).toThrow("not yet supported");
  });

  it("stops after the configured retry limit", () => {
    const blockedSuburb: CanonicalSuburbForPin = {
      ...squareSuburb,
      geometry: {
        type: "Polygon",
        coordinates: [
          [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]],
          [[0.5, 0.5], [3.5, 0.5], [3.5, 3.5], [0.5, 3.5], [0.5, 0.5]]
        ]
      },
      id: "blocked",
      name: "Blocked"
    };

    expect(() => generateAnonymousPin(blockedSuburb, { now, randomFraction: sequence([0.5, 0.5]), retryLimit: 3 })).toThrow("Could not generate");
  });
});
