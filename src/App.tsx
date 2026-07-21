import * as React from "react";
import { hasSupabaseConfig, supabase } from "./supabaseClient";
type Role = "owner" | "agent";
type View = "home" | "login" | "owner" | "agent";
type OwnerTab = "create" | "map";
type AgentTab = "proposals" | "map";
type DisplayMode = "map" | "list";
type AuthMode = "login" | "signup";

type IconName = "briefcase" | "eye" | "eyeOff" | "home" | "lock" | "map" | "message" | "search" | "shield" | "users";

type Suburb = {
  name: string;
  lookupLabel?: string;
  center: { lat: number; lng: number };
  boundary: Array<{ lat: number; lng: number }>;
};

type SuburbSuggestion = Suburb & {
  label: string;
};

type Listing = {
  id: string;
  suburb: string;
  type: string;
  size: string;
  range: string;
  timing: string;
  note: string;
  listedAgo: string;
  lat: number;
  lng: number;
};

type Proposal = {
  id: string;
  listingId: string;
  agent: string;
  agency: string;
  status: string;
  pitch: string;
};

type PrototypeAccount = {
  id?: string;
  agency?: string;
  email: string;
  name: string;
  password: string;
  role: Role;
};

function Icon({ name, className }: { name: IconName; className?: string }) {
  const common = {
    "aria-hidden": true,
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24"
  };

  const paths: Record<IconName, React.ReactNode> = {
    briefcase: <><path d="M9 7V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8V7" /><path d="M5 7h14v11.5A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5V7Z" /><path d="M5 12h14" /></>,
    eye: <><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18" /><path d="M10.7 5.2A10.9 10.9 0 0 1 12 5c6 0 9.5 7 9.5 7a16.6 16.6 0 0 1-3.1 3.9" /><path d="M6.4 6.8C3.9 8.6 2.5 12 2.5 12s3.5 7 9.5 7a9.4 9.4 0 0 0 4.1-.9" /><path d="M9.9 9.9A3 3 0 0 0 14.1 14.1" /></>,
    home: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-6h4v6" /></>,
    lock: <><path d="M7 10V8a5 5 0 0 1 10 0v2" /><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M12 14v2" /></>,
    map: <><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></>,
    message: <><path d="M5 5h14v10H8l-3 3V5Z" /><path d="M8 9h8" /><path d="M8 12h5" /></>,
    search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.4 2.8 8 7 10 4.2-2 7-5.6 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-5" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 6.2a3 3 0 0 1 0 5.6" /><path d="M18 15a4.8 4.8 0 0 1 2.5 4" /></>
  };

  return <svg {...common}>{paths[name]}</svg>;
}

const suburbs: Suburb[] = [
  {
    name: "Claremont",
    lookupLabel: "Claremont, Cape Town, Western Cape, South Africa",
    center: { lat: -33.9822, lng: 18.4656 },
    boundary: [
      { lat: -33.9672, lng: 18.4455 },
      { lat: -33.9708, lng: 18.4838 },
      { lat: -33.9927, lng: 18.4894 },
      { lat: -34.0008, lng: 18.4592 },
      { lat: -33.9886, lng: 18.4388 }
    ]
  },
  {
    name: "Newlands",
    lookupLabel: "Newlands, Cape Town, Western Cape, South Africa",
    center: { lat: -33.9704, lng: 18.4495 },
    boundary: [
      { lat: -33.9536, lng: 18.4300 },
      { lat: -33.9568, lng: 18.4638 },
      { lat: -33.9748, lng: 18.4734 },
      { lat: -33.9854, lng: 18.4460 },
      { lat: -33.9720, lng: 18.4228 }
    ]
  },
  {
    name: "Rondebosch",
    lookupLabel: "Rondebosch, Cape Town, Western Cape, South Africa",
    center: { lat: -33.9635, lng: 18.4764 },
    boundary: [
      { lat: -33.9464, lng: 18.4586 },
      { lat: -33.9482, lng: 18.4982 },
      { lat: -33.9696, lng: 18.5068 },
      { lat: -33.9807, lng: 18.4768 },
      { lat: -33.9660, lng: 18.4514 }
    ]
  },
  {
    name: "Sea Point",
    lookupLabel: "Sea Point, Cape Town, Western Cape, South Africa",
    center: { lat: -33.9185, lng: 18.3890 },
    boundary: [
      { lat: -33.9054, lng: 18.3720 },
      { lat: -33.9084, lng: 18.4062 },
      { lat: -33.9245, lng: 18.4106 },
      { lat: -33.9334, lng: 18.3880 },
      { lat: -33.9240, lng: 18.3678 }
    ]
  },
  {
    name: "Waterkloof",
    lookupLabel: "Waterkloof, Pretoria, Gauteng, South Africa",
    center: { lat: -25.7834, lng: 28.2380 },
    boundary: [
      { lat: -25.7652, lng: 28.2154 },
      { lat: -25.7678, lng: 28.2636 },
      { lat: -25.7902, lng: 28.2742 },
      { lat: -25.8054, lng: 28.2398 },
      { lat: -25.7898, lng: 28.2046 }
    ]
  },
  {
    name: "Stellenbosch",
    lookupLabel: "Stellenbosch, Western Cape, South Africa",
    center: { lat: -33.9321, lng: 18.8602 },
    boundary: [
      { lat: -33.9068, lng: 18.8170 },
      { lat: -33.9104, lng: 18.9026 },
      { lat: -33.9456, lng: 18.9258 },
      { lat: -33.9662, lng: 18.8588 },
      { lat: -33.9388, lng: 18.8020 }
    ]
  }
];

const initialListings: Listing[] = [
  {
    id: "claremont-family",
    suburb: "Claremont",
    type: "Family home",
    size: "4 bed, 3 bath",
    range: "R3.4m - R3.8m",
    timing: "Next 3 months",
    note: "Owner wants local agent proposals before sharing contact details.",
    listedAgo: "27 minutes ago",
    lat: -33.9814,
    lng: 18.4628
  },
  {
    id: "sea-point-apartment",
    suburb: "Sea Point",
    type: "Apartment",
    size: "2 bed, 2 bath",
    range: "R4.1m - R4.6m",
    timing: "This year",
    note: "Owner is comparing a private launch strategy and buyer demand.",
    listedAgo: "2 hours ago",
    lat: -33.9176,
    lng: 18.3918
  },
  {
    id: "waterkloof-townhouse",
    suburb: "Waterkloof",
    type: "Townhouse",
    size: "3 bed, 2 bath",
    range: "R2.7m - R3.0m",
    timing: "Flexible",
    note: "Owner wants a low-pressure market read from registered agents.",
    listedAgo: "2 days ago",
    lat: -25.7853,
    lng: 28.2412
  }
];

