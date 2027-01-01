import { ApiError, createSheet, type PortraitSource, type SheetWrite } from "./api";
import { readDrafts, type HeroDraft } from "./drafts";

export type LocalCopyOffer = {
  draft: HeroDraft;
  status: "new" | "changed";
  copiedAt?: string;
  cloudId?: string;
};

type CopyRecord = {
  fingerprint: string;
  copiedAt: string;
  cloudId?: string;
};

type CopyRecords = Record<string, CopyRecord>;

const copiesPrefix = "legends-rise:local-copies:";

function copiesKey(accountId: string) {
  return copiesPrefix + encodeURIComponent(accountId);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCopies(accountId: string): CopyRecords {
  try {
    const raw = localStorage.getItem(copiesKey(accountId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return {};
    const records: CopyRecords = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (
        isRecord(value) &&
        typeof value.fingerprint === "string" &&
        typeof value.copiedAt === "string"
      ) {
        records[id] = {
          fingerprint: value.fingerprint,
          copiedAt: value.copiedAt,
          ...(typeof value.cloudId === "string"
            ? { cloudId: value.cloudId }
            : {}),
        };
      }
    }
    return records;
  } catch {
    return {};
  }
}

function writeCopies(accountId: string, records: CopyRecords) {
  try {
    localStorage.setItem(copiesKey(accountId), JSON.stringify(records));
  } catch {
    // The cloud copy succeeded; an unavailable tracker only means the local
    // hero remains on offer for another copy.
  }
}

function canonical(value: unknown): string {
  if (Array.isArray(value))
    return "[" + value.map((item) => canonical(item)).join(",") + "]";
  if (isRecord(value)) {
    return (
      "{" +
      Object.keys(value)
        .filter((key) => value[key] !== undefined)
        .sort()
        .map((key) => JSON.stringify(key) + ":" + canonical(value[key]))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(value);
}

function fingerprint(draft: HeroDraft) {
  const content: Record<string, unknown> = { ...draft };
  delete content.modifiedAt;
  return canonical(content);
}

// Local heroes stay in `legends-rise:hero:*`. Per-account records remember
// which local content was already copied so only new or changed heroes appear.
export function listLocalCopyOffers(accountId: string): LocalCopyOffer[] {
  if (!accountId.trim()) return [];
  const records = readCopies(accountId);
  const offers: LocalCopyOffer[] = [];
  for (const draft of readDrafts().drafts) {
    const record = records[draft.id];
    if (record && record.fingerprint === fingerprint(draft)) continue;
    offers.push({
      draft,
      status: record ? "changed" : "new",
      ...(record?.copiedAt ? { copiedAt: record.copiedAt } : {}),
      ...(record?.cloudId ? { cloudId: record.cloudId } : {}),
    });
  }
  return offers;
}

export async function copyLocalHero(
  draft: HeroDraft,
  accountId: string,
  source?: PortraitSource,
): Promise<SheetWrite> {
  if (!accountId.trim()) throw new ApiError(0, "account_required");
  const localId = draft.id;
  const copiedFingerprint = fingerprint(draft);
  const copy = structuredClone(draft);
  copy.id = crypto.randomUUID();
  copy.modifiedAt = new Date().toISOString();
  const created = await createSheet(copy, accountId, source);
  const records = readCopies(accountId);
  records[localId] = {
    fingerprint: copiedFingerprint,
    copiedAt: new Date().toISOString(),
    cloudId: created.id,
  };
  writeCopies(accountId, records);
  return created;
}
