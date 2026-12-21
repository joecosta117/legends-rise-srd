import { loadEquipment } from "./equipment";
import type { Details } from "./ancestry";
import type { AncestryChoices } from "./model";
import type { SheetData } from "./drafts";

// Check only the selected owners. Never remove an unavailable ID from a backup.
type References = SheetData | SheetData["equipment"] | SheetData["abilities"];
const checks = new WeakMap<References, Promise<string[]>>();
export function checkReferences(sheet: References) {
  let pending = checks.get(sheet);
  if (!pending) {
    pending = unresolved(sheet).catch(() => [
      "Unable to load the content library",
    ]);
    checks.set(sheet, pending);
  }
  return pending;
}

async function unresolved(sheet: References) {
  const { loadAbilities } = await import("./abilities");
  const { weapons, armor, items } = Array.isArray(sheet)
    ? { weapons: [], armor: [], items: [] }
    : "equipment" in sheet
      ? sheet.equipment
      : sheet;
  const abilities = Array.isArray(sheet)
    ? sheet
    : "abilities" in sheet
      ? sheet.abilities
      : [];
  // Prime the same selection cache that Combat and Hero read. Only isolate
  // individual failures if the whole selection could not resolve.
  const missingAbilities = loadAbilities(abilities).then(
    () => [],
    () =>
      Promise.all(
        abilities.map(async (entry) => {
          if ("custom" in entry) return;
          try {
            await loadAbilities([entry]);
          } catch {
            return entry.contentId;
          }
        }),
      ),
  );
  const results = await Promise.all([
    ...[...weapons, ...armor, ...items].flatMap((item) =>
      (
        [
          item.contentId,
          item.weaponType,
          item.weaponGroup,
          item.armorType,
        ] as const
      ).map(async (id) => {
        if (id === undefined) return;
        try {
          const entry = await loadEquipment(id);
          if (
            id === item.contentId &&
            item.name === undefined &&
            !("name" in entry)
          )
            return id;
        } catch {
          return id || item.id;
        }
      }),
    ),
  ]);
  const missing = [...(await missingAbilities), ...results];
  return [...new Set(missing.filter((id) => id !== undefined))];
}

type AncestryResult = {
  details?: Details;
  pending?: string[];
  missing: string[];
};
const ancestryChecks = new WeakMap<AncestryChoices, Promise<AncestryResult>>();
export function checkAncestry(choice: AncestryChoices) {
  let pending = ancestryChecks.get(choice);
  if (!pending) {
    pending = resolveAncestry(choice).catch(() => ({
      missing: [
        choice.primary,
        ...(choice.secondary ? [choice.secondary] : []),
      ],
    }));
    ancestryChecks.set(choice, pending);
  }
  return pending;
}

async function resolveAncestry(
  choice: AncestryChoices,
): Promise<AncestryResult> {
  const [
    { loadAncestry, loadAbilities },
    { ancestryDetails, normalize, options },
  ] = await Promise.all([import("./abilities"), import("./ancestry")]);
  const owners = await Promise.all([
    loadAncestry(choice.primary),
    ...(choice.secondary ? [loadAncestry(choice.secondary)] : []),
  ]);
  const clean = normalize(owners, choice);
  const details = ancestryDetails(owners, clean);
  const missing = (choice.grantIds ?? []).filter(
    (id) =>
      !details.abilities.some(
        (entry) => "contentId" in entry && entry.contentId === id,
      ),
  );
  for (const id of choice.characteristics ?? [])
    if (!clean.characteristics?.includes(id)) missing.push(id);
  for (const key of ["soul", "size", "talent", "elven", "draconic"] as const)
    if (choice[key] && clean[key] !== choice[key]) missing.push(choice[key]);
  const definitions = await loadAbilities(details.abilities);
  details.labels = definitions.map((ability) => ability.name);
  const { sizes, souls, draconic, elven, animals } = options(owners, clean);
  const pending: string[] = [];
  if (sizes.length > 1 && !clean.size) pending.push("Size");
  if (souls.length && !clean.soul) pending.push("Elemental Soul");
  if (draconic?.length && !clean.draconic) pending.push("Draconic Heritage");
  if (elven?.length && !clean.elven) pending.push("Elven Heritage");
  for (
    let i = clean.characteristics?.length ?? 0;
    i < (animals?.choose ?? 0);
    i++
  )
    pending.push("Beastkin characteristic");
  return { details, missing, pending };
}