const initialProposals: Proposal[] = [
  {
    id: "proposal-1",
    listingId: "claremont-family",
    agent: "Lerato Mokoena",
    agency: "Northstar Realty",
    status: "New",
    pitch: "I have active buyer demand in the school belt and would begin with a quiet buyer-match round."
  },
  {
    id: "proposal-2",
    listingId: "claremont-family",
    agent: "Daniel Jacobs",
    agency: "Table Mountain Estates",
    status: "Shortlisted",
    pitch: "I specialise in Claremont family homes and can give a pricing view before any contact unlock."
  },
  {
    id: "proposal-3",
    listingId: "waterkloof-townhouse",
    agent: "Aisha Patel",
    agency: "Prime Route Properties",
    status: "New",
    pitch: "I would position this as a secure, low-maintenance home and test qualified buyer interest first."
  }
];

const accountStorageKey = "private-pitch-accounts";
const sessionStorageKey = "private-pitch-session";
const listingsStorageKey = "private-pitch-listings";
const proposalsStorageKey = "private-pitch-proposals";

type RemoteListingRow = {
  created_at: string;
  id: string;
  lat: number;
  lng: number;
  note: string;
  price_range: string;
  property_type: string;
  size: string;
  suburb: string;
  timing: string;
};

type RemoteProposalRow = {
  agency: string;
  agent_name: string;
  created_at: string;
  id: string;
  listing_id: string;
  pitch: string;
  status: string;
};

function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function loadAccounts() {
  return readStoredJson<PrototypeAccount[]>(accountStorageKey, []);
}

function saveAccounts(accounts: PrototypeAccount[]) {
  writeStoredJson(accountStorageKey, accounts);
}

function loadSessionAccount() {
  const email = readStoredJson<string | null>(sessionStorageKey, null);
  if (!email) return null;
  return loadAccounts().find((account) => account.email === email) ?? null;
}

function timeAgo(dateValue: string) {
  const diff = Date.now() - new Date(dateValue).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function remoteListingToListing(row: RemoteListingRow): Listing {
  return {
    id: row.id,
    suburb: row.suburb,
    type: row.property_type,
    size: row.size,
    range: row.price_range,
    timing: row.timing,
    note: row.note,
    listedAgo: timeAgo(row.created_at),
    lat: Number(row.lat),
    lng: Number(row.lng)
  };
}

function remoteProposalToProposal(row: RemoteProposalRow): Proposal {
  return {
    id: row.id,
    listingId: row.listing_id,
    agent: row.agent_name,
    agency: row.agency,
    status: row.status,
    pitch: row.pitch
  };
}

async function fetchRemoteListings() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pp_listings")
    .select("id,suburb,property_type,size,price_range,timing,note,lat,lng,created_at")
    .order("created_at", { ascending: false });
  if (error) return null;
  return (data as RemoteListingRow[]).map(remoteListingToListing);
}

async function fetchRemoteProposals() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pp_proposals")
    .select("id,listing_id,agent_name,agency,status,pitch,created_at")
    .order("created_at", { ascending: false });
  if (error) return null;
  return (data as RemoteProposalRow[]).map(remoteProposalToProposal);
}

function findSuburb(name: string) {
  return suburbs.find((suburb) => suburb.name.toLowerCase() === name.toLowerCase()) ?? suburbs[0];
}

function fallbackBoundary(center: { lat: number; lng: number }) {
  return [
    { lat: center.lat - 0.012, lng: center.lng - 0.018 },
    { lat: center.lat - 0.010, lng: center.lng + 0.018 },
    { lat: center.lat + 0.011, lng: center.lng + 0.020 },
    { lat: center.lat + 0.014, lng: center.lng - 0.004 },
    { lat: center.lat + 0.006, lng: center.lng - 0.020 }
  ];
}

function distanceFromLine(point: { lat: number; lng: number }, start: { lat: number; lng: number }, end: { lat: number; lng: number }) {
  const dx = end.lng - start.lng;
  const dy = end.lat - start.lat;
  if (dx === 0 && dy === 0) return Math.hypot(point.lng - start.lng, point.lat - start.lat);
  const progress = ((point.lng - start.lng) * dx + (point.lat - start.lat) * dy) / (dx * dx + dy * dy);
  const projected = { lng: start.lng + progress * dx, lat: start.lat + progress * dy };
  return Math.hypot(point.lng - projected.lng, point.lat - projected.lat);
}

function simplifyBoundary(points: Array<{ lat: number; lng: number }>, tolerance = 0.00045): Array<{ lat: number; lng: number }> {
  if (points.length <= 2) return points;

  let index = 0;
  let maxDistance = 0;

  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = distanceFromLine(points[i], points[0], points[points.length - 1]);
    if (distance > maxDistance) {
      index = i;
      maxDistance = distance;
    }
  }

  if (maxDistance > tolerance) {
    const left = simplifyBoundary(points.slice(0, index + 1), tolerance);
    const right = simplifyBoundary(points.slice(index), tolerance);
    return left.slice(0, -1).concat(right);
  }

  return [points[0], points[points.length - 1]];
}

function largestGeoJsonRing(geojson: any): Array<[number, number]> | null {
  if (!geojson) return null;
  if (geojson.type === "Polygon") return geojson.coordinates[0] ?? null;
  if (geojson.type === "MultiPolygon") {
    return geojson.coordinates
      .map((polygon: Array<Array<[number, number]>>) => polygon[0])
      .sort((a: Array<[number, number]>, b: Array<[number, number]>) => b.length - a.length)[0] ?? null;
  }
  return null;
}

async function fetchAccurateSuburbBoundary(suburb: Suburb): Promise<Suburb> {
  const query = encodeURIComponent(suburb.lookupLabel ?? `${suburb.name}, South Africa`);
  const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&polygon_geojson=1&format=jsonv2&limit=5&countrycodes=za`);
  if (!response.ok) return suburb;

  const results = await response.json();
  const result = results.find((item: any) => largestGeoJsonRing(item.geojson));
  const ring = largestGeoJsonRing(result?.geojson);
  if (!result || !ring) return suburb;

  const boundary = simplifyBoundary(
    ring.map(([lng, lat]) => ({ lat, lng })),
    0.00038
  );

  return {
    ...suburb,
    center: {
      lat: Number(result.lat) || suburb.center.lat,
      lng: Number(result.lon) || suburb.center.lng
    },
    boundary
  };
}

async function fetchSuburbSuggestions(query: string): Promise<SuburbSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const suburbPlaceTypes = new Set(["suburb", "neighbourhood", "neighborhood", "quarter", "residential", "locality", "village", "town"]);

  const localMatches = suburbs
    .filter((suburb) => suburb.name.toLowerCase().includes(trimmed.toLowerCase()))
    .map((suburb) => ({ ...suburb, label: suburb.lookupLabel ?? `${suburb.name}, South Africa` }));

  const response = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=8&bbox=16,-35,33,-22`
  );
  if (!response.ok) return localMatches;

  const data = await response.json();
  const remoteMatches = (data.features ?? [])
    .filter((feature: any) => {
      const properties = feature?.properties ?? {};
      return properties.countrycode === "ZA" && suburbPlaceTypes.has(String(properties.osm_value ?? "").toLowerCase());
    })
    .map((feature: any) => {
      const [lng, lat] = feature.geometry.coordinates;
      const name = feature.properties.name || feature.properties.city || trimmed;
      const location = [feature.properties.city, feature.properties.state, "South Africa"].filter(Boolean).join(", ");
      return {
        name,
        label: `${name}${location ? `, ${location}` : ""}`,
        lookupLabel: `${name}${location ? `, ${location}` : ""}`,
        center: { lat, lng },
        boundary: fallbackBoundary({ lat, lng })
      };
    });

  const unique = new Map<string, SuburbSuggestion>();
  [...localMatches, ...remoteMatches].forEach((suggestion) => {
    const key = `${suggestion.name.toLowerCase()}-${suggestion.label.toLowerCase()}`;
    if (!unique.has(key)) unique.set(key, suggestion);
  });

  return Array.from(unique.values()).slice(0, 8);
}

