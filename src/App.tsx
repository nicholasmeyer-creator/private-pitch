import * as React from "react";
import { generateAnonymousPin, type ApprovedBounds, type SupportedGeometry } from "@/lib/anonymous-pin";
import { hasSupabaseConfig, supabase } from "./supabaseClient";
type Role = "owner" | "agent" | "admin";
type View = "home" | "login" | "owner" | "agent" | "admin";
type OwnerTab = "overview" | "properties" | "create" | "map" | "proposals" | "notifications" | "settings";
type AgentTab = "overview" | "opportunities" | "map" | "proposals" | "notifications" | "profile" | "settings";
type DisplayMode = "map" | "list";
type AuthMode = "login" | "signup";
type ConfirmationState = {
  email: string;
  resendMessage?: string;
};

type IconName = "briefcase" | "eye" | "eyeOff" | "home" | "lock" | "map" | "message" | "search" | "shield" | "users";

type Suburb = {
  active: boolean;
  bounds?: ApprovedBounds;
  city: string;
  countryCode: "ZA";
  geometry?: SupportedGeometry;
  geometrySource: string;
  geometryVersion: string;
  id: string;
  name: string;
  province: string;
  slug: string;
  lookupLabel?: string;
  center: { lat: number; lng: number };
  boundary: Array<{ lat: number; lng: number }>;
};

type SuburbSuggestion = Suburb & {
  label: string;
};

type Listing = {
  id: string;
  anonymousPinGeneratedAt?: string;
  anonymousPinStrategy?: string;
  anonymousPinVersion?: string;
  status: "active" | "archived" | "closed" | "matched" | "paused";
  suburb: string;
  suburbId?: string;
  type: string;
  size: string;
  range: string;
  timing: string;
  note: string;
  listedAgo: string;
  lat: number;
  lng: number;
};

type ListingInput = {
  note: string;
  range: string;
  selectedSuburb: Suburb;
  size: string;
  suburb: string;
  suburbId?: string;
  timing: string;
  type: string;
};

type Proposal = {
  acceptedAt?: string;
  id: string;
  listingId: string;
  agent: string;
  agency: string;
  commission?: string;
  contactShared?: boolean;
  marketingPlan?: string;
  status: "Accepted" | "Contact shared" | "Declined" | "New" | "Shortlisted" | "Submitted" | "Viewed" | "Withdrawn";
  submittedAt?: string;
  timeline?: string;
  valuation?: string;
  experience?: string;
  viewedAt?: string;
  shortlistedAt?: string;
  declinedAt?: string;
  pitch: string;
};

type PrototypeAccount = {
  id?: string;
  agency?: string;
  email: string;
  name: string;
  onboardingComplete?: boolean;
  password?: string;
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
    active: true,
    bounds: { north: -33.9672, south: -34.0008, east: 18.4894, west: 18.4388 },
    city: "Cape Town",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-claremont-cpt-wc",
    name: "Claremont",
    province: "Western Cape",
    slug: "claremont-cape-town-western-cape",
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
    active: true,
    bounds: { north: -33.9536, south: -33.9854, east: 18.4734, west: 18.4228 },
    city: "Cape Town",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-newlands-cpt-wc",
    name: "Newlands",
    province: "Western Cape",
    slug: "newlands-cape-town-western-cape",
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
    active: true,
    bounds: { north: -33.9464, south: -33.9807, east: 18.5068, west: 18.4514 },
    city: "Cape Town",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-rondebosch-cpt-wc",
    name: "Rondebosch",
    province: "Western Cape",
    slug: "rondebosch-cape-town-western-cape",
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
    active: true,
    bounds: { north: -33.9054, south: -33.9334, east: 18.4106, west: 18.3678 },
    city: "Cape Town",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-sea-point-cpt-wc",
    name: "Sea Point",
    province: "Western Cape",
    slug: "sea-point-cape-town-western-cape",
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
    active: true,
    bounds: { north: -25.7652, south: -25.8054, east: 28.2742, west: 28.2046 },
    city: "Pretoria",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-waterkloof-pretoria-gp",
    name: "Waterkloof",
    province: "Gauteng",
    slug: "waterkloof-pretoria-gauteng",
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
    active: true,
    bounds: { north: -33.9068, south: -33.9662, east: 18.9258, west: 18.8020 },
    city: "Stellenbosch",
    countryCode: "ZA",
    geometrySource: "Approved internal suburb bounds fallback; replace with imported OSM-compatible GeoJSON before production expansion",
    geometryVersion: "fallback-2026-07",
    id: "suburb-stellenbosch-wc",
    name: "Stellenbosch",
    province: "Western Cape",
    slug: "stellenbosch-western-cape",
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
    anonymousPinGeneratedAt: "2026-07-07T08:00:00.000Z",
    anonymousPinStrategy: "approved_bounds",
    anonymousPinVersion: "anonymous-pin-v1",
    status: "active",
    suburb: "Claremont",
    suburbId: "suburb-claremont-cpt-wc",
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
    anonymousPinGeneratedAt: "2026-07-07T09:30:00.000Z",
    anonymousPinStrategy: "approved_bounds",
    anonymousPinVersion: "anonymous-pin-v1",
    status: "active",
    suburb: "Sea Point",
    suburbId: "suburb-sea-point-cpt-wc",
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
    anonymousPinGeneratedAt: "2026-07-04T12:00:00.000Z",
    anonymousPinStrategy: "approved_bounds",
    anonymousPinVersion: "anonymous-pin-v1",
    status: "active",
    suburb: "Waterkloof",
    suburbId: "suburb-waterkloof-pretoria-gp",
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
    commission: "1.75% plus VAT",
    experience: "12 years in Claremont and Newlands family homes.",
    marketingPlan: "Quiet buyer-match round, school-belt buyer shortlist, then a controlled digital launch if needed.",
    status: "New",
    submittedAt: "2026-07-07T09:00:00.000Z",
    timeline: "Two-week private buyer campaign",
    valuation: "R3.55m - R3.75m",
    pitch: "I have active buyer demand in the school belt and would begin with a quiet buyer-match round."
  },
  {
    id: "proposal-2",
    listingId: "claremont-family",
    agent: "Daniel Jacobs",
    agency: "Table Mountain Estates",
    commission: "1.5% plus VAT",
    experience: "Specialist in Cape Town southern suburbs, with recent school-belt sales.",
    marketingPlan: "Pricing review, buyer database preview, professional media, then public launch only if approved.",
    status: "Shortlisted",
    shortlistedAt: "2026-07-07T11:00:00.000Z",
    submittedAt: "2026-07-07T09:30:00.000Z",
    timeline: "Three-week campaign plan",
    valuation: "R3.45m - R3.8m",
    pitch: "I specialise in Claremont family homes and can give a pricing view before any contact unlock."
  },
  {
    id: "proposal-3",
    listingId: "waterkloof-townhouse",
    agent: "Aisha Patel",
    agency: "Prime Route Properties",
    commission: "Fixed fee proposal",
    experience: "Pretoria east sectional-title and townhouse sales.",
    marketingPlan: "Low-pressure valuation, buyer prequalification, and private viewings after owner approval.",
    status: "New",
    submittedAt: "2026-07-08T11:00:00.000Z",
    timeline: "Flexible private mandate",
    valuation: "R2.75m - R2.95m",
    pitch: "I would position this as a secure, low-maintenance home and test qualified buyer interest first."
  }
];

const accountStorageKey = "private-pitch-accounts";
const sessionStorageKey = "private-pitch-session";
const listingsStorageKey = "private-pitch-listings";
const proposalsStorageKey = "private-pitch-proposals";
function formatRand(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    currency: "ZAR",
    maximumFractionDigits: 0,
    style: "currency"
  }).format(value);
}

function proposalCounts(proposals: Proposal[], listingId?: string) {
  const scoped = listingId ? proposals.filter((proposal) => proposal.listingId === listingId) : proposals;
  return {
    accepted: scoped.filter((proposal) => proposal.status === "Accepted" || proposal.status === "Contact shared").length,
    new: scoped.filter((proposal) => proposal.status === "New" || proposal.status === "Submitted").length,
    shortlisted: scoped.filter((proposal) => proposal.status === "Shortlisted").length,
    total: scoped.length
  };
}

function ownerNotifications(proposals: Proposal[]) {
  const counts = proposalCounts(proposals);
  return [
    counts.new ? `${counts.new} new proposal${counts.new === 1 ? "" : "s"} waiting for review.` : "No new proposal alerts.",
    counts.shortlisted ? `${counts.shortlisted} shortlisted proposal${counts.shortlisted === 1 ? "" : "s"} ready to compare.` : "No shortlisted proposals yet."
  ];
}

type RemoteListingRow = {
  anonymous_pin_generated_at?: string | null;
  anonymous_pin_strategy?: string | null;
  anonymous_pin_version?: string | null;
  created_at: string;
  id: string;
  lat: number;
  lng: number;
  note?: string | null;
  public_note?: string | null;
  price_range: string;
  proposal_count?: number | null;
  property_type: string;
  size: string;
  status?: "active" | "paused" | null;
  suburb: string;
  suburb_id?: string | null;
  timing: string;
};

type RemoteProposalRow = {
  agency: string;
  agent_name: string;
  commission?: string | null;
  contact_shared_at?: string | null;
  created_at: string;
  declined_at?: string | null;
  experience?: string | null;
  id: string;
  listing_id: string;
  marketing_plan?: string | null;
  pitch: string;
  shortlisted_at?: string | null;
  status: string;
  timeline?: string | null;
  valuation?: string | null;
  viewed_at?: string | null;
  accepted_at?: string | null;
};

type RemoteSuburbSearchRow = {
  active?: boolean | null;
  bounds?: ApprovedBounds | null;
  center_lat?: number | null;
  center_lng?: number | null;
  city?: string | null;
  country_code?: string | null;
  geometry_source?: string | null;
  geometry_version?: string | null;
  id: string;
  name: string;
  province?: string | null;
  rank?: number | null;
  slug?: string | null;
};

