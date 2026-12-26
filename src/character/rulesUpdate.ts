import { adjustCounters } from "./ancestry";
import type { classDetails } from "./classDetails";
import type { HeroDraft, SheetData } from "./drafts";
import { validCounter } from "./model";
import { normalLevelLimit } from "./progression";

type Details = ReturnType<typeof classDetails>;
type Resources = SheetData["resources"];
type Difference = {
  label: string;
  saved: string;
  published: string;
  read: (sheet: SheetData) => string;
  apply?: (sheet: SheetData, state: HeroDraft["state"]) => void;
};

// A stored balance is recovery data, not proof of an active provider.
// Only change the projection. Independent counters are added by resolveHero.
export function availablePools(draft: HeroDraft, details?: Details) {
  const { sheet, classChoice } = draft;
  const withheld: string[] = [];
  if (
    !sheet ||
    !details ||
    !classChoice ||
    !draft.sources.some(
      (s) => s.kind === "Class" && s.contentId === classChoice.id,
    )
  )
    return { sheet, withheld };
  const resources = { ...sheet.resources };
  if (resources.mana !== undefined && details.mana === undefined) {
    withheld.push("Base mana");
    delete resources.mana;
  }
  if (resources.extras)
    resources.extras = resources.extras.filter((pool) => {
      if (details.counters.some((c) => c.id === pool.id)) return true;
      if (
        details.independent.some(
          (f) => f.benefit?.counter && "grant:" + f.id === pool.id,
        )
      )
        return false;
      if (
        !pool.id.startsWith("grant:class.") &&
        !pool.id.startsWith("grant:subclass.") &&
        !sheet.abilities.some(
          (a) =>
            "contentId" in a &&
            a.id === pool.id &&
            a.id === "grant:" + a.contentId &&
            draft.sources.some(
              (s) =>
                s.id === a.sourceId &&
                (s.kind === "Class" || s.kind === "Subclass"),
            ),
        )
      )
        return true;
      withheld.push(pool.label);
      return false;
    });
  return { sheet: { ...sheet, resources }, withheld };
}

export function compareRules(
  draft: HeroDraft,
  details: Details | undefined,
  blocked: boolean,
  totals: (sheet: SheetData) => Resources,
  uncertain: (pool: "maxHP" | "mana" | "recoveries") => boolean,
) {
  const { sheet, classChoice } = draft;
  const changes: Difference[] = [];
  if (!sheet || !details || !classChoice) return changes;
  const { statistics: stats, resources } = sheet;
  const roots = draft.sources.filter((s) => s.kind === "Class");
  const eligible =
    !blocked &&
    !draft.dualSetup &&
    !classChoice.dual &&
    !draft.mythicalTalents?.length &&
    draft.level <= normalLevelLimit &&
    !draft.sources.some((s) => s.archetype) &&
    roots.length === 1 &&
    roots[0].contentId === classChoice.id &&
    sheet.tier === details.tier &&
    sheet.proficiencyBonus === details.proficiencyBonus;
  const add = (
    label: string,
    read: Difference["read"],
    published: string,
    apply?: Difference["apply"],
  ) => {
    changes.push({
      label,
      read,
      saved: read(sheet),
      published,
      apply: eligible ? apply : undefined,
    });
  };
  for (const key of ["maxHP", "recoveries", "mana"] as const) {
    const current = details[key];
    if (resources[key] === current) continue;
    const counter = key === "maxHP" ? "hp" : key;
    const supported =
      current !== undefined &&
      validCounter(current) &&
      validCounter(resources[key]);
    add(
      { maxHP: "Base HP", recoveries: "Base recoveries", mana: "Base mana" }[
        key
      ],
      (s) => String(s.resources[key] ?? "None"),
      String(current ?? "None"),
      supported
        ? (next, state) => {
            next.resources[key] = current;
            const after = totals(next);
            if (!validCounter(after[key]))
              throw new Error("Unsupported maximum");
            // Only a known previous effective limit can follow a changed maximum.
            // Copy back just this counter, never initialize unrelated resources.
            if (uncertain(key) || draft.state[counter] === undefined) return;
            const before = totals(sheet);
            if (!validCounter(before[key])) return;
            const value = adjustCounters(draft.state, before, after)[counter];
            if (value !== undefined) state[counter] = value;
          }
        : undefined,
    );
  }
  const [land] = stats.movement;
  if (
    stats.classSpeedBonus !== undefined &&
    (stats.classSpeedBonus !== details.speed - 1 ||
      (land?.type === "Land" && land.speed !== details.speed))
  ) {
    add(
      "Land speed",
      (s) =>
        s.statistics.movement.map((m) => m.type + " " + m.speed).join(", ") +
        " (class bonus " +
        s.statistics.classSpeedBonus +
        ")",
      "Land " + details.speed + " (class bonus " + (details.speed - 1) + ")",
      stats.movement.length === 1 &&
        land.type === "Land" &&
        land.speed === 1 + stats.classSpeedBonus &&
        validCounter(details.speed)
        ? (next) => {
            next.statistics.classSpeedBonus = details.speed - 1;
            next.statistics.movement = [{ ...land, speed: details.speed }];
          }
        : undefined,
    );
  }
  for (const key of ["weaponTraining", "armorTraining"] as const) {
    const saved = stats[key],
      published = details[key];
    const extra = published.filter((t) => !saved.includes(t));
    const removed = saved.some((t) => !published.includes(t));
    if (!extra.length && !removed) continue;
    add(
      key === "weaponTraining" ? "Weapon training" : "Armor training",
      (s) => s.statistics[key].join(", ") || "None",
      published.join(", ") || "None",
      removed
        ? undefined
        : (next) => {
            next.statistics[key] = [...saved, ...extra];
          },
    );
  }
  return changes;
}

// Only these leaf fields are writable. Never replace a source or learned instance.
export function applyRules(draft: HeroDraft, selected: Difference[]) {
  if (!draft.sheet || !selected.length) throw new Error("No changes selected");
  const sheet = {
    ...draft.sheet,
    statistics: { ...draft.sheet.statistics },
    resources: { ...draft.sheet.resources },
  };
  const state = { ...draft.state };
  for (const change of selected) {
    if (!change.apply) throw new Error("Manual review required");
    change.apply(sheet, state);
  }
  return { ...draft, sheet, state };
}

export function replacements(changes: Difference[], updated: HeroDraft) {
  const sheet = updated.sheet;
  if (!sheet) return [];
  return changes.flatMap(({ label, saved, read }) => {
    const next = read(sheet);
    return next === saved ? [] : [label + " · " + saved + " → " + next];
  });
}