function pinForSuburb(suburbName: string, index: number) {
  const suburb = findSuburb(suburbName);
  const seed = suburb.name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) + index * 37;
  const latOffset = (((seed * 5) % 90) - 45) / 10000;
  const lngOffset = (((seed * 7) % 110) - 55) / 10000;
  return {
    lat: suburb.center.lat + latOffset,
    lng: suburb.center.lng + lngOffset
  };
}

function listingsForSuburb(listings: Listing[], suburbName: string) {
  return listings.filter((listing) => listing.suburb.toLowerCase().includes(suburbName.toLowerCase()));
}

const tileSize = 256;

function lonToTileX(lng: number, zoom: number) {
  return ((lng + 180) / 360) * 2 ** zoom;
}

function latToTileY(lat: number, zoom: number) {
  const radians = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * 2 ** zoom;
}

function tileXToLng(tileX: number, zoom: number) {
  return (tileX / 2 ** zoom) * 360 - 180;
}

function tileYToLat(tileY: number, zoom: number) {
  const radians = Math.atan(Math.sinh(Math.PI * (1 - (2 * tileY) / 2 ** zoom)));
  return (radians * 180) / Math.PI;
}

function listingPixelPosition(listing: Listing, center: { lat: number; lng: number }, zoom: number, width: number, height: number) {
  const centerX = lonToTileX(center.lng, zoom) * tileSize;
  const centerY = latToTileY(center.lat, zoom) * tileSize;
  const pointX = lonToTileX(listing.lng, zoom) * tileSize;
  const pointY = latToTileY(listing.lat, zoom) * tileSize;

  return {
    left: pointX - centerX + width / 2,
    top: pointY - centerY + height / 2
  };
}

function latLngPixelPosition(point: { lat: number; lng: number }, center: { lat: number; lng: number }, zoom: number, width: number, height: number) {
  const centerX = lonToTileX(center.lng, zoom) * tileSize;
  const centerY = latToTileY(center.lat, zoom) * tileSize;
  const pointX = lonToTileX(point.lng, zoom) * tileSize;
  const pointY = latToTileY(point.lat, zoom) * tileSize;

  return {
    left: pointX - centerX + width / 2,
    top: pointY - centerY + height / 2
  };
}

function BrandButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="pp-brand" type="button" onClick={onClick}>
      <span className="pp-brand-mark">P</span>
      <span>Private Pitch</span>
    </button>
  );
}

function HomePage({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="app-root">
      <header className="site-header">
        <div className="header-inner">
          <button className="brand brand-button" type="button">
            <span className="brand-mark">P</span>
            <span>Private Pitch</span>
          </button>
          <nav aria-label="Main navigation">
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
            <a href="#map-preview">Map preview</a>
          </nav>
          <div className="header-actions">
            <button className="button" type="button" onClick={onLogin}>Login</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <p className="eyebrow">For owners exploring a sale</p>
              <h1>Choose an agent before giving away your details</h1>
              <p className="lead">
                Put a private property brief in front of registered estate agents. They pitch for the opportunity, and
                you decide who is worth speaking to.
              </p>
              <div className="button-row">
                <button className="button" type="button" onClick={onLogin}>Create a private listing</button>
                <a className="ghost-button" href="#how">How it works</a>
              </div>
              <div className="hero-note">
                <div><strong>No exact address</strong><span>Agents see the area and property basics only.</span></div>
                <div><strong>No public profile</strong><span>Your name and contact details stay hidden.</span></div>
                <div><strong>No obligation</strong><span>Shortlist, decline, pause, or continue quietly.</span></div>
              </div>
            </div>

            <div className="market-preview" aria-label="Anonymous property listing preview">
              <div className="preview-photo" role="img" aria-label="Modern residential property exterior" />
              <div className="preview-card listing-preview-card">
                <div className="preview-card-head">
                  <span>Anonymous owner brief</span>
                  <strong>Live</strong>
                </div>
                <h3>Family home in Claremont</h3>
                <div className="preview-data">
                  <span>4 bed</span>
                  <span>3 bath</span>
                  <span>+- 310 m2</span>
                </div>
                <div className="address-mask">Exact address hidden</div>
              </div>
              <div className="preview-card proposal-preview-card">
                <div className="preview-card-head">
                  <span>New proposal</span>
                  <strong>2 min read</strong>
                </div>
                <p>
                  I have recent buyer demand in the school belt and would suggest a private first round before open
                  marketing.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="white-band">
          <div className="wrap">
            <div className="section-intro">
              <p className="eyebrow">How it works</p>
              <h2>One login, two workspaces</h2>
              <p>Owners create listings and review agent proposals. Agents search suburbs, view anonymous pins, and submit proposals from the map.</p>
            </div>
            <div className="pp-step-grid">
              <article><Icon name="home" /><h3>Owners create a listing</h3><p>They choose a suburb, property type, size, and price range. Exact address stays hidden.</p></article>
              <article><Icon name="map" /><h3>The listing appears on a suburb map</h3><p>The pin is randomly placed within the suburb outline, not on the owner’s actual property.</p></article>
              <article><Icon name="briefcase" /><h3>Agents submit proposals</h3><p>Agents search by suburb, view map pins or a list, and pitch for the opportunity.</p></article>
            </div>
          </div>
        </section>

        <section id="privacy">
          <div className="wrap split">
            <div>
              <p className="eyebrow">Privacy</p>
              <h2>Enough location context to pitch, not enough to identify the owner</h2>
              <p>Private Pitch shows suburb-level pins and broad property details. Name, phone, email, and exact address stay hidden until the owner approves contact sharing.</p>
            </div>
            <div className="privacy-grid">
              <article className="privacy-item"><Icon name="shield" /><div><h3>Private first</h3><p>Owner contact details are not shown in the agent map.</p></div></article>
              <article className="privacy-item"><Icon name="lock" /><div><h3>Address hidden</h3><p>Pins are intentionally approximate within the selected suburb.</p></div></article>
              <article className="privacy-item"><Icon name="message" /><div><h3>Proposal led</h3><p>Agents compete on strategy before a conversation begins.</p></div></article>
              <article className="privacy-item"><Icon name="users" /><div><h3>Owner controlled</h3><p>Owners choose which proposals deserve a response.</p></div></article>
            </div>
          </div>
        </section>

        <section id="map-preview" className="white-band">
          <div className="wrap">
            <div className="section-intro">
              <p className="eyebrow">Map preview</p>
              <h2>Anonymous suburb pins, with proposals beside the map</h2>
            </div>
            <MapWorkspace listings={initialListings} proposals={initialProposals} role="owner" selectedSuburb="Claremont" />
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-inner">
          <div className="footer-brand-block">
            <button className="brand brand-button" type="button"><span className="brand-mark">P</span><span>Private Pitch</span></button>
            <p>Private property listing for owners who want to compare agent proposals before sharing contact details.</p>
          </div>
          <div className="footer-links">
            <div><h4>Platform</h4><a href="#how">How it works</a><a href="#privacy">Privacy</a><a href="#map-preview">Map preview</a></div>
            <div><h4>Accounts</h4><button type="button" onClick={onLogin}>Login</button><a href="#top">Owners</a><a href="#top">Agents</a></div>
            <div><h4>Prototype</h4><a href="#map-preview">Suburb pins</a><a href="#privacy">Hidden address</a><a href="#how">Proposal flow</a></div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Private Pitch. All rights reserved.</span>
          <span>Built for private property owner introductions.</span>
        </div>
      </footer>
    </div>
  );
}