type RemoteAccountRow = {
  agency?: string | null;
  email: string;
  id: string;
  name: string;
  onboarding_complete?: boolean | null;
  role: Role;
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

function authRedirectUrl() {
  if (typeof window === "undefined") return undefined;
  return `${window.location.origin}/`;
}

function authErrorMessage(error: { code?: string; message?: string }, context: "callback" | "login" | "resend" | "signup" = "signup") {
  const message = error.message?.toLowerCase() ?? "";

  if (error.code === "23505" || message.includes("duplicate") || message.includes("already registered") || message.includes("already exists")) {
    return "An account already exists for this email. Please sign in.";
  }

  if (message.includes("invalid login") || message.includes("invalid credentials")) {
    return "We could not sign you in. Check your email and password, then try again.";
  }

  if (message.includes("email not confirmed") || message.includes("not confirmed")) {
    return "Please confirm your email address before signing in.";
  }

  if (message.includes("weak password") || message.includes("password")) {
    return "Please use a stronger password and try again.";
  }

  if (message.includes("invalid email")) {
    return "Please enter a valid email address.";
  }

  if (message.includes("rate limit") || message.includes("too many")) {
    return "Please wait a moment before trying again.";
  }

  if (message.includes("expired") || message.includes("invalid token") || message.includes("invalid link")) {
    return "This confirmation link is no longer valid. Request a new confirmation email and try again.";
  }

  if (message.includes("fetch") || message.includes("network")) {
    return "We could not connect right now. Check your internet connection and try again.";
  }

  if (context === "login") return "We could not sign you in right now. Please try again.";
  if (context === "resend") return "We could not resend the confirmation email right now. Please try again.";
  if (context === "callback") return "We could not confirm this email link. Please request a new confirmation email.";
  return "We could not create your account right now. Please try again.";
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
    anonymousPinGeneratedAt: row.anonymous_pin_generated_at ?? undefined,
    anonymousPinStrategy: row.anonymous_pin_strategy ?? undefined,
    anonymousPinVersion: row.anonymous_pin_version ?? undefined,
    status: row.status ?? "active",
    suburb: row.suburb,
    suburbId: row.suburb_id ?? undefined,
    type: row.property_type,
    size: row.size,
    range: row.price_range,
    timing: row.timing,
    note: row.note ?? row.public_note ?? "Owner wants local agent proposals before sharing contact details.",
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
    acceptedAt: row.accepted_at ?? undefined,
    commission: row.commission ?? "To be discussed after proposal review",
    contactShared: Boolean(row.contact_shared_at) || row.status === "Contact shared",
    declinedAt: row.declined_at ?? undefined,
    experience: row.experience ?? "Local area experience supplied in the proposal message.",
    marketingPlan: row.marketing_plan ?? row.pitch,
    status: row.status as Proposal["status"],
    submittedAt: row.created_at,
    shortlistedAt: row.shortlisted_at ?? undefined,
    timeline: row.timeline ?? "Owner-led next step",
    valuation: row.valuation ?? "Indicative range not supplied",
    viewedAt: row.viewed_at ?? undefined,
    pitch: row.pitch
  };
}

function remoteAccountToAccount(row: RemoteAccountRow): PrototypeAccount {
  return {
    agency: row.agency ?? undefined,
    email: row.email,
    id: row.id,
    name: row.name,
    onboardingComplete: row.onboarding_complete ?? false,
    role: row.role
  };
}

async function fetchRemoteAccount(userId: string) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pp_accounts")
    .select("id,email,role,name,agency,onboarding_complete")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? remoteAccountToAccount(data as RemoteAccountRow) : null;
}

async function fetchRemoteListings(role: Role | "public" | null) {
  if (!supabase) return null;

  if (role === "agent") {
    const { data, error } = await supabase.rpc("pp_agent_listings", { search_suburb: null, result_limit: 80 });
    if (error) return null;
    return (data as RemoteListingRow[]).map(remoteListingToListing);
  }

  if (role !== "owner" && role !== "admin") {
    const { data, error } = await supabase.rpc("pp_public_listings", { result_limit: 24 });
    if (error) return null;
    return (data as RemoteListingRow[]).map(remoteListingToListing);
  }

  const { data, error } = await supabase
    .from("pp_listings")
    .select("id,suburb,suburb_id,property_type,size,price_range,timing,note,lat,lng,status,anonymous_pin_generated_at,anonymous_pin_strategy,anonymous_pin_version,created_at")
    .order("created_at", { ascending: false });
  if (error) return null;
  return (data as RemoteListingRow[]).map(remoteListingToListing);
}

async function fetchRemoteProposals() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("pp_proposals")
    .select("id,listing_id,agent_name,agency,status,pitch,commission,marketing_plan,experience,timeline,valuation,viewed_at,shortlisted_at,accepted_at,declined_at,contact_shared_at,created_at")
    .order("created_at", { ascending: false });
  if (error) return null;
  return (data as RemoteProposalRow[]).map(remoteProposalToProposal);
}

function findSuburb(name: string) {
  return suburbs.find((suburb) => suburb.name.toLowerCase() === name.toLowerCase()) ?? suburbs[0];
}

