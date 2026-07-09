import type {
  AgentProfile,
  AnonymousPropertyCard,
  AuditEvent,
  Conversation,
  ModerationEvent,
  Pitch,
  PropertyListing,
  Suburb,
  User
} from "@/lib/types";

export const users: User[] = [
  { id: "owner-1", role: "owner", name: "Private Owner", email: "owner@example.com", phone: "+27 82 000 0000" },
  { id: "agent-1", role: "agent", name: "Lerato Mokoena", email: "agent@example.com", phone: "+27 71 234 9000" },
  { id: "admin-1", role: "admin", name: "Platform Admin", email: "admin@example.com" }
];

export const suburbs: Suburb[] = [
  { id: "suburb-1", name: "Claremont", province: "Western Cape" },
  { id: "suburb-2", name: "Waterkloof", province: "Gauteng" },
  { id: "suburb-3", name: "Umhlanga", province: "KwaZulu-Natal" }
];

export const properties: PropertyListing[] = [
  {
    id: "property-1",
    ownerUserId: "owner-1",
    suburbId: "suburb-1",
    suburbName: "Claremont",
    propertyType: "Free-standing home",
    bedrooms: 4,
    bathrooms: 3,
    parking: 2,
    targetPrice: 3650000,
    approximatePriceBand: "R3.4m - R3.8m",
    pitchSlotsTotal: 4,
    pitchSlotsUsed: 2,
    visibilityStatus: "active",
    marketInsight: "Buyer demand is strongest for family homes near schools and transport.",
    createdAt: "2026-07-07T08:00:00.000Z",
    exactAddress: "18 Hidden Lane, Claremont"
  },
  {
    id: "property-2",
    ownerUserId: "owner-1",
    suburbId: "suburb-2",
    suburbName: "Waterkloof",
    propertyType: "Townhouse",
    bedrooms: 3,
    bathrooms: 2,
    parking: 2,
    targetPrice: 2850000,
    approximatePriceBand: "R2.7m - R3.0m",
    pitchSlotsTotal: 3,
    pitchSlotsUsed: 1,
    visibilityStatus: "paused",
    marketInsight: "Recent comparable listings are moving slower, but low-maintenance homes remain resilient.",
    createdAt: "2026-07-04T12:00:00.000Z",
    exactAddress: "5 Private Crescent, Waterkloof"
  }
];

export const agentProfiles: AgentProfile[] = [
  {
    userId: "agent-1",
    agency: "Northstar Realty",
    ffcNumber: "FFC-2026-01942",
    activeSuburbIds: ["suburb-1", "suburb-3"],
    verified: true,
    credits: 12
  }
];

export const pitches: Pitch[] = [
  {
    id: "pitch-1",
    propertyId: "property-1",
    agentUserId: "agent-1",
    agentName: "Lerato Mokoena",
    agency: "Northstar Realty",
    pitchText: "I have two qualified buyers looking in Claremont this week and can share a pricing plan before you reveal any details.",
    pitchType: "buyer_match",
    status: "accepted",
    unlockCreditCost: 3,
    createdAt: "2026-07-07T09:00:00.000Z"
  },
  {
    id: "pitch-2",
    propertyId: "property-1",
    agentUserId: "agent-2",
    agentName: "Daniel Jacobs",
    agency: "Table Mountain Estates",
    pitchText: "I specialise in school-belt homes and can give you a no-pressure market read based on recent buyer feedback.",
    pitchType: "valuation",
    status: "pending",
    unlockCreditCost: 3,
    createdAt: "2026-07-07T09:30:00.000Z"
  }
];

export const conversations: Conversation[] = [
  {
    id: "conversation-1",
    propertyId: "property-1",
    ownerUserId: "owner-1",
    agentUserId: "agent-1",
    pitchId: "pitch-1",
    unlockStatus: "requested",
    messages: [
      {
        id: "message-1",
        conversationId: "conversation-1",
        senderUserId: "agent-1",
        senderRole: "agent",
        rawText: "Thanks for accepting. I can outline buyer demand without needing your address.",
        deliveredText: "Thanks for accepting. I can outline buyer demand without needing your address.",
        moderationState: "clean",
        createdAt: "2026-07-07T10:00:00.000Z"
      },
      {
        id: "message-2",
        conversationId: "conversation-1",
        senderUserId: "owner-1",
        senderRole: "owner",
        rawText: "Please send the outline here first.",
        deliveredText: "Please send the outline here first.",
        moderationState: "clean",
        createdAt: "2026-07-07T10:03:00.000Z"
      }
    ]
  }
];

export const moderationEvents: ModerationEvent[] = [
  {
    id: "moderation-1",
    conversationId: "conversation-1",
    messagePreview: "whatsapp me after this",
    reason: "Blocked contact-bypass phrase: \"whatsapp me\"",
    state: "blocked",
    createdAt: "2026-07-07T10:08:00.000Z"
  }
];

export const auditEvents: AuditEvent[] = [
  { id: "audit-1", actor: "owner-1", action: "created anonymous listing", target: "property-1", createdAt: "2026-07-07T08:00:00.000Z" },
  { id: "audit-2", actor: "agent-1", action: "submitted pitch", target: "pitch-1", createdAt: "2026-07-07T09:00:00.000Z" },
  { id: "audit-3", actor: "owner-1", action: "accepted pitch", target: "pitch-1", createdAt: "2026-07-07T09:48:00.000Z" },
  { id: "audit-4", actor: "agent-1", action: "requested contact unlock", target: "conversation-1", createdAt: "2026-07-07T10:06:00.000Z" }
];

export function getAnonymousProperties(): AnonymousPropertyCard[] {
  return properties
    .filter((property) => property.visibilityStatus === "active")
    .map((property) => ({
      id: property.id,
      suburbId: property.suburbId,
      suburbName: property.suburbName,
      propertyType: property.propertyType,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      parking: property.parking,
      targetPrice: property.targetPrice,
      approximatePriceBand: property.approximatePriceBand,
      pitchSlotsTotal: property.pitchSlotsTotal,
      pitchSlotsUsed: property.pitchSlotsUsed,
      visibilityStatus: property.visibilityStatus,
      marketInsight: property.marketInsight,
      createdAt: property.createdAt,
      ownerVisible: false
    }));
}

export function getOwnerProperties(ownerUserId = "owner-1") {
  return properties.filter((property) => property.ownerUserId === ownerUserId);
}

export function getPitchesForOwner(ownerUserId = "owner-1") {
  const propertyIds = getOwnerProperties(ownerUserId).map((property) => property.id);
  return pitches.filter((pitch) => propertyIds.includes(pitch.propertyId));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0
  }).format(value);
}