function LoginScreen({ onHome, onComplete }: { onHome: () => void; onComplete: (account: PrototypeAccount) => void }) {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [role, setRole] = React.useState<Role>("owner");
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [agency, setAgency] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [authStatus, setAuthStatus] = React.useState<string | null>(null);
  const [authBusy, setAuthBusy] = React.useState(false);
  const isSignup = mode === "signup";

  function authErrorMessage(error: { code?: string; message?: string }) {
    if (error.code === "23505" || error.message?.toLowerCase().includes("duplicate")) {
      return "An account already exists for this email. Please sign in.";
    }

    if (error.message?.toLowerCase().includes("row-level security")) {
      return "Supabase is blocking this action with Row Level Security. Run the prototype SQL again and choose Run without RLS.";
    }

    if (error.message?.toLowerCase().includes("could not find the table")) {
      return "Supabase tables are missing. Run the prototype SQL setup first, then try again.";
    }

    return error.message ? `Supabase error: ${error.message}` : "Supabase could not complete this request. Please try again.";
  }

  return (
    <main className="pp-login-page">
      <BrandButton onClick={onHome} />
      <section className="pp-login-card">
        <span className="pp-login-icon"><Icon name={isSignup ? role === "owner" ? "home" : "briefcase" : "lock"} /></span>
        <h1>{isSignup ? "Create your account" : "Sign in to Private Pitch"}</h1>

        {isSignup ? (
          <div className="pp-role-toggle" aria-label="Choose account type">
            <button className={role === "owner" ? "active" : ""} type="button" onClick={() => setRole("owner")}>
              <Icon name="home" />
              Property owner
            </button>
            <button className={role === "agent" ? "active" : ""} type="button" onClick={() => setRole("agent")}>
              <Icon name="briefcase" />
              Agent
            </button>
          </div>
        ) : null}

        <form
          className="auth-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setAuthBusy(true);
            setAuthStatus(null);

            const normalizedEmail = normalizeEmail(email);
            const accounts = loadAccounts();

            if (!normalizedEmail || !password) {
              setAuthStatus("Enter an email and password to continue.");
              setAuthBusy(false);
              return;
            }

            if (isSignup) {
              if (accounts.some((account) => account.email === normalizedEmail)) {
                setAuthStatus("An account already exists for this email. Please sign in.");
                setAuthBusy(false);
                return;
              }

              let account: PrototypeAccount = {
                agency: role === "agent" ? agency.trim() || "Private Pitch Realty" : undefined,
                email: normalizedEmail,
                name: name.trim() || (role === "owner" ? "Property owner" : "Agent"),
                password,
                role
              };

              if (supabase) {
                const { data, error } = await supabase
                  .from("pp_accounts")
                  .insert({
                    agency: account.agency ?? null,
                    email: account.email,
                    name: account.name,
                    password: account.password,
                    role: account.role
                  })
                  .select("id,email,password,role,name,agency")
                  .single();

                if (error) {
                  setAuthStatus(authErrorMessage(error));
                  setAuthBusy(false);
                  return;
                }

                account = data as PrototypeAccount;
              }

              saveAccounts([...accounts.filter((item) => item.email !== account.email), account]);
              writeStoredJson(sessionStorageKey, account.email);
              setAuthBusy(false);
              onComplete(account);
              return;
            }

            let account = accounts.find((candidate) => candidate.email === normalizedEmail && candidate.password === password) ?? null;

            if (supabase) {
              const { data, error } = await supabase
                .from("pp_accounts")
                .select("id,email,password,role,name,agency")
                .eq("email", normalizedEmail)
                .eq("password", password)
                .maybeSingle();

              if (error) {
                setAuthStatus(authErrorMessage(error));
                setAuthBusy(false);
                return;
              }

              account = data as PrototypeAccount | null;
            }

            if (!account) {
              setAuthStatus("No matching account found. Create an account first, or check your email and password.");
              setAuthBusy(false);
              return;
            }

            saveAccounts([...accounts.filter((item) => item.email !== account.email), account]);
            writeStoredJson(sessionStorageKey, account.email);
            setAuthBusy(false);
            onComplete(account);
          }}
        >
          {isSignup ? (
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder={role === "owner" ? "Your name" : "Agent name"} />
            </label>
          ) : null}
          {isSignup && role === "agent" ? (
            <label>
              Agency
              <input value={agency} onChange={(event) => setAgency(event.target.value)} placeholder="Agency name" />
            </label>
          ) : null}
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder={isSignup ? "you@example.com" : "Enter your email"} type="email" />
          </label>
          <label>
            Password
            <span className="password-field">
              <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "Create a password" : "Enter your password"} type={showPassword ? "text" : "password"} />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                type="button"
                onClick={() => setShowPassword((current) => !current)}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} />
              </button>
            </span>
          </label>
          {authStatus && <p className="save-message">{authStatus}</p>}
          <button className="button" type="submit" disabled={authBusy}>{authBusy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}</button>
          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "Need an account?"}
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setAuthStatus(null);
              }}
            >
              {isSignup ? "Sign in" : "Create one"}
            </button>
          </p>
          <button className="ghost-button full" type="button" onClick={onHome}>Back to website</button>
        </form>
      </section>
    </main>
  );
}

function AppHeader({ role, onHome }: { role: Role; onHome: () => void }) {
  return (
    <header className="pp-app-header">
      <BrandButton onClick={onHome} />
      <div className="pp-header-meta">
        <span>{role === "owner" ? "Property owner workspace" : "Agent workspace"}</span>
        <button className="ghost-button" type="button" onClick={onHome}>Back to website</button>
      </div>
    </header>
  );
}

