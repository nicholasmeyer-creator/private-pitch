export type Position = [number, number];

export type PolygonGeometry = {
  coordinates: Position[][]; // GeoJSON [lng, lat]
  type: "Polygon";
};

export type MultiPolygonGeometry = {
  coordinates: Position[][][];
  type: "MultiPolygon";
};

export type SupportedGeometry = PolygonGeometry | MultiPolygonGeometry;

export type ApprovedBounds = {
  east: number;
  north: number;
  south: number;
  west: number;
};

export type CanonicalSuburbForPin = {
  active: boolean;
  bounds?: ApprovedBounds;
  center: { lat: number; lng: number };
  geometry?: SupportedGeometry;
  id: string;
  name: string;
};

export type AnonymousPinResult = {
  algorithmVersion: "anonymous-pin-v1";
  generatedAt: string;
  lat: number;
  lng: number;
  strategy: "polygon" | "approved_bounds";
};

type GenerateOptions = {
  now?: () => Date;
  randomFraction?: () => number;
  retryLimit?: number;
};

const algorithmVersion = "anonymous-pin-v1" as const;

function secureRandomFraction() {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues) {
    throw new Error("Secure randomness is unavailable");
  }

  const buffer = new Uint32Array(1);
  cryptoApi.getRandomValues(buffer);
  return buffer[0] / 0x100000000;
}

function isFiniteLatLng(point: { lat: number; lng: number }) {
  return Number.isFinite(point.lat) && Number.isFinite(point.lng) && point.lat >= -90 && point.lat <= 90 && point.lng >= -180 && point.lng <= 180;
}

function ringBounds(ring: Position[]) {
  return ring.reduce(
    (bounds, [lng, lat]) => ({
      east: Math.max(bounds.east, lng),
      north: Math.max(bounds.north, lat),
      south: Math.min(bounds.south, lat),
      west: Math.min(bounds.west, lng)
    }),
    { east: -Infinity, north: -Infinity, south: Infinity, west: Infinity }
  );
}

export function geometryBounds(geometry: SupportedGeometry): ApprovedBounds {
  const rings = geometry.type === "Polygon"
    ? geometry.coordinates
    : geometry.coordinates.flat();

  if (rings.length === 0) throw new Error("Suburb geometry is empty");

  const bounds = rings.reduce((current, ring) => {
    const next = ringBounds(ring);
    return {
      east: Math.max(current.east, next.east),
      north: Math.max(current.north, next.north),
      south: Math.min(current.south, next.south),
      west: Math.min(current.west, next.west)
    };
  }, { east: -Infinity, north: -Infinity, south: Infinity, west: Infinity });

  if (![bounds.east, bounds.north, bounds.south, bounds.west].every(Number.isFinite)) {
    throw new Error("Suburb geometry bounds are invalid");
  }

  return bounds;
}

function pointInRing(point: Position, ring: Position[]) {
  let inside = false;
  const [lng, lat] = point;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [lngI, latI] = ring[i];
    const [lngJ, latJ] = ring[j];
    const crosses = latI > lat !== latJ > lat;
    const intersects = crosses && lng < ((lngJ - lngI) * (lat - latI)) / (latJ - latI || Number.EPSILON) + lngI;
    if (intersects) inside = !inside;
  }

  return inside;
}

function pointInPolygon(point: Position, polygon: Position[][]) {
  const [outerRing, ...holes] = polygon;
  if (!outerRing || outerRing.length < 4) return false;
  if (!pointInRing(point, outerRing)) return false;
  return !holes.some((hole) => pointInRing(point, hole));
}

export function pointInGeometry(point: { lat: number; lng: number }, geometry: SupportedGeometry) {
  if (!isFiniteLatLng(point)) return false;
  const position: Position = [point.lng, point.lat];
  if (geometry.type === "Polygon") return pointInPolygon(position, geometry.coordinates);
  return geometry.coordinates.some((polygon) => pointInPolygon(position, polygon));
}

function randomPointInBounds(bounds: ApprovedBounds, randomFraction: () => number, insetRatio = 0) {
  const latInset = (bounds.north - bounds.south) * insetRatio;
  const lngInset = (bounds.east - bounds.west) * insetRatio;
  const south = bounds.south + latInset;
  const north = bounds.north - latInset;
  const west = bounds.west + lngInset;
  const east = bounds.east - lngInset;

  return {
    lat: south + randomFraction() * (north - south),
    lng: west + randomFraction() * (east - west)
  };
}

function validateBounds(bounds: ApprovedBounds) {
  if (![bounds.east, bounds.north, bounds.south, bounds.west].every(Number.isFinite)) return false;
  return bounds.north > bounds.south && bounds.east > bounds.west;
}

export function generateAnonymousPin(suburb: CanonicalSuburbForPin, options: GenerateOptions = {}): AnonymousPinResult {
  if (!suburb.active) throw new Error(`${suburb.name} is not active for anonymous pins`);

  const randomFraction = options.randomFraction ?? secureRandomFraction;
  const now = options.now ?? (() => new Date());
  const retryLimit = options.retryLimit ?? 80;

  if (suburb.geometry) {
    const bounds = geometryBounds(suburb.geometry);
    for (let attempt = 0; attempt < retryLimit; attempt += 1) {
      const point = randomPointInBounds(bounds, randomFraction, 0.015);
      if (isFiniteLatLng(point) && pointInGeometry(point, suburb.geometry)) {
        return {
          algorithmVersion,
          generatedAt: now().toISOString(),
          lat: point.lat,
          lng: point.lng,
          strategy: "polygon"
        };
      }
    }

    throw new Error(`Could not generate an anonymous pin inside ${suburb.name}`);
  }

  if (suburb.bounds && validateBounds(suburb.bounds)) {
    const point = randomPointInBounds(suburb.bounds, randomFraction, 0.18);
    if (!isFiniteLatLng(point)) throw new Error(`Approved bounds for ${suburb.name} produced an invalid pin`);

    return {
      algorithmVersion,
      generatedAt: now().toISOString(),
      lat: point.lat,
      lng: point.lng,
      strategy: "approved_bounds"
    };
  }

  throw new Error(`${suburb.name} is not yet supported for anonymous pins`);
}
