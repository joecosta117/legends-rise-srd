import { newDraft, parseDraft, type HeroDraft } from "../../../src/character/drafts";

export const ONE_MIB = 1_048_576;
const FIXED_MODIFIED_AT = "2026-12-30T00:00:00.000Z";

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function makeUserDraft(label: string): HeroDraft {
  const draft = newDraft();
  draft.id = crypto.randomUUID();
  draft.name = `Aria ${label}`;
  draft.modifiedAt = FIXED_MODIFIED_AT;
  return parseDraft(JSON.stringify(draft));
}

export function padUserDraftToBytes(
  draft: HeroDraft,
  targetBytes: number,
): { draft: HeroDraft; text: string } {
  const emptyNotes = parseDraft(
    JSON.stringify({
      ...draft,
      notes: { ...draft.notes, identity: "" },
    }),
  );
  const overhead = utf8ByteLength(JSON.stringify(emptyNotes));
  if (targetBytes < overhead) {
    throw new Error(
      `Draft is already ${overhead} bytes, above target ${targetBytes}`,
    );
  }
  const padded = {
    ...emptyNotes,
    notes: {
      ...emptyNotes.notes,
      identity: "x".repeat(targetBytes - overhead),
    },
  };
  const text = JSON.stringify(padded);
  if (utf8ByteLength(text) !== targetBytes) {
    throw new Error(
      `Expected ${targetBytes} bytes, got ${utf8ByteLength(text)}`,
    );
  }
  const parsed = parseDraft(text);
  if (JSON.stringify(parsed) !== text) {
    throw new Error("Padded draft did not round-trip byte-for-byte");
  }
  return { draft: parsed, text };
}

export function makeCappedUserDraft(
  label: string,
  targetBytes: number,
): { draft: HeroDraft; text: string } {
  return padUserDraftToBytes(makeUserDraft(label), targetBytes);
}