function SidebarTabs<T extends string>({
  items,
  active,
  onChange
}: {
  items: Array<{ id: T; label: string; icon: IconName }>;
  active: T;
  onChange: (tab: T) => void;
}) {
  return (
    <aside className="pp-sidebar">
      {items.map((item) => (
        <button className={active === item.id ? "active" : ""} key={item.id} type="button" onClick={() => onChange(item.id)}>
          <Icon name={item.icon} />
          {item.label}
        </button>
      ))}
    </aside>
  );
}

function OwnerDashboard({
  listings,
  proposals,
  onAddListing,
  onHome,
  supabaseStatus
}: {
  listings: Listing[];
  proposals: Proposal[];
  onAddListing: (listing: Omit<Listing, "id" | "lat" | "lng" | "listedAgo">) => void | Promise<void>;
  onHome: () => void;
  supabaseStatus?: string | null;
}) {
  const [tab, setTab] = React.useState<OwnerTab>("create");
  const latestSuburb = listings[listings.length - 1]?.suburb ?? "Claremont";

  return (
    <div className="pp-app-shell">
      <AppHeader role="owner" onHome={onHome} />
      <div className="pp-app-body">
        <SidebarTabs
          active={tab}
          onChange={setTab}
          items={[
            { id: "create", label: "Create a listing", icon: "home" },
            { id: "map", label: "Map", icon: "map" }
          ]}
        />
        <main className="pp-workspace">
          {supabaseStatus ? <div className="pp-status-banner">{supabaseStatus}</div> : null}
          {tab === "create" ? (
            <CreateListingPanel onAddListing={onAddListing} onOpenMap={() => setTab("map")} />
          ) : (
            <MapWorkspace listings={listings} proposals={proposals} role="owner" selectedSuburb={latestSuburb} />
          )}
        </main>
      </div>
    </div>
  );
}

function CreateListingPanel({
  onAddListing,
  onOpenMap
}: {
  onAddListing: (listing: Omit<Listing, "id" | "lat" | "lng" | "listedAgo">) => void | Promise<void>;
  onOpenMap: () => void;
}) {
  const [suburb, setSuburb] = React.useState("Claremont");
  const [type, setType] = React.useState("Family home");
  const [size, setSize] = React.useState("");
  const [range, setRange] = React.useState("");
  const [timing, setTiming] = React.useState("Next 3 months");
  const [note, setNote] = React.useState("");
  const [saved, setSaved] = React.useState(false);

  return (
    <section className="pp-panel">
      <div className="pp-panel-intro">
        <p className="eyebrow">Create a listing</p>
        <h2>Place an anonymous listing into a suburb</h2>
        <p>The map pin is randomly placed inside the suburb so agents get area context without seeing the exact address.</p>
      </div>
      <form
        className="pp-listing-form"
        onSubmit={async (event) => {
          event.preventDefault();
          await onAddListing({ suburb, type, size: size || "4 bed, 3 bath", range: range || "R3.4m - R3.8m", timing, note: note || "Owner wants to compare serious proposals before sharing contact details." });
          setSaved(true);
        }}
      >
        <label>
          Suburb
          <select value={suburb} onChange={(event) => setSuburb(event.target.value)}>
            {suburbs.map((item) => <option key={item.name}>{item.name}</option>)}
          </select>
        </label>
        <label>
          Property type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option>Family home</option>
            <option>Townhouse</option>
            <option>Apartment</option>
            <option>Vacant land</option>
          </select>
        </label>
        <label>
          Size
          <input value={size} onChange={(event) => setSize(event.target.value)} placeholder="4 bed, 3 bath" />
        </label>
        <label>
          Price range
          <input value={range} onChange={(event) => setRange(event.target.value)} placeholder="R3.4m - R3.8m" />
        </label>
        <label>
          Timeline
          <select value={timing} onChange={(event) => setTiming(event.target.value)}>
            <option>Quietly exploring</option>
            <option>Next 3 months</option>
            <option>This year</option>
            <option>Flexible</option>
          </select>
        </label>
        <label className="full">
          Note for agents
          <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="We are quietly exploring selling and would like to compare agent proposals first." />
        </label>
        <div className="privacy-reminder full">Hidden from agents: owner name, phone, email, exact address, and street number.</div>
        <button className="button" type="submit">Add listing to map</button>
        <button className="ghost-button" type="button" onClick={onOpenMap}>Open map</button>
        {saved && <p className="save-message full">Listing added. The pin is approximate inside {suburb}.</p>}
      </form>
    </section>
  );
}

function AgentDashboard({
  listings,
  proposals,
  onAddProposal,
  onHome,
  supabaseStatus
}: {
  listings: Listing[];
  proposals: Proposal[];
  onAddProposal: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
  onHome: () => void;
  supabaseStatus?: string | null;
}) {
  const [tab, setTab] = React.useState<AgentTab>("map");
  const [searchSuburb, setSearchSuburb] = React.useState<Suburb>(findSuburb("Claremont"));
  const [displayMode, setDisplayMode] = React.useState<DisplayMode>("map");

  return (
    <div className="pp-app-shell">
      <AppHeader role="agent" onHome={onHome} />
      <div className="pp-app-body">
        <SidebarTabs
          active={tab}
          onChange={setTab}
          items={[
            { id: "proposals", label: "Proposals", icon: "message" },
            { id: "map", label: "Map", icon: "map" }
          ]}
        />
        <main className="pp-workspace">
          {supabaseStatus ? <div className="pp-status-banner">{supabaseStatus}</div> : null}
          <AgentSearchBar searchSuburb={searchSuburb} setSearchSuburb={setSearchSuburb} displayMode={displayMode} setDisplayMode={setDisplayMode} />
          {tab === "map" ? (
            <MapWorkspace
              listings={listings}
              proposals={proposals}
              role="agent"
              selectedPlace={searchSuburb}
              selectedSuburb={searchSuburb.name}
              displayMode={displayMode}
              onSubmitProposal={onAddProposal}
            />
          ) : (
            <AgentProposalPanel listings={listings} proposals={proposals} onSubmitProposal={onAddProposal} />
          )}
        </main>
      </div>
    </div>
  );
}