function findSuburbByIdOrName(value: string) {
  return suburbs.find((suburb) => suburb.id === value || suburb.name.toLowerCase() === value.toLowerCase()) ?? suburbs[0];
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

  if (supabase) {
    const { data, error } = await supabase.rpc("pp_search_suburbs", { search_query: trimmed, result_limit: 8 });
    if (!error && Array.isArray(data)) {
      return (data as RemoteSuburbSearchRow[]).map((row) => {
        const center = {
          lat: Number(row.center_lat) || southAfricaCenter.lat,
          lng: Number(row.center_lng) || southAfricaCenter.lng
        };
        const labelParts = [row.name, row.city, row.province].filter(Boolean);
        return {
          active: row.active ?? true,
          bounds: row.bounds ?? undefined,
          boundary: row.bounds ? [
            { lat: row.bounds.north, lng: row.bounds.west },
            { lat: row.bounds.north, lng: row.bounds.east },
            { lat: row.bounds.south, lng: row.bounds.east },
            { lat: row.bounds.south, lng: row.bounds.west }
          ] : fallbackBoundary(center),
          center,
          city: row.city ?? "",
          countryCode: "ZA" as const,
          geometrySource: row.geometry_source ?? "Supabase suburb search result",
          geometryVersion: row.geometry_version ?? "database",
          id: row.id,
          label: `${labelParts.join(", ")}, South Africa`,
          lookupLabel: `${labelParts.join(", ")}, South Africa`,
          name: row.name,
          province: row.province ?? "",
          slug: row.slug ?? row.id
        };
      });
    }
  }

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
        active: false,
        city: feature.properties.city || feature.properties.county || "",
        countryCode: "ZA" as const,
        geometrySource: "Photon search result without approved Private Pitch boundary coverage",
        geometryVersion: "unsupported",
        id: `unsupported-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name,
        province: feature.properties.state || "",
        slug: `${name}-${feature.properties.city || feature.properties.state || "south-africa"}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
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

function generateListingPin(suburb: Suburb) {
  return generateAnonymousPin(suburb);
}

function listingsForSuburb(listings: Listing[], suburbName: string) {
  return listings.filter((listing) => listing.suburb.toLowerCase().includes(suburbName.toLowerCase()));
}

const tileSize = 256;
const southAfricaCenter = { lat: -30.5595, lng: 22.9375 };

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
            <a href="#about">About</a>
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

        <section id="about" className="about-section">
          <div className="wrap about-premium">
            <div className="about-main">
              <p className="eyebrow">About Private Pitch</p>
              <h2>A private marketplace for choosing the right estate agent</h2>
              <p>
                Private Pitch gives homeowners a discreet way to explore selling before their name, phone number, email,
                or exact address is shared. Owners publish a private property brief, registered agents respond with a
                considered proposal, and the owner chooses which conversations are worth opening.
              </p>
              <p>
                The platform exists for owners who want choice without pressure. Instead of calling several agents,
                repeating the same details, and giving away contact information too early, owners can compare approach,
                local knowledge, pricing confidence, and communication style first.
              </p>
            </div>
            <div className="about-proof" aria-label="Private Pitch owner benefits">
              <article>
                <span>01</span>
                <h3>Owner controlled</h3>
                <p>The homeowner decides which agents deserve a response and when contact details can be shared.</p>
              </article>
              <article>
                <span>02</span>
                <h3>Private by design</h3>
                <p>Agents see suburb-level context and broad property details, not the owner’s personal information.</p>
              </article>
              <article>
                <span>03</span>
                <h3>Proposal led</h3>
                <p>Agents compete on strategy, local knowledge, and buyer approach before a mandate conversation begins.</p>
              </article>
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
            <MapWorkspace listings={initialListings} proposals={initialProposals} role="owner" selectedSuburb="Claremont" variant="preview" />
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

function LoginScreen({
  initialStatus,
  onHome,
  onComplete
}: {
  initialStatus?: string | null;
  onHome: () => void;
  onComplete: (account: PrototypeAccount) => void;
}) {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [role, setRole] = React.useState<Role>("owner");
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [agency, setAgency] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [authStatus, setAuthStatus] = React.useState<string | null>(null);
  const [authBusy, setAuthBusy] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState<ConfirmationState | null>(null);
  const [resendBusy, setResendBusy] = React.useState(false);
  const confirmationHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const isSignup = mode === "signup";

  React.useEffect(() => {
    if (initialStatus) setAuthStatus(initialStatus);
  }, [initialStatus]);

  React.useEffect(() => {
    if (confirmation) confirmationHeadingRef.current?.focus();
  }, [confirmation]);

  async function resendConfirmationEmail() {
    if (!confirmation || !supabase) return;
    setResendBusy(true);
    setConfirmation((current) => current ? { email: current.email } : current);

    const { error } = await supabase.auth.resend({
      email: confirmation.email,
      type: "signup",
      options: {
        emailRedirectTo: authRedirectUrl()
      }
    });

    setResendBusy(false);
    setConfirmation((current) => current ? {
      ...current,
      resendMessage: error ? authErrorMessage(error, "resend") : "Confirmation email sent again."
    } : current);
  }

  if (confirmation) {
    return (
      <main className="pp-login-page">
        <BrandButton onClick={onHome} />
        <section className="pp-login-card pp-confirmation-card" aria-live="polite">
          <span className="pp-login-icon"><Icon name="message" /></span>
          <h1 ref={confirmationHeadingRef} tabIndex={-1}>Please check your email</h1>
          <div className="confirmation-copy">
            <p>Please check your email to confirm your email address.</p>
            <p>
              We sent a confirmation link to <strong>{confirmation.email}</strong>. Open the email and select Confirm
              email address to finish creating your Private Pitch account.
            </p>
            <p>You can close this page after confirming your email.</p>
          </div>
          {confirmation.resendMessage ? <p className="save-message">{confirmation.resendMessage}</p> : null}
          <div className="confirmation-actions">
            <button className="button" type="button" onClick={resendConfirmationEmail} disabled={resendBusy}>
              {resendBusy ? "Sending..." : "Resend confirmation email"}
            </button>
            <button
              className="ghost-button full"
              type="button"
              onClick={() => {
                setConfirmation(null);
                setAuthStatus(null);
                setEmail("");
                setPassword("");
                setMode("signup");
              }}
            >
              Use a different email address
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => {
                setConfirmation(null);
                setAuthStatus(null);
                setPassword("");
                setMode("login");
              }}
            >
              Back to sign in
            </button>
          </div>
        </section>
      </main>
    );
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
              let account: PrototypeAccount = {
                agency: role === "agent" ? agency.trim() || "Private Pitch Realty" : undefined,
                email: normalizedEmail,
                name: name.trim() || (role === "owner" ? "Property owner" : "Agent"),
                onboardingComplete: false,
                password,
                role
              };

              if (supabase) {
                const { data: authData, error: authError } = await supabase.auth.signUp({
                  email: account.email,
                  password: account.password ?? "",
                  options: {
                    emailRedirectTo: authRedirectUrl(),
                    data: {
                      agency: account.agency ?? null,
                      name: account.name,
                      role: account.role
                    }
                  }
                });

                if (authError) {
                  setAuthStatus(authErrorMessage(authError, "signup"));
                  setAuthBusy(false);
                  return;
                }

                if (!authData.session) {
                  setPassword("");
                  setAuthBusy(false);
                  setConfirmation({ email: account.email });
                  return;
                }

                const userId = authData.user?.id;
                if (!userId) {
                  setAuthStatus("Your account was created, but your workspace is still being prepared. Please sign in again in a moment.");
                  setAuthBusy(false);
                  return;
                }

                try {
                  const confirmedAccount = await fetchRemoteAccount(userId);
                  if (!confirmedAccount) {
                    setAuthStatus("Your account was created, but your workspace is still being prepared. Please sign in again in a moment.");
                    setAuthBusy(false);
                    return;
                  }
                  account = confirmedAccount;
                } catch (error) {
                  setAuthStatus(authErrorMessage(error as { code?: string; message?: string }, "signup"));
                  setAuthBusy(false);
                  return;
                }
              }

              if (!supabase && accounts.some((item) => item.email === normalizedEmail)) {
                setAuthStatus("An account already exists for this email. Please sign in.");
                setAuthBusy(false);
                return;
              }

              saveAccounts([...accounts.filter((item) => item.email !== account.email), account]);
              writeStoredJson(sessionStorageKey, account.email);
              setAuthBusy(false);
              onComplete(account);
              return;
            }

            let account = accounts.find((candidate) => candidate.email === normalizedEmail && candidate.password === password) ?? null;

            if (supabase) {
              const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email: normalizedEmail,
                password
              });

              if (authError) {
                setAuthStatus(authErrorMessage(authError, "login"));
                setAuthBusy(false);
                return;
              }

              const userId = authData.user?.id;
              if (!userId) {
                setAuthStatus("We could not find your Private Pitch workspace. Please sign in again in a moment.");
                setAuthBusy(false);
                return;
              }

              try {
                account = await fetchRemoteAccount(userId);
              } catch (error) {
                setAuthStatus(authErrorMessage(error as { code?: string; message?: string }, "login"));
                setAuthBusy(false);
                return;
              }

              if (!account) {
                setAuthStatus("Your account is active, but your workspace is still being prepared. Please contact support if this continues.");
                setAuthBusy(false);
                return;
              }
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
            <span>{isSignup ? "Already have an account?" : "Need an account?"}</span>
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
        <span>{role === "owner" ? "Property owner workspace" : role === "agent" ? "Agent workspace" : "Admin workspace"}</span>
        <button className="pp-header-icon" aria-label="Notifications" type="button"><Icon name="message" /></button>
        <button className="pp-user-menu" type="button">{role === "owner" ? "Owner" : role === "agent" ? "Agent" : "Admin"}</button>
        <button className="ghost-button" type="button" onClick={onHome}>View website</button>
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
  account,
  listings,
  proposals,
  onAddListing,
  onCompleteOnboarding,
  onHome,
  onUpdateProposal,
  supabaseStatus
}: {
  account: PrototypeAccount | null;
  listings: Listing[];
  proposals: Proposal[];
  onAddListing: (listing: ListingInput) => boolean | Promise<boolean>;
  onCompleteOnboarding: () => Promise<boolean>;
  onHome: () => void;
  onUpdateProposal: (proposalId: string, status: Proposal["status"]) => boolean | Promise<boolean>;
  supabaseStatus?: string | null;
}) {
  const [tab, setTab] = React.useState<OwnerTab>("overview");
  const [onboardingOpen, setOnboardingOpen] = React.useState(false);
  const latestSuburb = listings[listings.length - 1]?.suburb ?? "Claremont";
  const activeListings = listings.filter((listing) => listing.status === "active");
  const navItems: Array<{ id: OwnerTab; label: string; icon: IconName }> = [
    { id: "overview", label: "Overview", icon: "home" },
    { id: "properties", label: "My properties", icon: "home" },
    { id: "create", label: "Add property", icon: "home" },
    { id: "map", label: "Property map", icon: "map" },
    { id: "proposals", label: "Proposals", icon: "message" },
    { id: "notifications", label: "Notifications", icon: "message" },
    { id: "settings", label: "Account settings", icon: "lock" }
  ];

  React.useEffect(() => {
    if (account?.role === "owner" && account.onboardingComplete !== true) {
      setOnboardingOpen(true);
    }
  }, [account?.role, account?.onboardingComplete]);

  async function completeOnboarding(destination: "create" | "properties" | "overview") {
    setOnboardingOpen(false);
    await onCompleteOnboarding();
    setTab(destination);
  }

  return (
    <div className="pp-app-shell">
      <AppHeader role="owner" onHome={onHome} />
      <div className="pp-app-body">
        <SidebarTabs active={tab} onChange={setTab} items={navItems} />
        <main className="pp-workspace">
          {supabaseStatus ? <div className="pp-status-banner">{supabaseStatus}</div> : null}
          {tab === "overview" ? <OwnerOverview listings={listings} proposals={proposals} onNavigate={setTab} /> : null}
          {tab === "properties" ? <OwnerProperties listings={listings} proposals={proposals} onAddProperty={() => setTab("create")} onOpenMap={() => setTab("map")} /> : null}
          {tab === "create" ? <CreateListingPanel onAddListing={onAddListing} onOpenMap={() => setTab("map")} /> : null}
          {tab === "map" ? <OwnerMapPage listings={activeListings} proposals={proposals} selectedSuburb={latestSuburb} onAddProperty={() => setTab("create")} /> : null}
          {tab === "proposals" ? <OwnerProposalWorkspace listings={listings} proposals={proposals} onUpdateProposal={onUpdateProposal} /> : null}
          {tab === "notifications" ? <NotificationsPanel items={ownerNotifications(proposals)} /> : null}
          {tab === "settings" ? <SettingsPanel role="owner" onOpenOnboarding={() => setOnboardingOpen(true)} /> : null}
        </main>
      </div>
      {onboardingOpen ? (
        <HomeownerOnboardingDialog
          hasListings={listings.length > 0}
          onDismiss={() => completeOnboarding("overview")}
          onExplore={() => completeOnboarding("overview")}
          onPrimary={() => completeOnboarding(listings.length > 0 ? "properties" : "create")}
        />
      ) : null}
    </div>
  );
}

const homeownerOnboardingSteps: Array<{
  body: string;
  eyebrow: string;
  heading: string;
  icon: IconName;
  support?: string;
  comparison?: {
    canSee: string[];
    cannotSee: string[];
  };
}> = [
  {
    body: "Create a private property brief and invite estate agents to pitch for the opportunity before you decide who to speak to.",
    eyebrow: "WELCOME TO PRIVATE PITCH",
    heading: "Sell privately before going public",
    icon: "home",
    support: "You can explore your options without placing your home on the open market."
  },
  {
    body: "Agents see the suburb, property details, expected price range and selling timeline. They do not see your exact address or personal contact information.",
    comparison: {
      canSee: ["Suburb", "Property type and features", "Approximate map marker", "Expected price range", "Selling timeline"],
      cannotSee: ["Your name", "Phone number", "Email address", "Street address", "Exact property location"]
    },
    eyebrow: "YOUR PRIVACY",
    heading: "Your exact details remain hidden",
    icon: "shield"
  },
  {
    body: "Interested estate agents can submit tailored proposals covering their suggested approach, experience, commission and next steps.",
    eyebrow: "AGENT PROPOSALS",
    heading: "Compare how agents would sell your property",
    icon: "message",
    support: "Open each proposal, shortlist the strongest options and compare them before making a decision."
  },
  {
    body: "Shortlist, decline or accept proposals at your own pace. Your contact details remain protected until you deliberately choose to continue with an agent.",
    eyebrow: "YOU DECIDE",
    heading: "Choose when to take the next step",
    icon: "users",
    support: "Start by adding your first property, or explore the homeowner workspace."
  }
];

