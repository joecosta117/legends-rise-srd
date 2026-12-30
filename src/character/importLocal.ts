import { parseDraft } from "./drafts";
import { putSheetText } from "./api";

export type ImportResult = { imported: number; failed: number };

const prefix = "legends-rise:hero:";
let inFlight: Promise<ImportResult> | undefined;

async function importDrafts(): Promise<ImportResult> {
  const result: ImportResult = { imported: 0, failed: 0 };
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) keys.push(key);
    }
  } catch {
    return result;
  }
  for (const key of keys) {
    let value: string | null;
    try {
      value = localStorage.getItem(key);
    } catch {
      result.failed++;
      continue;
    }
    if (value === null) continue;
    let id: string;
    try {
      id = parseDraft(value).id;
    } catch {
      // Corrupt records are left untouched and not counted as failures.
      continue;
    }
    try {
      await putSheetText(id, value);
    } catch {
      result.failed++;
      continue;
    }
    result.imported++;
    try {
      localStorage.removeItem(key);
    } catch {
      // Uploaded; a later scan repeats the idempotent PUT.
    }
  }
  return result;
}

export function migrateLocalDrafts(): Promise<ImportResult> {
  if (inFlight) return inFlight;
  const run = importDrafts();
  inFlight = run;
  const clear = () => {
    if (inFlight === run) inFlight = undefined;
  };
  void run.then(clear, clear);
  return run;
}