function AgentSearchBar({
  searchSuburb,
  setSearchSuburb,
  displayMode,
  setDisplayMode
}: {
  searchSuburb: Suburb;
  setSearchSuburb: (value: Suburb) => void;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<SuburbSuggestion[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasTyped, setHasTyped] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const handle = window.setTimeout(async () => {
      if (!hasTyped || query.trim().length < 2) {
        setSuggestions([]);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);
      try {
        const results = await fetchSuburbSuggestions(query);
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(true);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [hasTyped, query]);

  return (
    <div className="pp-searchbar">
      <label className="pp-autocomplete">
        <Icon name="search" />
        <input
          autoComplete="off"
          onBlur={() => window.setTimeout(() => setIsOpen(false), 140)}
          onChange={(event) => {
            setHasTyped(true);
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (hasTyped && query.trim().length >= 2) setIsOpen(true);
          }}
          placeholder="Search any suburb in South Africa"
          value={query}
        />
        {isOpen && (suggestions.length > 0 || isLoading) && (
          <div className="pp-suggestion-menu">
            {isLoading && <span className="pp-suggestion-status">Searching suburbs...</span>}
            {suggestions.map((suggestion) => (
              <button
                key={`${suggestion.name}-${suggestion.center.lat}-${suggestion.center.lng}`}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setSearchSuburb(suggestion);
                  setQuery(suggestion.name);
                  setHasTyped(false);
                  setIsOpen(false);
                }}
              >
                <span className="pp-suggestion-name">{suggestion.name}</span>
                <span>{suggestion.label}</span>
              </button>
            ))}
          </div>
        )}
      </label>
      <div className="pp-view-toggle">
        <button className={displayMode === "map" ? "active" : ""} type="button" onClick={() => setDisplayMode("map")}>Map</button>
        <button className={displayMode === "list" ? "active" : ""} type="button" onClick={() => setDisplayMode("list")}>List</button>
      </div>
    </div>
  );
}

function MapWorkspace({
  listings,
  proposals,
  role,
  selectedPlace,
  selectedSuburb,
  displayMode = "map",
  onSubmitProposal
}: {
  listings: Listing[];
  proposals: Proposal[];
  role: Role;
  selectedPlace?: Suburb;
  selectedSuburb: string;
  displayMode?: DisplayMode;
  onSubmitProposal?: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
}) {
  const visibleListings = role === "agent" ? listingsForSuburb(listings, selectedSuburb) : listings;
  const [selectedListingId, setSelectedListingId] = React.useState(visibleListings[0]?.id ?? listings[0]?.id ?? "");
  const [hoveredListingId, setHoveredListingId] = React.useState<string | null>(null);
  const selectedListing = visibleListings.find((listing) => listing.id === selectedListingId) ?? visibleListings[0];

  React.useEffect(() => {
    if (visibleListings[0] && !visibleListings.some((listing) => listing.id === selectedListingId)) {
      setSelectedListingId(visibleListings[0].id);
    }
  }, [selectedListingId, visibleListings]);

  if (displayMode === "list") {
    return (
      <section className="pp-map-layout list-only">
        <ListingList listings={visibleListings} proposals={proposals} selectedListingId={selectedListing?.id} onSelect={setSelectedListingId} />
        <ListingDetail listing={selectedListing} proposals={proposals} role={role} onSubmitProposal={onSubmitProposal} />
      </section>
    );
  }

  return (
    <section className="pp-map-layout">
      <div className="pp-map-card">
        <MapPreview
          hoveredListingId={hoveredListingId}
          listings={visibleListings}
          selectedPlace={selectedPlace}
          selectedListingId={selectedListing?.id}
          selectedSuburb={selectedSuburb}
          onSelect={setSelectedListingId}
        />
      </div>
      <aside className="pp-map-side">
        {role === "owner" ? (
          <OwnerMapPanel
            hoveredListingId={hoveredListingId}
            listings={listings}
            proposals={proposals}
            selectedListingId={selectedListing?.id}
            onHoverListing={setHoveredListingId}
            onSelectListing={setSelectedListingId}
          />
        ) : (
          <ListingDetail listing={selectedListing} proposals={proposals} role={role} onSubmitProposal={onSubmitProposal} />
        )}
      </aside>
    </section>
  );
}

function MapPreview({
  hoveredListingId,
  listings,
  selectedPlace,
  selectedSuburb,
  selectedListingId,
  onSelect,
  compact = false
}: {
  hoveredListingId?: string | null;
  listings: Listing[];
  selectedPlace?: Suburb;
  selectedSuburb: string;
  selectedListingId?: string;
  onSelect?: (id: string) => void;
  compact?: boolean;
}) {
  const [zoom, setZoom] = React.useState(compact ? 10 : 12);
  const [resolvedSuburbs, setResolvedSuburbs] = React.useState<Record<string, Suburb>>({});
  const requestedBoundaries = React.useRef<Set<string>>(new Set());
  const mapRef = React.useRef<HTMLDivElement | null>(null);
  const [mapSize, setMapSize] = React.useState({ width: 900, height: compact ? 520 : 620 });
  const selectedListing = listings.find((listing) => listing.id === selectedListingId);
  const selectedSuburbData = resolvedSuburbs[selectedSuburb] ?? (selectedPlace?.name === selectedSuburb ? selectedPlace : findSuburb(selectedSuburb));
  const selectedSuburbCenter = selectedSuburbData.center;
  const [center, setCenter] = React.useState(selectedListing ? { lat: selectedListing.lat, lng: selectedListing.lng } : selectedSuburbCenter);
  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    centerPixelX: number;
    centerPixelY: number;
  } | null>(null);
  const mapWidth = mapSize.width;
  const mapHeight = mapSize.height;

  React.useEffect(() => {
    const node = mapRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      setMapSize({
        width: Math.max(320, Math.round(rect.width)),
        height: Math.max(420, Math.round(rect.height))
      });
    };

    updateSize();

    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (selectedListing) {
      setCenter({ lat: selectedListing.lat, lng: selectedListing.lng });
    }
  }, [selectedListing?.id]);

  React.useEffect(() => {
    if (!selectedListing) {
      setCenter(selectedSuburbCenter);
    }
  }, [selectedSuburb, selectedListing, selectedSuburbCenter.lat, selectedSuburbCenter.lng]);

  const focusedSuburbs = React.useMemo(() => {
    return Array.from(new Set([selectedSuburb, ...listings.map((listing) => listing.suburb)]));
  }, [listings, selectedSuburb]);

  React.useEffect(() => {
    focusedSuburbs.forEach((name) => {
      if (requestedBoundaries.current.has(name)) return;

      const suburb = selectedPlace?.name === name ? selectedPlace : suburbs.find((item) => item.name === name) ?? {
        name,
        center: selectedSuburbData.center,
        boundary: fallbackBoundary(selectedSuburbData.center)
      };

      requestedBoundaries.current.add(name);
      fetchAccurateSuburbBoundary(suburb)
        .then((accurateSuburb) => {
          setResolvedSuburbs((current) => ({ ...current, [name]: accurateSuburb }));
        })
        .catch(() => {
          setResolvedSuburbs((current) => ({ ...current, [name]: suburb }));
        });
    });
  }, [focusedSuburbs, selectedPlace, selectedSuburbData.center]);

  const centerTileX = lonToTileX(center.lng, zoom);
  const centerTileY = latToTileY(center.lat, zoom);
  const centerPixelX = centerTileX * tileSize;
  const centerPixelY = centerTileY * tileSize;
  const startTileX = Math.floor((centerPixelX - mapWidth / 2) / tileSize);
  const endTileX = Math.floor((centerPixelX + mapWidth / 2) / tileSize);
  const startTileY = Math.floor((centerPixelY - mapHeight / 2) / tileSize);
  const endTileY = Math.floor((centerPixelY + mapHeight / 2) / tileSize);
  const tiles = [];

  for (let x = startTileX; x <= endTileX; x += 1) {
    for (let y = startTileY; y <= endTileY; y += 1) {
      tiles.push({
        key: `${zoom}-${x}-${y}`,
        src: `https://a.basemaps.cartocdn.com/light_nolabels/${zoom}/${x}/${y}.png`,
        left: x * tileSize - (centerPixelX - mapWidth / 2),
        top: y * tileSize - (centerPixelY - mapHeight / 2)
      });
    }
  }

  const suburbOverlays = focusedSuburbs.map((name) => {
    return resolvedSuburbs[name] ?? (selectedPlace?.name === name ? selectedPlace : suburbs.find((suburb) => suburb.name === name));
  }).filter((suburb): suburb is Suburb => Boolean(suburb));

  return (
    <div
      className={`pp-map ${compact ? "compact" : ""}`}
      ref={mapRef}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          centerPixelX,
          centerPixelY
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const nextCenterPixelX = drag.centerPixelX - (event.clientX - drag.startX);
        const nextCenterPixelY = drag.centerPixelY - (event.clientY - drag.startY);
        setCenter({
          lat: tileYToLat(nextCenterPixelY / tileSize, zoom),
          lng: tileXToLng(nextCenterPixelX / tileSize, zoom)
        });
      }}
      onPointerUp={(event) => {
        if (dragRef.current?.pointerId === event.pointerId) {
          dragRef.current = null;
        }
      }}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
    >
      <div className="pp-map-toolbar">
        <span><Icon name="map" /> {selectedSuburb}</span>
        <span>{listings.length} private {listings.length === 1 ? "pin" : "pins"}</span>
      </div>
      <div className="pp-tile-stage" role="img" aria-label="OpenStreetMap-style South Africa suburb map with anonymous listing pins">
        {tiles.map((tile) => (
          <img
            alt=""
            className="pp-map-tile"
            draggable={false}
            key={tile.key}
            src={tile.src}
            style={{ left: tile.left, top: tile.top }}
          />
        ))}
      </div>
      <svg className="pp-suburb-overlay" viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-hidden="true">
        {suburbOverlays.map((suburb) => {
          const points = suburb.boundary
            .map((point) => latLngPixelPosition(point, center, zoom, mapWidth, mapHeight))
            .map((point) => `${point.left},${point.top}`)
            .join(" ");
          const label = latLngPixelPosition(suburb.center, center, zoom, mapWidth, mapHeight);
          return (
            <g key={suburb.name}>
              <polygon className={suburb.name === selectedSuburb ? "active" : ""} points={points} />
              <text x={label.left} y={label.top}>{suburb.name}</text>
            </g>
          );
        })}
      </svg>
      <div className="pp-pins" aria-label="Private property pins">
        {listings.map((listing) => {
          const position = listingPixelPosition(listing, center, zoom, mapWidth, mapHeight);
          const isVisible = position.left > -40 && position.left < mapWidth + 40 && position.top > -40 && position.top < mapHeight + 40;
          if (!isVisible) return null;
          return (
            <button
              className={selectedListingId === listing.id || hoveredListingId === listing.id ? "pp-pin selected" : "pp-pin"}
              key={listing.id}
              style={{ left: `${(position.left / mapWidth) * 100}%`, top: `${(position.top / mapHeight) * 100}%` }}
              type="button"
              onClick={() => onSelect?.(listing.id)}
              title={`${listing.type} in ${listing.suburb}`}
            >
              <span />
            </button>
          );
        })}
      </div>
      <div className="pp-zoom-controls" aria-label="Map zoom controls">
        <button type="button" onClick={() => setZoom((value) => Math.min(value + 1, 15))}>+</button>
        <button type="button" onClick={() => setZoom((value) => Math.max(value - 1, 8))}>−</button>
      </div>
      <div className="pp-map-attribution">© OpenStreetMap contributors · CARTO</div>
    </div>
  );
}