function HomeownerOnboardingDialog({
  hasListings,
  onDismiss,
  onExplore,
  onPrimary
}: {
  hasListings: boolean;
  onDismiss: () => void;
  onExplore: () => void;
  onPrimary: () => void;
}) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const step = homeownerOnboardingSteps[stepIndex];
  const isFinalStep = stepIndex === homeownerOnboardingSteps.length - 1;

  React.useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onDismiss();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onDismiss]);

  return (
    <div className="pp-dialog-backdrop" role="presentation">
      <section
        aria-describedby="homeowner-onboarding-body"
        aria-labelledby="homeowner-onboarding-heading"
        aria-modal="true"
        className="pp-onboarding-dialog"
        role="dialog"
      >
        <header className="pp-dialog-header">
          <div>
            <span className="status-badge">Step {stepIndex + 1} of {homeownerOnboardingSteps.length}</span>
            <h2>Homeowner guide</h2>
          </div>
          <button aria-label="Close onboarding" className="pp-icon-button" ref={closeButtonRef} type="button" onClick={onDismiss}>
            ×
          </button>
        </header>

        <div className="pp-progress-dots" aria-label={`Onboarding progress: step ${stepIndex + 1} of ${homeownerOnboardingSteps.length}`}>
          {homeownerOnboardingSteps.map((item, index) => (
            <button
              aria-label={`Go to step ${index + 1}: ${item.heading}`}
              className={index === stepIndex ? "active" : ""}
              key={item.heading}
              type="button"
              onClick={() => setStepIndex(index)}
            />
          ))}
        </div>

        <div className="pp-onboarding-content">
          <div className="pp-onboarding-kicker">
            <span className="pp-onboarding-icon"><Icon name={step.icon} /></span>
            <p className="eyebrow">{step.eyebrow}</p>
          </div>
          <h3 id="homeowner-onboarding-heading">{step.heading}</h3>
          <p id="homeowner-onboarding-body">{step.body}</p>
          {step.support ? <p className="pp-onboarding-support">{step.support}</p> : null}
          {step.comparison ? (
            <div className="pp-privacy-compare">
              <article>
                <h4>Agents can see</h4>
                <ul>{step.comparison.canSee.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>
              <article>
                <h4>Agents cannot see</h4>
                <ul>{step.comparison.cannotSee.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>
            </div>
          ) : null}
        </div>

        <footer className="pp-dialog-actions">
          <button className="ghost-button" type="button" onClick={onDismiss}>Skip onboarding</button>
          <div>
            <button disabled={stepIndex === 0} type="button" onClick={() => setStepIndex((current) => Math.max(current - 1, 0))}>Back</button>
            {isFinalStep ? (
              <>
                <button type="button" onClick={onExplore}>Explore dashboard</button>
                <button className="button" type="button" onClick={onPrimary}>{hasListings ? "View my properties" : "Add my first property"}</button>
              </>
            ) : (
              <button className="button" type="button" onClick={() => setStepIndex((current) => Math.min(current + 1, homeownerOnboardingSteps.length - 1))}>Next</button>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}

function OwnerOverview({
  listings,
  proposals,
  onNavigate
}: {
  listings: Listing[];
  proposals: Proposal[];
  onNavigate: (tab: OwnerTab) => void;
}) {
  const counts = proposalCounts(proposals);

  return (
    <section className="pp-page-stack">
      <div className="pp-page-head">
        <div>
          <h1>Overview</h1>
          <p>Track private listings, proposal activity, and items that need a decision.</p>
        </div>
        <button className="button" type="button" onClick={() => onNavigate("create")}>Add property</button>
      </div>
      {listings.length === 0 ? (
        <div className="pp-empty-state">
          <h2>Create your first private property listing</h2>
          <p>Start with suburb, property details, and selling preferences. Agents will only see the approved private listing information.</p>
          <button className="button" type="button" onClick={() => onNavigate("create")}>Add property</button>
        </div>
      ) : (
        <>
          <div className="pp-metric-grid">
            <MetricCard label="Active properties" value={String(listings.filter((listing) => listing.status === "active").length)} />
            <MetricCard label="New proposals" value={String(counts.new)} />
            <MetricCard label="Shortlisted" value={String(counts.shortlisted)} />
            <MetricCard label="Accepted" value={String(counts.accepted)} />
          </div>
          <div className="pp-overview-grid">
            <div className="pp-panel flat">
              <div className="pp-panel-intro compact">
                <h2>Recent properties</h2>
                <p>Select a property to view its approximate map location.</p>
              </div>
              <ListingList listings={listings.slice(0, 3)} proposals={proposals} selectedListingId={listings[0]?.id} onSelect={() => onNavigate("map")} />
            </div>
            <div className="pp-panel flat">
              <div className="pp-panel-intro compact">
                <h2>Recent proposals</h2>
                <p>Review agent proposals before choosing what to do next.</p>
              </div>
              <ProposalList proposals={proposals.slice(0, 3)} listings={listings} onSelect={() => onNavigate("proposals")} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="pp-metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function OwnerProperties({
  listings,
  proposals,
  onAddProperty,
  onOpenMap
}: {
  listings: Listing[];
  proposals: Proposal[];
  onAddProperty: () => void;
  onOpenMap: () => void;
}) {
  return (
    <section className="pp-page-stack">
      <div className="pp-page-head">
        <div>
          <h1>My properties</h1>
          <p>Manage your private listings and proposal activity.</p>
        </div>
        <button className="button" type="button" onClick={onAddProperty}>Add property</button>
      </div>
      {listings.length === 0 ? (
        <div className="pp-empty-state"><h2>No properties yet</h2><p>Create a private listing to begin receiving proposals.</p></div>
      ) : (
        <div className="pp-table-list">
          {listings.map((listing) => {
            const counts = proposalCounts(proposals, listing.id);
            return (
              <article className="pp-row-card" key={listing.id}>
                <div>
                  <span className="status-badge">{listing.status}</span>
                  <h3>{listing.type} in {listing.suburb}</h3>
                  <p>{listing.size} · {listing.range} · {listing.timing}</p>
                </div>
                <div>
                  <strong>{counts.total}</strong>
                  <span>proposals</span>
                </div>
                <button className="ghost-button" type="button" onClick={onOpenMap}>Open on map</button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function OwnerMapPage({
  listings,
  proposals,
  selectedSuburb,
  onAddProperty
}: {
  listings: Listing[];
  proposals: Proposal[];
  selectedSuburb: string;
  onAddProperty: () => void;
}) {
  return (
    <section className="pp-page-stack pp-map-page">
      <div className="pp-page-head">
        <div>
          <h1>Property map</h1>
          <p>Approximate suburb-level markers are shown for active private listings. They are not exact property locations.</p>
        </div>
        <button className="button" type="button" onClick={onAddProperty}>Add property</button>
      </div>
      <MapWorkspace listings={listings} proposals={proposals} role="owner" selectedSuburb={selectedSuburb} />
    </section>
  );
}

function ProposalList({
  proposals,
  listings,
  onSelect,
  selectedProposalId
}: {
  proposals: Proposal[];
  listings: Listing[];
  onSelect: (proposalId: string) => void;
  selectedProposalId?: string;
}) {
  return (
    <div className="pp-scroll-list">
      {proposals.length === 0 ? <p>No proposals yet.</p> : null}
      {proposals.map((proposal) => {
        const listing = listings.find((item) => item.id === proposal.listingId);
        return (
          <button className={selectedProposalId === proposal.id ? "pp-proposal-card selected" : "pp-proposal-card"} key={proposal.id} type="button" onClick={() => onSelect(proposal.id)}>
            <span className="status-badge">{proposal.status}</span>
            <h4>{proposal.agent}</h4>
            <p>{proposal.agency} · {listing?.type} in {listing?.suburb}</p>
            <p>{proposal.valuation} · {proposal.commission}</p>
          </button>
        );
      })}
    </div>
  );
}

function OwnerProposalWorkspace({
  listings,
  proposals,
  onUpdateProposal
}: {
  listings: Listing[];
  proposals: Proposal[];
  onUpdateProposal: (proposalId: string, status: Proposal["status"]) => boolean | Promise<boolean>;
}) {
  const [filter, setFilter] = React.useState<"All" | Proposal["status"]>("All");
  const filtered = filter === "All" ? proposals : proposals.filter((proposal) => proposal.status === filter);
  const [selectedId, setSelectedId] = React.useState(filtered[0]?.id ?? proposals[0]?.id ?? "");
  const selected = proposals.find((proposal) => proposal.id === selectedId) ?? filtered[0] ?? proposals[0];
  const shortlisted = proposals.filter((proposal) => proposal.status === "Shortlisted");

  React.useEffect(() => {
    if (filtered[0] && !filtered.some((proposal) => proposal.id === selectedId)) setSelectedId(filtered[0].id);
  }, [filtered, selectedId]);

  return (
    <section className="pp-page-stack">
      <div className="pp-page-head">
        <div>
          <h1>Proposal inbox</h1>
          <p>Review, shortlist, compare, accept, decline, or explicitly share contact details.</p>
        </div>
      </div>
      <div className="pp-filter-row">
        {(["All", "New", "Submitted", "Viewed", "Shortlisted", "Accepted", "Declined"] as const).map((item) => (
          <button className={filter === item ? "active" : ""} key={item} type="button" onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>
      <div className="pp-proposal-workspace">
        <ProposalList proposals={filtered} listings={listings} selectedProposalId={selected?.id} onSelect={setSelectedId} />
        <ProposalDetail proposal={selected} listing={selected ? listings.find((item) => item.id === selected.listingId) : undefined} onUpdateProposal={onUpdateProposal} />
      </div>
      {shortlisted.length >= 2 ? <ProposalComparison proposals={shortlisted.slice(0, 3)} listings={listings} onOpen={setSelectedId} /> : null}
    </section>
  );
}

function ProposalDetail({
  proposal,
  listing,
  onUpdateProposal
}: {
  proposal?: Proposal;
  listing?: Listing;
  onUpdateProposal: (proposalId: string, status: Proposal["status"]) => boolean | Promise<boolean>;
}) {
  const [pendingAction, setPendingAction] = React.useState<Proposal["status"] | null>(null);
  const [actionMessage, setActionMessage] = React.useState("");

  if (!proposal) return <article className="pp-detail-card"><h3>No proposal selected</h3><p>New proposals will appear here.</p></article>;
  const activeProposal = proposal;

  async function runAction(status: Proposal["status"], successMessage: string) {
    setPendingAction(status);
    setActionMessage("");
    const ok = await onUpdateProposal(activeProposal.id, status);
    setPendingAction(null);
    setActionMessage(ok ? successMessage : "That update could not be saved. Please try again.");
  }

  return (
    <article className="pp-detail-card pp-proposal-detail">
      <span className="status-badge">{proposal.status}</span>
      <h2>{proposal.agent}</h2>
      <p>{proposal.agency} · {listing?.type} in {listing?.suburb}</p>
      <div className="pp-detail-grid">
        <div><strong>Suggested value</strong><span>{proposal.valuation}</span></div>
        <div><strong>Commission</strong><span>{proposal.commission}</span></div>
        <div><strong>Timeline</strong><span>{proposal.timeline}</span></div>
      </div>
      <section><h3>Marketing plan</h3><p>{proposal.marketingPlan}</p></section>
      <section><h3>Experience</h3><p>{proposal.experience}</p></section>
      <section><h3>Message</h3><p>{proposal.pitch}</p></section>
      <div className="proposal-actions">
        <button disabled={Boolean(pendingAction)} type="button" onClick={() => runAction("Viewed", "Proposal marked as viewed.")}>{pendingAction === "Viewed" ? "Saving..." : "Mark viewed"}</button>
        {proposal.status === "Shortlisted" ? (
          <button disabled={Boolean(pendingAction)} type="button" onClick={() => runAction("Viewed", "Proposal removed from shortlist.")}>{pendingAction === "Viewed" ? "Saving..." : "Remove from shortlist"}</button>
        ) : (
          <button className="button" disabled={Boolean(pendingAction)} type="button" onClick={() => runAction("Shortlisted", "Proposal shortlisted.")}>{pendingAction === "Shortlisted" ? "Saving..." : "Shortlist"}</button>
        )}
        <button disabled={Boolean(pendingAction)} type="button" onClick={() => window.confirm("Decline this proposal? The agent will see that it was declined.") && runAction("Declined", "Proposal declined.")}>Decline</button>
        <button disabled={Boolean(pendingAction)} type="button" onClick={() => window.confirm("Accept this proposal? Contact details will still remain hidden until you explicitly share them.") && runAction("Accepted", "Proposal accepted.")}>Accept proposal</button>
        <button disabled={Boolean(pendingAction)} type="button" onClick={() => window.confirm("Share your contact details with this accepted agent? This is the explicit contact release step.") && runAction("Contact shared", "Contact details released to this agent.")}>Share contact details</button>
      </div>
      {actionMessage ? <p className="save-message">{actionMessage}</p> : null}
      {proposal.contactShared ? <p className="privacy-reminder">Contact sharing has been approved for this proposal.</p> : <p className="privacy-reminder">Accepting does not share contact details until you choose the contact-sharing action.</p>}
    </article>
  );
}

function ProposalComparison({ proposals, listings, onOpen }: { proposals: Proposal[]; listings: Listing[]; onOpen: (id: string) => void }) {
  return (
    <section className="pp-panel flat">
      <div className="pp-panel-intro compact"><h2>Compare shortlisted proposals</h2><p>Review up to three options side by side.</p></div>
      <div className="pp-comparison-grid">
        {proposals.map((proposal) => {
          const listing = listings.find((item) => item.id === proposal.listingId);
          return (
            <article key={proposal.id}>
              <span className="status-badge">{listing?.suburb}</span>
              <h3>{proposal.agent}</h3>
              <p>{proposal.agency}</p>
              <dl>
                <dt>Value</dt><dd>{proposal.valuation}</dd>
                <dt>Commission</dt><dd>{proposal.commission}</dd>
                <dt>Timeline</dt><dd>{proposal.timeline}</dd>
              </dl>
              <button className="ghost-button" type="button" onClick={() => onOpen(proposal.id)}>Open proposal</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function NotificationsPanel({ items }: { items: string[] }) {
  return (
    <section className="pp-page-stack">
      <div className="pp-page-head"><div><h1>Notifications</h1><p>Important proposal, listing, and estimate updates.</p></div></div>
      <div className="pp-table-list">{items.map((item) => <article className="pp-row-card" key={item}><p>{item}</p><span className="status-badge">Unread</span></article>)}</div>
    </section>
  );
}

function SettingsPanel({ role, onOpenOnboarding }: { role: Role; onOpenOnboarding?: () => void }) {
  return (
    <section className="pp-page-stack">
      <div className="pp-page-head"><div><h1>Account settings</h1><p>Manage your {role === "agent" ? "agent" : "owner"} profile details for this prototype.</p></div></div>
      <div className="pp-settings-grid">
        <article className="pp-empty-state">
          <h2>Profile settings</h2>
          <p>Full account settings will be connected to each verified Private Pitch profile before production.</p>
        </article>
        {role === "owner" ? (
          <article className="pp-settings-card">
            <span className="status-badge">Help</span>
            <h2>Homeowner onboarding</h2>
            <p>Review how private listings, hidden details, and estate-agent proposals work.</p>
            <button className="ghost-button" type="button" onClick={onOpenOnboarding}>View onboarding</button>
          </article>
        ) : null}
      </div>
    </section>
  );
}

function CreateListingPanel({
  onAddListing,
  onOpenMap
}: {
  onAddListing: (listing: ListingInput) => boolean | Promise<boolean>;
  onOpenMap: () => void;
}) {
  const [selectedSuburb, setSelectedSuburb] = React.useState<SuburbSuggestion | null>(null);
  const [type, setType] = React.useState("Family home");
  const [bedrooms, setBedrooms] = React.useState("4");
  const [bathrooms, setBathrooms] = React.useState("3");
  const [parking, setParking] = React.useState("2 garages");
  const [floorSize, setFloorSize] = React.useState("");
  const [condition, setCondition] = React.useState("Good");
  const [range, setRange] = React.useState("");
  const [timing, setTiming] = React.useState("Next 3 months");
  const [note, setNote] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState("");
  const [suburbError, setSuburbError] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [valueNoticeOpen, setValueNoticeOpen] = React.useState(false);

  function handlePropertyValueRequest() {
    // Future client valuation API integration should connect here.
    setValueNoticeOpen(true);
  }

  return (
    <section className="pp-page-stack">
      <div className="pp-page-head compact">
        <div>
          <h1>Add property</h1>
          <p>Create a private property listing using verified suburb-level location information.</p>
        </div>
      </div>
      <form
        className="pp-property-form"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          setSaved(false);
          setSuburbError("");
          if (!selectedSuburb) {
            setSuburbError("Choose a suburb from the search results before publishing.");
            return;
          }
          setIsSaving(true);
          const details = [`${bedrooms || "0"} bed`, `${bathrooms || "0"} bath`, parking, floorSize ? `${floorSize} m2` : "", condition].filter(Boolean).join(", ");
          const didSave = await onAddListing({
            note: note || "Owner wants to compare serious proposals before sharing contact details.",
            range: range || "Price on proposal",
            selectedSuburb,
            size: details,
            suburb: selectedSuburb.name,
            suburbId: selectedSuburb.id,
            timing,
            type
          });
          setIsSaving(false);
          if (didSave) {
            setSaved(true);
            onOpenMap();
          } else {
            setError("The listing could not be created. Check the selected suburb and try again.");
          }
        }}
      >
        <section className="form-section">
          <div>
            <h2>Location</h2>
            <p>Agents see the suburb and approximate marker only.</p>
          </div>
          <div className="form-grid">
            <SuburbCombobox
              error={suburbError}
              helpText="Start typing, then choose a suburb from the results."
              id="owner-suburb-search"
              label="Suburb"
              onSelect={(suburb) => {
                setSelectedSuburb(suburb);
                setSuburbError("");
              }}
              placeholder="Search suburb, city, or province"
              selectedSuburb={selectedSuburb}
            />
            <label>
              Municipality or city
              <input readOnly value={selectedSuburb?.city ?? ""} placeholder="Select a suburb first" />
            </label>
            <label>
              Province
              <input readOnly value={selectedSuburb?.province ?? ""} placeholder="Select a suburb first" />
            </label>
          </div>
        </section>

        <section className="form-section">
          <div>
            <h2>Property details</h2>
            <p>Keep details useful enough for agents to pitch properly.</p>
          </div>
          <div className="form-grid">
            <label>Property type<select value={type} onChange={(event) => setType(event.target.value)}><option>Family home</option><option>Townhouse</option><option>Apartment</option><option>Vacant land</option></select></label>
            <label>Bedrooms<input value={bedrooms} onChange={(event) => setBedrooms(event.target.value)} inputMode="numeric" placeholder="4" /></label>
            <label>Bathrooms<input value={bathrooms} onChange={(event) => setBathrooms(event.target.value)} inputMode="decimal" placeholder="3" /></label>
            <label>Parking<input value={parking} onChange={(event) => setParking(event.target.value)} placeholder="2 garages" /></label>
            <label>Floor size<input value={floorSize} onChange={(event) => setFloorSize(event.target.value)} inputMode="numeric" placeholder="Optional m2" /></label>
            <label>Condition<select value={condition} onChange={(event) => setCondition(event.target.value)}><option>Excellent</option><option>Good</option><option>Needs work</option></select></label>
          </div>
        </section>

        <section className="form-section">
          <div>
            <h2>Selling preferences</h2>
            <p>Use a range if you are still testing the market.</p>
          </div>
          <div className="form-grid">
            <div className="property-value-action full">
              <div>
                <h3>Get an estimated property value</h3>
                <p>Use your location and property details to get an estimated value range. We’ll add the suggested range to the Price Range field for you to review and adjust before publishing.</p>
                <small>This is an indicative estimate, not a formal property valuation.</small>
              </div>
              <button className="ghost-button property-value-button" type="button" onClick={handlePropertyValueRequest}>Get property value</button>
            </div>
            <label>Price range<input value={range} onChange={(event) => setRange(event.target.value)} placeholder="R3.4m - R3.8m" /></label>
            <label>Timeline<select value={timing} onChange={(event) => setTiming(event.target.value)}><option>Quietly exploring</option><option>Next 3 months</option><option>This year</option><option>Flexible</option></select></label>
            <label className="full">Note for agents<textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="We are quietly exploring selling and would like to compare agent proposals first." /></label>
          </div>
        </section>

        <section className="form-section privacy-section">
          <div>
            <h2>Privacy review</h2>
            <p>Confirm what agents can see before publishing.</p>
          </div>
          <div className="privacy-summary">
            <article className="privacy-panel can-see">
              <span className="privacy-panel-icon"><Icon name="eye" /></span>
              <div className="privacy-panel-content">
                <strong>Agents can see</strong>
                <span>Suburb, approximate marker, property details, price expectation, timeline, and your public note.</span>
              </div>
            </article>
            <article className="privacy-panel cannot-see">
              <span className="privacy-panel-icon"><Icon name="lock" /></span>
              <div className="privacy-panel-content">
                <strong>Agents cannot see</strong>
                <span>Your name, phone, email, street address, street number, or exact property location.</span>
              </div>
            </article>
          </div>
        </section>

        {valueNoticeOpen ? (
          <div className="integration-notice" role="dialog" aria-modal="false" aria-live="polite">
            <div>
              <h3>Estimated value not available yet</h3>
              <p>You can still enter your own Price Range and adjust it before publishing.</p>
            </div>
            <button className="ghost-button" type="button" onClick={() => setValueNoticeOpen(false)}>Close</button>
          </div>
        ) : null}

        <div className="form-actions">
          {error && <p className="save-message error">{error}</p>}
          {saved && <p className="save-message">Listing added. The map will show the approximate suburb marker.</p>}
          <button className="button" type="submit" disabled={isSaving}>{isSaving ? "Publishing..." : "Publish private listing"}</button>
        </div>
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
  const [tab, setTab] = React.useState<AgentTab>("overview");
  const [searchSuburb, setSearchSuburb] = React.useState<Suburb>(findSuburb("Claremont"));
  const [displayMode, setDisplayMode] = React.useState<DisplayMode>("map");
  const navItems: Array<{ id: AgentTab; label: string; icon: IconName }> = [
    { id: "overview", label: "Overview", icon: "home" },
    { id: "opportunities", label: "Opportunities", icon: "briefcase" },
    { id: "map", label: "Opportunity map", icon: "map" },
    { id: "proposals", label: "My proposals", icon: "message" },
    { id: "notifications", label: "Notifications", icon: "message" },
    { id: "profile", label: "Agent profile", icon: "users" },
    { id: "settings", label: "Account settings", icon: "lock" }
  ];

  return (
    <div className="pp-app-shell">
      <AppHeader role="agent" onHome={onHome} />
      <div className="pp-app-body">
        <SidebarTabs active={tab} onChange={setTab} items={navItems} />
        <main className="pp-workspace">
          {supabaseStatus ? <div className="pp-status-banner">{supabaseStatus}</div> : null}
          {tab === "overview" ? <AgentOverview listings={listings} proposals={proposals} onNavigate={setTab} /> : null}
          {tab === "opportunities" ? <AgentOpportunities listings={listings} proposals={proposals} onSubmitProposal={onAddProposal} /> : null}
          {tab === "map" ? (
            <>
              <AgentSearchBar searchSuburb={searchSuburb} setSearchSuburb={setSearchSuburb} displayMode={displayMode} setDisplayMode={setDisplayMode} />
              <MapWorkspace listings={listings} proposals={proposals} role="agent" selectedPlace={searchSuburb} selectedSuburb={searchSuburb.name} displayMode={displayMode} onSubmitProposal={onAddProposal} />
            </>
          ) : null}
          {tab === "proposals" ? <AgentProposalPanel listings={listings} proposals={proposals} onSubmitProposal={onAddProposal} /> : null}
          {tab === "notifications" ? <NotificationsPanel items={["Proposal status updates will appear here.", "Owner contact details remain locked until explicit approval."]} /> : null}
          {tab === "profile" ? <AgentProfilePanel /> : null}
          {tab === "settings" ? <SettingsPanel role="agent" /> : null}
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
  return (
    <div className="pp-searchbar">
      <SuburbCombobox
        id="agent-suburb-search"
        label="Search suburb"
        onSelect={(suburb) => {
          if (suburb) setSearchSuburb(suburb);
        }}
        placeholder="Search any suburb in South Africa"
        selectedSuburb={searchSuburb}
        visuallyCompact
      />
      <div className="pp-view-toggle">
        <button className={displayMode === "map" ? "active" : ""} type="button" onClick={() => setDisplayMode("map")}>Map</button>
        <button className={displayMode === "list" ? "active" : ""} type="button" onClick={() => setDisplayMode("list")}>List</button>
      </div>
    </div>
  );
}

function SuburbCombobox({
  error,
  helpText,
  id,
  label,
  onSelect,
  placeholder,
  selectedSuburb,
  visuallyCompact = false
}: {
  error?: string;
  helpText?: string;
  id: string;
  label: string;
  onSelect: (suburb: SuburbSuggestion | null) => void;
  placeholder: string;
  selectedSuburb: Suburb | SuburbSuggestion | null;
  visuallyCompact?: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<SuburbSuggestion[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasTyped, setHasTyped] = React.useState(false);
  const [searchError, setSearchError] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const listboxId = `${id}-results`;

  React.useEffect(() => {
    let cancelled = false;
    const handle = window.setTimeout(async () => {
      if (!hasTyped || query.trim().length < 2) {
        setSuggestions([]);
        setIsOpen(false);
        setSearchError("");
        setActiveIndex(-1);
        return;
      }

      setIsLoading(true);
      setSearchError("");
      try {
        const results = await fetchSuburbSuggestions(query);
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(true);
          setActiveIndex(results.length ? 0 : -1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setSearchError("Suburb search is temporarily unavailable. Please try again.");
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

  React.useEffect(() => {
    if (!hasTyped && selectedSuburb) setQuery(selectedSuburb.name);
    if (!selectedSuburb && !hasTyped) setQuery("");
  }, [hasTyped, selectedSuburb]);

  function chooseSuburb(suburb: SuburbSuggestion) {
    onSelect(suburb);
    setQuery(suburb.name);
    setHasTyped(false);
    setIsOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
  }

  return (
    <div className={visuallyCompact ? "pp-combobox compact" : "pp-combobox"}>
      <label htmlFor={id}>{label}</label>
      <div className="pp-autocomplete">
        <Icon name="search" />
        <input
          aria-activedescendant={activeIndex >= 0 && suggestions[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={isOpen}
          aria-invalid={Boolean(error)}
          aria-describedby={[helpText ? `${id}-help` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined}
          autoComplete="off"
          id={id}
          onBlur={() => window.setTimeout(() => setIsOpen(false), 140)}
          onChange={(event) => {
            setHasTyped(true);
            setQuery(event.target.value);
            setIsOpen(true);
            onSelect(null);
          }}
          onFocus={() => {
            if (hasTyped && query.trim().length >= 2) setIsOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setIsOpen(true);
              setActiveIndex((current) => Math.min(current + 1, suggestions.length - 1));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((current) => Math.max(current - 1, 0));
            }
            if (event.key === "Enter" && isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
              event.preventDefault();
              chooseSuburb(suggestions[activeIndex]);
            }
            if (event.key === "Escape") {
              setIsOpen(false);
              setActiveIndex(-1);
            }
          }}
          placeholder={placeholder}
          role="combobox"
          value={query}
        />
        {selectedSuburb ? (
          <button className="pp-combobox-clear" aria-label="Clear selected suburb" type="button" onClick={() => {
            onSelect(null);
            setQuery("");
            setHasTyped(false);
            setSuggestions([]);
            setIsOpen(false);
          }}>×</button>
        ) : null}
        {isOpen && (suggestions.length > 0 || isLoading || searchError || (hasTyped && query.trim().length >= 2)) && (
          <div className="pp-suggestion-menu" id={listboxId} role="listbox">
            {isLoading && <span className="pp-suggestion-status">Searching suburbs...</span>}
            {!isLoading && searchError ? <span className="pp-suggestion-status">{searchError}</span> : null}
            {!isLoading && !searchError && suggestions.length === 0 ? <span className="pp-suggestion-status">No suburbs found. Try suburb, city, or province.</span> : null}
            {suggestions.map((suggestion) => (
              <button
                aria-selected={activeIndex === suggestions.indexOf(suggestion)}
                className={activeIndex === suggestions.indexOf(suggestion) ? "active" : ""}
                id={`${listboxId}-${suggestions.indexOf(suggestion)}`}
                key={`${suggestion.name}-${suggestion.center.lat}-${suggestion.center.lng}`}
                role="option"
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => chooseSuburb(suggestion)}
              >
                <span className="pp-suggestion-name">{suggestion.name}</span>
                <span>{suggestion.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {helpText ? <small id={`${id}-help`}>{helpText}</small> : null}
      {error ? <small className="field-error" id={`${id}-error`}>{error}</small> : null}
    </div>
  );
}

function AgentOverview({ listings, proposals, onNavigate }: { listings: Listing[]; proposals: Proposal[]; onNavigate: (tab: AgentTab) => void }) {
  const ownSubmitted = proposals.filter((proposal) => proposal.status !== "Declined" && proposal.status !== "Withdrawn");
  return (
    <section className="pp-page-stack">
      <div className="pp-page-head">
        <div><h1>Overview</h1><p>Discover private property opportunities and track submitted proposals.</p></div>
        <button className="button" type="button" onClick={() => onNavigate("opportunities")}>Browse opportunities</button>
      </div>
      <div className="pp-metric-grid">
        <MetricCard label="New opportunities" value={String(listings.filter((listing) => listing.status === "active").length)} />
        <MetricCard label="Active proposals" value={String(ownSubmitted.length)} />
        <MetricCard label="Shortlisted" value={String(proposals.filter((proposal) => proposal.status === "Shortlisted").length)} />
        <MetricCard label="Accepted" value={String(proposals.filter((proposal) => proposal.status === "Accepted" || proposal.status === "Contact shared").length)} />
      </div>
      <div className="pp-empty-state">
        <h2>Complete your agent profile</h2>
        <p>Add your agency, experience, and areas served so owners can compare your proposal properly.</p>
        <button className="ghost-button" type="button" onClick={() => onNavigate("profile")}>Edit profile</button>
      </div>
    </section>
  );
}

function AgentOpportunities({
  listings,
  proposals,
  onSubmitProposal
}: {
  listings: Listing[];
  proposals: Proposal[];
  onSubmitProposal: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
}) {
  const [query, setQuery] = React.useState("");
  const [type, setType] = React.useState("All");
  const filtered = listings.filter((listing) => {
    const matchesQuery = `${listing.suburb} ${listing.type} ${listing.range}`.toLowerCase().includes(query.toLowerCase());
    const matchesType = type === "All" || listing.type === type;
    return listing.status === "active" && matchesQuery && matchesType;
  });

  return (
    <section className="pp-page-stack">
      <div className="pp-page-head"><div><h1>Property opportunities</h1><p>Browse active private listings without seeing homeowner identity or exact address.</p></div></div>
      <div className="pp-filter-row">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search suburb, type, or price" />
        <select value={type} onChange={(event) => setType(event.target.value)}><option>All</option><option>Family home</option><option>Townhouse</option><option>Apartment</option><option>Vacant land</option></select>
      </div>
      {filtered.length === 0 ? <div className="pp-empty-state"><h2>No matching opportunities</h2><p>Try another suburb, property type, or price range.</p></div> : null}
      <div className="pp-opportunity-grid">
        {filtered.map((listing) => (
          <ListingDetail key={listing.id} listing={listing} proposals={proposals} role="agent" onSubmitProposal={onSubmitProposal} />
        ))}
      </div>
    </section>
  );
}

function AgentProfilePanel() {
  return (
    <section className="pp-page-stack">
      <div className="pp-page-head"><div><h1>Agent profile</h1><p>Profile fields shown to homeowners when they review your proposal.</p></div></div>
      <form className="pp-listing-form">
        <label>Agency<input placeholder="Agency name" /></label>
        <label>Years of experience<input inputMode="numeric" placeholder="8" /></label>
        <label>Areas served<input placeholder="Claremont, Newlands, Rondebosch" /></label>
        <label className="full">Biography<textarea placeholder="Summarise your local experience and approach." /></label>
        <div className="privacy-reminder full">Profile changes will be saved securely to each verified Private Pitch account before production.</div>
      </form>
    </section>
  );
}

function MapWorkspace({
  listings,
  proposals,
  role,
  selectedPlace,
  selectedSuburb,
  displayMode = "map",
  onSubmitProposal,
  variant = "app"
}: {
  listings: Listing[];
  proposals: Proposal[];
  role: Role;
  selectedPlace?: Suburb;
  selectedSuburb: string;
  displayMode?: DisplayMode;
  onSubmitProposal?: (proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) => void | Promise<void>;
  variant?: "app" | "preview";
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
    <section className={variant === "preview" ? "pp-map-layout preview" : "pp-map-layout"}>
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
            variant={variant}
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
  const [zoom, setZoom] = React.useState(listings.length === 0 ? 5 : compact ? 10 : 12);
  const [resolvedSuburbs, setResolvedSuburbs] = React.useState<Record<string, Suburb>>({});
  const requestedBoundaries = React.useRef<Set<string>>(new Set());
  const mapRef = React.useRef<HTMLDivElement | null>(null);
  const [mapSize, setMapSize] = React.useState({ width: 900, height: compact ? 520 : 620 });
  const selectedListing = listings.find((listing) => listing.id === selectedListingId);
  const selectedSuburbData = resolvedSuburbs[selectedSuburb] ?? (selectedPlace?.name === selectedSuburb ? selectedPlace : findSuburb(selectedSuburb));
  const selectedSuburbCenter = selectedSuburbData.center;
  const [center, setCenter] = React.useState(selectedListing ? { lat: selectedListing.lat, lng: selectedListing.lng } : listings.length === 0 ? southAfricaCenter : selectedSuburbCenter);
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
      setCenter(listings.length === 0 ? southAfricaCenter : selectedSuburbCenter);
      if (listings.length === 0) setZoom(5);
    }
  }, [listings.length, selectedSuburb, selectedListing, selectedSuburbCenter.lat, selectedSuburbCenter.lng]);

  const focusedSuburbs = React.useMemo(() => {
    return Array.from(new Set([selectedSuburb, ...listings.map((listing) => listing.suburb)]));
  }, [listings, selectedSuburb]);

  React.useEffect(() => {
    focusedSuburbs.forEach((name) => {
      if (requestedBoundaries.current.has(name)) return;

      const suburb = selectedPlace?.name === name ? selectedPlace : suburbs.find((item) => item.name === name) ?? {
        active: false,
        city: "",
        countryCode: "ZA" as const,
        geometrySource: "Unsupported runtime fallback boundary",
        geometryVersion: "unsupported",
        id: `unsupported-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name,
        province: "",
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        center: selectedSuburbData.center,
        boundary: fallbackBoundary(selectedSuburbData.center)
      };

      requestedBoundaries.current.add(name);
      setResolvedSuburbs((current) => ({ ...current, [name]: suburb }));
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
        src: `https://a.basemaps.cartocdn.com/light_all/${zoom}/${x}/${y}.png`,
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
        {zoom >= 10 && suburbOverlays.map((suburb) => {
          const points = suburb.boundary
            .map((point) => latLngPixelPosition(point, center, zoom, mapWidth, mapHeight))
            .map((point) => `${point.left},${point.top}`)
            .join(" ");
          const label = latLngPixelPosition(suburb.center, center, zoom, mapWidth, mapHeight);
          return (
            <g key={suburb.name}>
              <polygon className={suburb.name === selectedSuburb ? "active" : ""} points={points} />
              {zoom >= 11 ? <text x={label.left} y={label.top}>{suburb.name}</text> : null}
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
        <button type="button" onClick={() => setZoom((value) => Math.max(value - 1, 5))}>−</button>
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
  onHoverListing,
  variant = "app"
}: {
  listings: Listing[];
  proposals: Proposal[];
  selectedListingId?: string;
  hoveredListingId: string | null;
  onSelectListing: (id: string) => void;
  onHoverListing: (id: string | null) => void;
  variant?: "app" | "preview";
}) {
  return (
    <div className={variant === "preview" ? "pp-owner-map-panel preview" : "pp-owner-map-panel"}>
      <div className="pp-side-head">
        <p className="eyebrow">{variant === "preview" ? "Map preview" : "Your map"}</p>
        <h3>Listed properties</h3>
        <p>Select a property to view its approximate map location.</p>
      </div>
      <div className="pp-owner-property-list">
        {listings.length === 0 ? <p className="pp-empty-copy">No listed properties to show yet.</p> : null}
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
            <small>{variant === "preview" ? `${listing.timing} · ${listing.listedAgo}` : `${proposals.filter((proposal) => proposal.listingId === listing.id).length} proposals · ${listing.listedAgo}`}</small>
          </button>
        ))}
      </div>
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

function AdminDashboard({
  listings,
  proposals,
  onHome,
  supabaseStatus
}: {
  listings: Listing[];
  proposals: Proposal[];
  onHome: () => void;
  supabaseStatus?: string | null;
}) {
  const counts = proposalCounts(proposals);

  return (
    <div className="pp-app-shell">
      <AppHeader role="admin" onHome={onHome} />
      <div className="pp-app-body admin">
        <SidebarTabs active="overview" onChange={() => undefined} items={[{ id: "overview", label: "Overview", icon: "shield" }]} />
        <main className="pp-workspace">
          {supabaseStatus ? <div className="pp-status-banner">{supabaseStatus}</div> : null}
          <section className="pp-page-stack">
            <div className="pp-page-head">
              <div>
                <h1>Admin overview</h1>
                <p>Review platform activity for the prototype. Production moderation actions should stay behind server-side controls.</p>
              </div>
            </div>
            <div className="pp-metric-grid">
              <MetricCard label="Listings" value={String(listings.length)} />
              <MetricCard label="Proposals" value={String(counts.total)} />
              <MetricCard label="Shortlisted" value={String(counts.shortlisted)} />
              <MetricCard label="Accepted" value={String(counts.accepted)} />
            </div>
            <div className="pp-table-list">
              {proposals.map((proposal) => {
                const listing = listings.find((item) => item.id === proposal.listingId);
                return (
                  <article className="pp-row-card" key={proposal.id}>
                    <div>
                      <span className="status-badge">{proposal.status}</span>
                      <h3>{proposal.agent}</h3>
                      <p>{proposal.agency} · {listing?.type} in {listing?.suburb}</p>
                    </div>
                    <div>
                      <strong>{proposal.contactShared ? "Yes" : "No"}</strong>
                      <span>contact shared</span>
                    </div>
                    <span className="status-badge">{proposal.submittedAt ? timeAgo(proposal.submittedAt) : "New"}</span>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export function App() {
  const [currentAccount, setCurrentAccount] = React.useState<PrototypeAccount | null>(() => loadSessionAccount());
  const [view, setView] = React.useState<View>("home");
  const [listings, setListings] = React.useState<Listing[]>(() => readStoredJson<Listing[]>(listingsStorageKey, initialListings));
  const [proposals, setProposals] = React.useState<Proposal[]>(() => readStoredJson<Proposal[]>(proposalsStorageKey, initialProposals));
  const [supabaseStatus, setSupabaseStatus] = React.useState<string | null>(null);
  const [authNotice, setAuthNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    writeStoredJson(listingsStorageKey, listings);
  }, [listings]);

  React.useEffect(() => {
    writeStoredJson(proposalsStorageKey, proposals);
  }, [proposals]);

  React.useEffect(() => {
    if (!supabase || typeof window === "undefined") return;
    const authClient = supabase;
    const url = new URL(window.location.href);
    const authCode = url.searchParams.get("code");
    const hasAuthHash = window.location.hash.includes("access_token") || window.location.hash.includes("refresh_token");
    if (!authCode && !hasAuthHash) return;

    let cancelled = false;
    async function confirmAuthCallback() {
      const { data, error } = authCode
        ? await authClient.auth.exchangeCodeForSession(authCode)
        : await authClient.auth.getSession();
      url.searchParams.delete("code");
      url.searchParams.delete("type");
      window.history.replaceState({}, "", `${url.pathname}${url.search}`);

      if (cancelled) return;
      if (error) {
        setAuthNotice(authErrorMessage(error, "callback"));
        setView("login");
        return;
      }

      const callbackData = data as { session?: { user?: { id?: string } | null } | null; user?: { id?: string } | null };
      const userId = callbackData.user?.id ?? callbackData.session?.user?.id;
      if (!userId) {
        setAuthNotice("Your email is confirmed, but your workspace is still being prepared. Please sign in again in a moment.");
        setView("login");
        return;
      }

      try {
        const account = await fetchRemoteAccount(userId);
        if (!account) {
          setAuthNotice("Your email is confirmed, but your workspace is still being prepared. Please sign in again in a moment.");
          setView("login");
          return;
        }

        saveAccounts([...loadAccounts().filter((candidate) => candidate.email !== account.email), account]);
        writeStoredJson(sessionStorageKey, account.email);
        setCurrentAccount(account);
        setAuthNotice(null);
        setSupabaseStatus("Your email has been confirmed. Welcome to Private Pitch.");
        setView(account.role === "agent" ? "agent" : "owner");
      } catch (callbackError) {
        if (cancelled) return;
        setAuthNotice(authErrorMessage(callbackError as { code?: string; message?: string }, "callback"));
        setView("login");
      }
    }

    confirmAuthCallback();
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (!hasSupabaseConfig() || !supabase) return;

    let cancelled = false;
    async function loadRemoteData() {
      const remoteRole = currentAccount?.role ?? "public";
      const [remoteListings, remoteProposals] = await Promise.all([
        fetchRemoteListings(remoteRole),
        remoteRole === "public" ? Promise.resolve([]) : fetchRemoteProposals()
      ]);
      if (cancelled) return;

      if (remoteListings && remoteProposals) {
        setListings(remoteListings);
        if (remoteRole !== "public") setProposals(remoteProposals);
        setSupabaseStatus(null);
      } else {
        setSupabaseStatus("Private Pitch is still finishing setup. Please try again shortly.");
      }
    }

    loadRemoteData();
    return () => {
      cancelled = true;
    };
  }, [currentAccount?.role]);

  async function completeHomeownerOnboarding() {
    if (!currentAccount || currentAccount.role !== "owner") return false;

    const updatedAccount = { ...currentAccount, onboardingComplete: true };
    setCurrentAccount(updatedAccount);
    saveAccounts([...loadAccounts().filter((account) => account.email !== updatedAccount.email), updatedAccount]);

    if (!supabase || !currentAccount.id) return true;

    const { data, error } = await supabase
      .from("pp_accounts")
      .update({ onboarding_complete: true })
      .eq("id", currentAccount.id)
      .select("id,email,role,name,agency,onboarding_complete")
      .single();

    if (error) {
      setSupabaseStatus("Onboarding was dismissed for this session, but the preference could not be saved yet.");
      return false;
    }

    const persistedAccount = remoteAccountToAccount(data as RemoteAccountRow);
    setCurrentAccount(persistedAccount);
    saveAccounts([...loadAccounts().filter((account) => account.email !== persistedAccount.email), persistedAccount]);
    return true;
  }

  async function addListing(listing: ListingInput) {
    let point;
    const suburb = listing.selectedSuburb;
    const persistedSuburbId = suburb.active ? suburb.id : null;
    try {
      point = generateListingPin(suburb);
    } catch {
      setSupabaseStatus(`${listing.suburb} is not yet supported for anonymous map pins.`);
      return false;
    }

    if (supabase) {
      const { data, error } = await supabase
        .from("pp_listings")
        .insert({
          anonymous_pin_generated_at: point.generatedAt,
          anonymous_pin_strategy: point.strategy,
          anonymous_pin_version: point.algorithmVersion,
          lat: point.lat,
          lng: point.lng,
          note: listing.note,
          owner_account_id: currentAccount?.id ?? null,
          price_range: listing.range,
          property_type: listing.type,
          size: listing.size,
          status: "active",
          suburb: listing.suburb,
          suburb_id: persistedSuburbId,
          timing: listing.timing
        })
        .select("id,suburb,suburb_id,property_type,size,price_range,timing,note,lat,lng,status,anonymous_pin_generated_at,anonymous_pin_strategy,anonymous_pin_version,created_at")
        .single();

      if (error) {
        if (error.message.toLowerCase().includes("column")) {
          const fallback = await supabase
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

          if (fallback.error) {
            setSupabaseStatus("We could not save this listing right now. Please try again shortly.");
            return false;
          }

          setListings((current) => [remoteListingToListing(fallback.data as RemoteListingRow), ...current]);
          return true;
        }

        setSupabaseStatus("We could not save this listing right now. Please try again shortly.");
        return false;
      }

      setListings((current) => [remoteListingToListing(data as RemoteListingRow), ...current]);
      return true;
    }

    const listingRecord = {
      note: listing.note,
      range: listing.range,
      size: listing.size,
      suburb: listing.suburb,
      suburbId: persistedSuburbId ?? undefined,
      timing: listing.timing,
      type: listing.type
    };
    setListings((current) => [
      ...current,
      {
        ...listingRecord,
        id: `${listing.suburb.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        anonymousPinGeneratedAt: point.generatedAt,
        anonymousPinStrategy: point.strategy,
        anonymousPinVersion: point.algorithmVersion,
        listedAgo: "Just now",
        lat: point.lat,
        lng: point.lng,
        status: "active"
      }
    ]);
    return true;
  }

  async function addProposal(proposal: Omit<Proposal, "id" | "agent" | "agency" | "status">) {
    if (supabase) {
      const { data, error } = await supabase
        .from("pp_proposals")
        .insert({
          agency: currentAccount?.agency || "Private Pitch Realty",
          agent_account_id: currentAccount?.id ?? null,
          agent_name: currentAccount?.name || "Agent",
          commission: "To be discussed after proposal review",
          experience: "Local area experience supplied in the proposal message.",
          listing_id: proposal.listingId,
          marketing_plan: proposal.pitch,
          pitch: proposal.pitch,
          status: "Submitted",
          timeline: "Owner-led next step",
          valuation: "Indicative range not supplied"
        })
        .select("id,listing_id,agent_name,agency,status,pitch,commission,marketing_plan,experience,timeline,valuation,viewed_at,shortlisted_at,accepted_at,declined_at,contact_shared_at,created_at")
        .single();

      if (error) {
        setSupabaseStatus("We could not save this proposal right now. Please try again shortly.");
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
        commission: "To be discussed after proposal review",
        experience: "Local area experience supplied in the proposal message.",
        marketingPlan: proposal.pitch,
        submittedAt: new Date().toISOString(),
        status: "Submitted"
      }
    ]);
  }

  async function updateProposalStatus(proposalId: string, status: Proposal["status"]) {
    const timestamp = new Date().toISOString();
    const previousProposals = proposals;
    setProposals((current) => current.map((proposal) => proposal.id === proposalId ? {
      ...proposal,
      acceptedAt: status === "Accepted" || status === "Contact shared" ? timestamp : proposal.acceptedAt,
      contactShared: status === "Contact shared" ? true : proposal.contactShared,
      declinedAt: status === "Declined" ? timestamp : proposal.declinedAt,
      shortlistedAt: status === "Shortlisted" ? timestamp : proposal.shortlistedAt,
      status,
      viewedAt: status === "Viewed" ? timestamp : proposal.viewedAt
    } : proposal));

    if (supabase) {
      const { data, error } = await supabase.rpc("pp_transition_proposal_status", {
        next_status: status,
        proposal_id: proposalId
      });
      if (error) {
        setProposals(previousProposals);
        setSupabaseStatus("We could not update this proposal right now. Please try again shortly.");
        return false;
      }

      const [updatedProposal] = data as RemoteProposalRow[];
      if (updatedProposal) {
        setProposals((current) => current.map((proposal) => proposal.id === proposalId ? remoteProposalToProposal(updatedProposal) : proposal));
      }
    }
    return true;
  }

  if (view === "login") {
    return (
      <LoginScreen
        initialStatus={authNotice}
        onHome={() => setView("home")}
        onComplete={(account) => {
          setAuthNotice(null);
          setCurrentAccount(account);
          setView(account.role);
        }}
      />
    );
  }

  if (view === "owner") {
    return <OwnerDashboard account={currentAccount} listings={listings} proposals={proposals} onAddListing={addListing} onCompleteOnboarding={completeHomeownerOnboarding} onHome={() => setView("home")} onUpdateProposal={updateProposalStatus} supabaseStatus={supabaseStatus} />;
  }

  if (view === "agent") {
    return <AgentDashboard listings={listings} proposals={proposals} onAddProposal={addProposal} onHome={() => setView("home")} supabaseStatus={supabaseStatus} />;
  }

  if (view === "admin") {
    return <AdminDashboard listings={listings} proposals={proposals} onHome={() => setView("home")} supabaseStatus={supabaseStatus} />;
  }

  return <HomePage onLogin={() => setView("login")} />;
}
