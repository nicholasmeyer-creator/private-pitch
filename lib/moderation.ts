import type { ModerationState } from "@/lib/types";

const phonePatterns = [
  /\b0(?:6|7|8)\d[\s.-]?\d{3}[\s.-]?\d{4}\b/g,
  /\+27[\s.-]?(?:6|7|8)\d[\s.-]?\d{3}[\s.-]?\d{4}\b/g
];

const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

const blockedPhrases = [
  "call me",
  "whatsapp me",
  "my number is",
  "cellphone",
  "email me",
  "zero seven",
  "zero eight",
  "zero six"
];

export type ModerationResult = {
  state: ModerationState;
  deliveredText: string;
  reason?: string;
};

export function moderateMessage(input: string): ModerationResult {
  const normalized = input.toLowerCase();
  const phrase = blockedPhrases.find((item) => normalized.includes(item));

  if (phrase) {
    return {
      state: "blocked",
      deliveredText: "",
      reason: `Blocked contact-bypass phrase: "${phrase}"`
    };
  }

  let deliveredText = input.replace(emailPattern, "[email hidden]");

  for (const pattern of phonePatterns) {
    deliveredText = deliveredText.replace(pattern, "[phone hidden]");
  }

  if (deliveredText !== input) {
    return {
      state: "masked",
      deliveredText,
      reason: "Contact details were hidden before unlock."
    };
  }

  return { state: "clean", deliveredText: input };
}

export function canSendPitch(slotsUsed: number, slotsTotal: number) {
  return slotsUsed < slotsTotal;
}

export function shouldDeductCredits(unlockApproved: boolean) {
  return unlockApproved;
}