function ListingList({
  listings,
  proposals,
  selectedListingId,
  onSelect
}: {
  listings: Listing[];
  proposals: Proposal[];
  selectedListingId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="pp-list-panel">
      <h3>Private listings</h3>
      {listings.length === 0 ? <p>No listings in this suburb yet.</p> : null}
      {listings.map((listing) => (
        <button className={selectedListingId === listing.id ? "selected" : ""} key={listing.id} type="button" onClick={() => onSelect(listing.id)}>
          <span className="status-badge">{listing.suburb}</span>
          <strong>{listing.type}</strong>
          <span>{listing.size} · {listing.range}</span>
          <small>{proposals.filter((proposal) => proposal.listingId === listing.id).length} proposals · {listing.listedAgo}</small>
        </button>
      ))}
    </div>
  );
}

function ListingDetail({
  listing,
  proposals,
  role,
  onSubmitProposal
}: {
  listing?: Listing;
  proposals: Proposal[];
  role: Role;
  onSubmitProposal?: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
}) {
  const [pitch, setPitch] = React.useState("");
  const [saved, setSaved] = React.useState(false);

  if (!listing) {
    return <article className="pp-detail-card"><h3>No listing selected</h3><p>Search another suburb or create a listing first.</p></article>;
  }

  const count = proposals.filter((proposal) => proposal.listingId === listing.id).length;

  return (
    <article className="pp-detail-card">
      <span className="status-badge">{listing.suburb}</span>
      <h3>{listing.type}</h3>
      <p>{listing.size} · {listing.range}</p>
      <div className="pp-detail-grid">
        <div><strong>Timing</strong><span>{listing.timing}</span></div>
        <div><strong>Listed</strong><span>{listing.listedAgo}</span></div>
        <div><strong>Proposals</strong><span>{count}</span></div>
      </div>
      <p>{listing.note}</p>
      {role === "agent" && onSubmitProposal ? (
        <form
          className="pp-proposal-form"
          onSubmit={async (event) => {
            event.preventDefault();
            await onSubmitProposal({ listingId: listing.id, pitch: pitch || "I can share a suburb-specific pricing view and private buyer strategy before any contact unlock." });
            setPitch("");
            setSaved(true);
          }}
        >
          <label>
            Submit proposal
            <textarea value={pitch} onChange={(event) => setPitch(event.target.value)} placeholder="Write a short suburb-specific proposal for the owner." />
          </label>
          <button className="button" type="submit">Submit proposal</button>
          {saved && <p className="save-message">Proposal submitted to the owner.</p>}
        </form>
      ) : null}
    </article>
  );
}

