import { describe, expect, it } from "vitest";
import { canSendPitch, moderateMessage, shouldDeductCredits } from "@/lib/moderation";
import { getAnonymousProperties } from "@/lib/demo-data";

describe("message moderation", () => {
  it("masks South African mobile numbers", () => {
    const result = moderateMessage("My office line is +27 82 123 4567 for later");

    expect(result.state).toBe("masked");
    expect(result.deliveredText).toContain("[phone hidden]");
    expect(result.deliveredText).not.toContain("+27 82 123 4567");
  });

  it("masks email addresses", () => {
    const result = moderateMessage("Send the document to name@example.co.za please");

    expect(result.state).toBe("masked");
    expect(result.deliveredText).toContain("[email hidden]");
    expect(result.deliveredText).not.toContain("name@example.co.za");
  });

  it("blocks contact-bypass phrases", () => {
    const result = moderateMessage("Whatsapp me after this");

    expect(result.state).toBe("blocked");
    expect(result.deliveredText).toBe("");
  });
});

describe("privacy boundaries", () => {
  it("does not expose owner identity or exact address in anonymous cards", () => {
    const [card] = getAnonymousProperties();
    const serialized = JSON.stringify(card);

    expect(serialized).not.toContain("ownerUserId");
    expect(serialized).not.toContain("exactAddress");
    expect(serialized).not.toContain("Hidden Lane");
  });

  it("only allows pitches while slots remain", () => {
    expect(canSendPitch(2, 4)).toBe(true);
    expect(canSendPitch(4, 4)).toBe(false);
  });

  it("deducts credits only after approval", () => {
    expect(shouldDeductCredits(true)).toBe(true);
    expect(shouldDeductCredits(false)).toBe(false);
  });
});
