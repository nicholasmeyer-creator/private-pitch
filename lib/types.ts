export type Role = "owner" | "agent" | "admin";

export type PropertyStatus = "active" | "paused" | "deleted";
export type PitchStatus = "pending" | "accepted" | "declined";
export type UnlockStatus = "none" | "requested" | "approved" | "declined";
export type ModerationState = "clean" | "masked" | "blocked";

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone?: string;
};

export type Suburb = {
  id: string;
  name: string;
  province: string;
};

export type PropertyListing = {
  id: string;
  ownerUserId: string;
  suburbId: string;
  suburbName: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  targetPrice: number;
  approximatePriceBand: string;
  pitchSlotsTotal: number;
  pitchSlotsUsed: number;
  visibilityStatus: PropertyStatus;
  marketInsight: string;
  createdAt: string;
  exactAddress: string;
};

export type AnonymousPropertyCard = Omit<PropertyListing, "ownerUserId" | "exactAddress"> & {
  ownerVisible: false;
};

export type AgentProfile = {
  userId: string;
  agency: string;
  ffcNumber: string;
  activeSuburbIds: string[];
  verified: boolean;
  credits: number;
};

export type Pitch = {
  id: string;
  propertyId: string;
  agentUserId: string;
  agentName: string;
  agency: string;
  pitchText: string;
  pitchType: "valuation" | "buyer_match" | "strategy";
  status: PitchStatus;
  unlockCreditCost: number;
  createdAt: string;
};

export type Message = {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderRole: Role;
  rawText: string;
  deliveredText: string;
  moderationState: ModerationState;
  moderationReason?: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  propertyId: string;
  ownerUserId: string;
  agentUserId: string;
  pitchId: string;
  unlockStatus: UnlockStatus;
  messages: Message[];
};

export type AuditEvent = {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
};

export type ModerationEvent = {
  id: string;
  conversationId: string;
  messagePreview: string;
  reason: string;
  state: ModerationState;
  createdAt: string;
};