function ProposalInbox({ listings, proposals }: { listings: Listing[]; proposals: Proposal[] }) {
  return (
    <div className="pp-proposal-inbox">
      <div className="pp-side-head">
        <p className="eyebrow">Agent proposals</p>
        <h3>Proposal inbox</h3>
      </div>
      <div className="pp-scroll-list">
        {proposals.map((proposal) => {
          const listing = listings.find((item) => item.id === proposal.listingId);
          return (
            <article className="pp-proposal-card" key={proposal.id}>
              <span className="status-badge">{proposal.status}</span>
              <h4>{proposal.agent}</h4>
              <p>{proposal.agency} · {listing?.type} in {listing?.suburb}</p>
              <p>{proposal.pitch}</p>
              <div className="proposal-actions">
                <button className="button" type="button">Shortlist</button>
                <button type="button">Decline</button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function OwnerMapPanel({
  listings,
  proposals,
  selectedListingId,
  hoveredListingId,
  onSelectListing,
  onHoverListing
}: {
  listings: Listing[];
  proposals: Proposal[];
  selectedListingId?: string;
  hoveredListingId: string | null;
  onSelectListing: (id: string) => void;
  onHoverListing: (id: string | null) => void;
}) {
  return (
    <div className="pp-owner-map-panel">
      <div className="pp-side-head">
        <p className="eyebrow">Your map</p>
        <h3>Listed properties</h3>
        <p>Click a property to move the map to that pin. Hover to highlight it.</p>
      </div>
      <div className="pp-owner-property-list">
        {listings.map((listing) => (
          <button
            className={selectedListingId === listing.id || hoveredListingId === listing.id ? "selected" : ""}
            key={listing.id}
            onClick={() => onSelectListing(listing.id)}
            onMouseEnter={() => onHoverListing(listing.id)}
            onMouseLeave={() => onHoverListing(null)}
            type="button"
          >
            <span className="status-badge">{listing.suburb}</span>
            <strong>{listing.type}</strong>
            <span>{listing.size} · {listing.range}</span>
            <small>{proposals.filter((proposal) => proposal.listingId === listing.id).length} proposals · {listing.listedAgo}</small>
          </button>
        ))}
      </div>
      <ProposalInbox listings={listings} proposals={proposals} />
    </div>
  );
}

function AgentProposalPanel({
  listings,
  proposals,
  onSubmitProposal
}: {
  listings: Listing[];
  proposals: Proposal[];
  onSubmitProposal: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
}) {
  const [listingId, setListingId] = React.useState(listings[0]?.id ?? "");
  const listing = listings.find((item) => item.id === listingId);

  return (
    <section className="pp-panel">
      <div className="pp-panel-intro">
        <p className="eyebrow">Proposals</p>
        <h2>Submit or review your proposals</h2>
        <p>Select a private listing and send a short proposal. Owner contact details stay hidden until approval.</p>
      </div>
      <div className="pp-proposal-layout">
        <div>
          <label className="pp-field">
            Private listing
            <select value={listingId} onChange={(event) => setListingId(event.target.value)}>
              {listings.map((item) => <option value={item.id} key={item.id}>{item.type} in {item.suburb}</option>)}
            </select>
          </label>
          <ListingDetail listing={listing} proposals={proposals} role="agent" onSubmitProposal={onSubmitProposal} />
        </div>
        <div className="pp-list-panel">
          <h3>Submitted proposals</h3>
          {proposals.map((proposal) => {
            const item = listings.find((candidate) => candidate.id === proposal.listingId);
            return (
              <article className="pp-mini-proposal" key={proposal.id}>
                <span>{proposal.status}</span>
                <strong>{item?.type} in {item?.suburb}</strong>
                <p>{proposal.pitch}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function App() {
  const [currentAccount, setCurrentAccount] = React.useState<PrototypeAccount | null>(() => loadSessionAccount());
  const [view, setView] = React.useState<View>("home");
  const [listings, setListings] = React.useState<Listing[]>(() => readStoredJson<Listing[]>(listingsStorageKey, initialListings));
  const [proposals, setProposals] = React.useState<Proposal[]>(() => readStoredJson<Proposal[]>(proposalsStorageKey, initialProposals));
  const [supabaseStatus, setSupabaseStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    writeStoredJson(listingsStorageKey, listings);
  }, [listings]);

  React.useEffect(() => {
    writeStoredJson(proposalsStorageKey, proposals);
  }, [proposals]);

  React.useEffect(() => {
    if (!hasSupabaseConfig() || !supabase) return;

    let cancelled = false;
    async function loadRemoteData() {
      const [remoteListings, remoteProposals] = await Promise.all([fetchRemoteListings(), fetchRemoteProposals()]);
      if (cancelled) return;

      if (remoteListings && remoteProposals) {
        setListings(remoteListings);
        setProposals(remoteProposals);
        setSupabaseStatus(null);
      } else {
        setSupabaseStatus("Supabase tables are not ready yet. Run supabase/prototype.sql once.");
      }
    }

    loadRemoteData();
    return () => {
      cancelled = true;
    };
  }, []);

  async function addListing(listing: Omit<Listing, "id" | "lat" | "lng" | "listedAgo">) {
    const point = pinForSuburb(listing.suburb, listings.length + 1);
    if (supabase) {
      const { data, error } = await supabase
        .from("pp_listings")
        .insert({
          lat: point.lat,
          lng: point.lng,
          note: listing.note,
          owner_account_id: currentAccount?.id ?? null,
          price_range: listing.range,
          property_type: listing.type,
          size: listing.size,
          suburb: listing.suburb,
          timing: listing.timing
        })
        .select("id,suburb,property_type,size,price_range,timing,note,lat,lng,created_at")
        .single();

      if (error) {
        setSupabaseStatus("Could not save listing to Supabase. Run supabase/prototype.sql once.");
        return;
      }

      setListings((current) => [remoteListingToListing(data as RemoteListingRow), ...current]);
      return;
    }

    setListings((current) => [
      ...current,
      {
        ...listing,
        id: `${listing.suburb.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        listedAgo: "Just now",
        lat: point.lat,
        lng: point.lng
      }
    ]);
  }

  async function addProposal(proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) {
    if (supabase) {
      const { data, error } = await supabase
        .from("pp_proposals")
        .insert({
          agency: currentAccount?.agency || "Private Pitch Realty",
          agent_account_id: currentAccount?.id ?? null,
          agent_name: currentAccount?.name || "Agent",
          listing_id: proposal.listingId,
          pitch: proposal.pitch,
          status: "Submitted"
        })
        .select("id,listing_id,agent_name,agency,status,pitch,created_at")
        .single();

      if (error) {
        setSupabaseStatus("Could not save proposal to Supabase. Run supabase/prototype.sql once.");
        return;
      }

      setProposals((current) => [remoteProposalToProposal(data as RemoteProposalRow), ...current]);
      return;
    }

    setProposals((current) => [
      ...current,
      {
        ...proposal,
        id: `proposal-${Date.now()}`,
        agent: currentAccount?.name || "Agent",
        agency: currentAccount?.agency || "Private Pitch Realty",
        status: "Submitted"
      }
    ]);
  }

  if (view === "login") {
    return (
      <LoginScreen
        onHome={() => setView("home")}
        onComplete={(account) => {
          setCurrentAccount(account);
          setView(account.role);
        }}
      />
    );
  }

  if (view === "owner") {
    return <OwnerDashboard listings={listings} proposals={proposals} onAddListing={addListing} onHome={() => setView("home")} supabaseStatus={supabaseStatus} />;
  }

  if (view === "agent") {
    return <AgentDashboard listings={listings} proposals={proposals} onAddProposal={addProposal} onHome={() => setView("home")} supabaseStatus={supabaseStatus} />;
  }

  return <HomePage onLogin={() => setView("login")} />;
}
