import { dualPackages } from "../content/dualClass";
import { normalProgressionLevel } from "./progression";
import { validMythicalSelections } from "./mythicalTalents";
import { normalizeStrikeOverrides, sourceKinds } from "./model";
import type {
  ActionType,
  AncestryChoices,
  CustomFeature,
  ClassChoice,
  Character,
  CharacterConfig,
  FeatureSource,
  GameplayState,
  LearnedAbility,
  Item,
} from "./model";
import {
  validTraining,
  validMagic,
  validFeatures,
  validEquipment,
  validSheet,
  validStateShape,
  counterIssue,
} from "./validateSheet";

export const noteSections = [
  "identity",
  "ancestry",
  "class",
  "experiences",
  "equipment",
  "defenses",
  "talents",
  "themes",
  "styles",
  "magic",
  "heroic",
  "legendary",
  "mythical",
] as const;
export type NoteSection = (typeof noteSections)[number];

// Identity and sources have one owner, even when a complete sheet is attached.
export type SheetData = Omit<
  CharacterConfig,
  | "id"
  | "name"
  | "sources"
  | "progression"
  | "strikeDamageAdjustment"
  | "mythicalTalents"
  | "ancestry"
  | "classChoice"
> &
  Omit<CharacterConfig["progression"], "level">;

export const statLabels = {
  maxHP: "Maximum HP",
  recoveries: "Maximum recoveries",
  mana: "Maximum mana",
  proficiencyBonus: "Proficiency bonus",
  strikeDamage: "Strike Damage",
  guard: "Guard",
  spirit: "Spirit",
} as const;
export type Adjustments = Partial<Record<keyof typeof statLabels, number>> & {
  notes?: string;
};

export interface HeroDraft
  extends Pick<
    CharacterConfig,
    "id" | "name" | "mythicalTalents" | "portrait"
  > {
  version: 1;
  modifiedAt?: string;
  adjustments?: Adjustments;
  customFeatures?: CustomFeature[];
  abilityOrder?: Partial<Record<ActionType | "Passive", string[]>>;
  sheet?: SheetData;
  equipment?: CharacterConfig["equipment"];
  // Before class selection, the draft holds the sheet's ordinary selections.
  spells?: LearnedAbility[];
  techniques?: LearnedAbility[];
  experiences?: string[];
  trainedExperiences?: string[];
  gmExperiences?: string[];
  ancestry?: AncestryChoices;
  classChoice?: ClassChoice;
  // Incomplete editor pair. Keep the current build intact until both are chosen.
  dualSetup?: [string, string];
  state: GameplayState;
  level: number;
  notes: Partial<Record<NoteSection, string>>;
  sources: FeatureSource[];
  overrides: Partial<
    Pick<
      CharacterConfig["statistics"],
      "guard" | "spirit" | "size" | "creatureType" | "vision"
    >
  >;
}

function emptyState(): GameplayState {
  return {
    hp: 0,
    temporaryHP: 0,
    recoveries: 0,
    heroPoints: 0,
    extras: {},
    gold: 0,
    aligned: [],
    backstory: "",
    campaignNotes: "",
    miscellaneousGear: "",
    expended: [],
  };
}

export function fromCharacter({ config, state }: Character): HeroDraft {
  const {
    id,
    name,
    sources,
    classChoice,
    ancestry,
    mythicalTalents,
    strikeDamageAdjustment,
    progression: { level, ...progression },
    ...rest
  } = config;
  return {
    version: 1,
    id,
    name,
    level,
    notes: {},
    sources,
    overrides: {},
    ...(mythicalTalents && { mythicalTalents }),
    ...(ancestry && { ancestry }),
    ...(classChoice && { classChoice }),
    ...(strikeDamageAdjustment && {
      adjustments: { strikeDamage: strikeDamageAdjustment },
    }),
    sheet: { ...rest, ...progression },
    state,
  };
}

export function ordinaryExperiences(draft: HeroDraft) {
  return draft.sheet?.experiences ?? draft.experiences ?? [];
}

export function draftPortrait(draft: HeroDraft) {
  return draft.sheet ? draft.sheet.portrait : draft.portrait;
}

export function acquiredExperiences(draft: HeroDraft) {
  return [
    ...ordinaryExperiences(draft),
    ...(draft.trainedExperiences ?? []),
    ...(draft.gmExperiences ?? []),
  ].filter((name) => name.trim());
}

export function tierForLevel(level: number) {
  level = normalProgressionLevel(level);
  return level >= 8 ? 3 : level >= 5 ? 2 : 1;
}

export function sheetConfig(
  draft: HeroDraft,
  calculated?: Pick<CharacterConfig["statistics"], "guard" | "spirit">,
): CharacterConfig | undefined {
  const {
    sheet,
    id,
    name,
    level,
    sources,
    overrides,
    ancestry,
    classChoice,
    mythicalTalents,
  } = draft;
  if (!sheet) return;
  const { tier, proficiencyBonus, ...config } = sheet;
  const statistics = { ...config.statistics, ...calculated };
  return {
    ...config,
    ...(draft.adjustments?.strikeDamage && {
      strikeDamageAdjustment: draft.adjustments.strikeDamage,
    }),
    experiences: acquiredExperiences(draft),
    id,
    name,
    sources,
    ...(mythicalTalents && { mythicalTalents }),
    ...(ancestry && { ancestry }),
    ...(classChoice && { classChoice }),
    progression: { level, tier, proficiencyBonus },
    statistics: { ...statistics, ...overrides },
  };
}

export function newDraft(): HeroDraft {
  return {
    version: 1,
    id: crypto.randomUUID(),
    name: "",
    level: 1,
    notes: {},
    sources: [],
    overrides: {},
    state: emptyState(),
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function identifier(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validSources(value: unknown): value is FeatureSource[] {
  if (!Array.isArray(value)) return false;
  const ids = new Set<string>();
  for (const source of value) {
    if (
      !record(source) ||
      !identifier(source.id) ||
      (source.archetype !== undefined &&
        (!record(source.archetype) ||
          !identifier(source.contentId) ||
          !["Heroic Archetype", "Legendary Archetype"].includes(
            String(source.kind),
          ) ||
          (source.archetype.gm !== undefined &&
            typeof source.archetype.gm !== "boolean") ||
          !record(source.archetype.picks) ||
          !Object.values(source.archetype.picks).every(identifier))) ||
      (source.trainingSlot !== undefined &&
        (source.kind !== "Fighting Style" ||
          !identifier(source.trainingSlot) ||
          !identifier(source.contentId))) ||
      ids.has(source.id) ||
      !sourceKinds.some((kind) => kind === source.kind) ||
      (source.name !== undefined && typeof source.name !== "string") ||
      (source.contentId !== undefined && !identifier(source.contentId)) ||
      (source.features !== undefined &&
        (!Array.isArray(source.features) ||
          !source.features.every(
            (feature: unknown) => typeof feature === "string",
          )))
    )
      return false;
    ids.add(source.id);
  }
  const roots = value.filter((s) => s.archetype);
  const standard = roots.filter((s) => !s.archetype.gm);
  if (
    new Set(standard.map((s) => s.kind)).size !== standard.length ||
    new Set(roots.map((s) => s.contentId)).size !== roots.length
  )
    return false;
  return value.every(
    ({ id, sourceId }) =>
      sourceId === undefined || (sourceId !== id && ids.has(sourceId)),
  );
}

function validAncestry(value: unknown) {
  return (
    record(value) &&
    identifier(value.primary) &&
    (value.automaticSize === undefined || value.automaticSize === true) &&
    value.primary !== value.secondary &&
    (value.secondary === undefined || identifier(value.secondary)) &&
    ["size", "soul", "elven", "draconic", "talent", "exception"].every(
      (key) => value[key] === undefined || typeof value[key] === "string",
    ) &&
    (value.grantIds === undefined ||
      (Array.isArray(value.grantIds) && value.grantIds.every(identifier))) &&
    (value.characteristics === undefined ||
      (Array.isArray(value.characteristics) &&
        value.characteristics.every(identifier) &&
        new Set(value.characteristics).size === value.characteristics.length))
  );
}

type GrantContext = Pick<HeroDraft, "sources" | "sheet">;

// Rebuilt class grants and a former multiclass path cannot establish
// independent ownership. A GM may explicitly grant the official feature.
export function eligibleThirdLevel(
  id: string,
  other: string,
  context?: GrantContext,
) {
  const pair = dualPackages.filter((p) => p.id === id || p.id === other);
  return pair.filter(
    ({ requires }) =>
      !requires ||
      pair.some((p) => p.grants.some((g) => g.id === requires)) ||
      context?.sheet?.abilities.some(
        (a) =>
          "contentId" in a &&
          a.contentId === requires &&
          !a.talentSlot &&
          context.sources.some(
            (s) => s.id === a.sourceId && s.kind === "Custom",
          ),
      ),
  );
}

function classId(id: unknown): id is string {
  return typeof id === "string" && /^class\.[a-z0-9-]+$/.test(id);
}

// Version 1 stores ownership and identifiers, not a snapshot of the catalog.
function dualShape(id: string, dual: unknown, level: number) {
  if (
    !record(dual) ||
    !classId(id) ||
    !classId(dual.classId) ||
    dual.classId === id
  )
    return false;
  const pair = [id, dual.classId];
  const {
    defenseClassId,
    equipmentClassId,
    summonerSubclassId,
    thirdLevelFeatureId,
  } = dual;
  return (
    [defenseClassId, equipmentClassId].every(
      (key) => key === "" || pair.some((member) => member === key),
    ) &&
    (summonerSubclassId === undefined ||
      (pair.includes("class.summoner") &&
        typeof summonerSubclassId === "string" &&
        /^subclass\.summoner\.[a-z0-9-]+$/.test(summonerSubclassId))) &&
    (thirdLevelFeatureId === undefined ||
      (level >= 3 &&
        typeof thirdLevelFeatureId === "string" &&
        pair.some(
          (member) =>
            thirdLevelFeatureId.startsWith(member + ".") &&
            /^[a-z0-9-]+$/.test(thirdLevelFeatureId.slice(member.length + 1)),
        )))
  );
}

export function classShape(value: unknown, level: number) {
  return (
    record(value) &&
    identifier(value.id) &&
    (value.subclassId === undefined || identifier(value.subclassId)) &&
    (value.dual === undefined ||
      (value.subclassId === undefined &&
        dualShape(value.id, value.dual, level))) &&
    record(value.picks) &&
    Object.values(value.picks).every(
      (values) =>
        Array.isArray(values) && values.every((v) => typeof v === "string"),
    )
  );
}

function isDraftShape(value: unknown): value is HeroDraft {
  if (
    !record(value) ||
    value.version !== 1 ||
    (value.modifiedAt !== undefined &&
      (typeof value.modifiedAt !== "string" ||
        !Number.isFinite(Date.parse(value.modifiedAt)))) ||
    !identifier(value.id) ||
    typeof value.name !== "string" ||
    typeof value.level !== "number" ||
    !Number.isSafeInteger(value.level) ||
    value.level < 1 ||
    !validMythicalSelections(value.mythicalTalents, value.level, true) ||
    (value.portrait !== undefined &&
      (value.sheet !== undefined || typeof value.portrait !== "string")) ||
    (value.equipment !== undefined &&
      (value.sheet !== undefined || !validEquipment(value.equipment))) ||
    (value.sheet !== undefined && value.experiences !== undefined) ||
    ![value.experiences, value.trainedExperiences, value.gmExperiences].every(
      (list) =>
        list === undefined ||
        (Array.isArray(list) && list.every((name) => typeof name === "string")),
    ) ||
    !record(value.notes) ||
    !Object.entries(value.notes).every(
      ([key, note]) =>
        noteSections.some((section) => section === key) &&
        typeof note === "string",
    ) ||
    (value.adjustments !== undefined &&
      (!record(value.adjustments) ||
        !Object.entries(value.adjustments).every(([key, amount]) =>
          key === "notes"
            ? typeof amount === "string"
            : Object.keys(statLabels).includes(key) &&
              Number.isSafeInteger(amount),
        ))) ||
    !record(value.overrides) ||
    !Object.entries(value.overrides).every(([key, score]) =>
      ["size", "creatureType", "vision"].includes(key)
        ? typeof score === "string"
        : (key === "guard" || key === "spirit") && Number.isFinite(score),
    ) ||
    (value.ancestry !== undefined && !validAncestry(value.ancestry)) ||
    !validSources(value.sources) ||
    (value.techniques !== undefined && value.sheet !== undefined) ||
    !validMagic(value.sources, value.spells, value.sheet) ||
    !validTraining(value.sources, value.techniques, value.sheet) ||
    (value.abilityOrder !== undefined &&
      (!record(value.abilityOrder) ||
        !Object.entries(value.abilityOrder).every(
          ([category, ids]) =>
            [
              "Action",
              "Maneuver",
              "Reaction",
              "Free Action",
              "Passive",
              "Ritual",
            ].includes(category) &&
            Array.isArray(ids) &&
            ids.every((id) => typeof id === "string"),
        ))) ||
    (value.customFeatures !== undefined &&
      !validFeatures(value.customFeatures)) ||
    !validStateShape(value.state) ||
    (value.sheet !== undefined && !validSheet(value.sheet, value.sources)) ||
    (value.dualSetup !== undefined &&
      (!Array.isArray(value.dualSetup) ||
        value.dualSetup.length !== 2 ||
        !value.dualSetup.includes("") ||
        !value.dualSetup.every((id) => id === "" || classId(id)))) ||
    (value.classChoice !== undefined &&
      (!value.sheet || !classShape(value.classChoice, value.level)))
  ) {
    return false;
  }
  // Direct purchases and explicit path reservations spend the same slot.
  const available = new Set<string>(
    value.mythicalTalents
      ?.filter((p) => p.contentId === "mythical.hero")
      .map((p) => p.slot),
  );
  for (const source of value.sources) {
    if (source.kind === "Mythical Talents") return false;
    for (const key of Object.keys(source.archetype?.picks ?? {}))
      if (/^mythical:[^:]+$/.test(key) && !available.delete(key)) return false;
  }
  for (const entry of [...value.sources, ...(value.sheet?.abilities ?? [])]) {
    for (const key of [
      entry.magicSlot,
      entry.trainingSlot,
      "talentSlot" in entry ? entry.talentSlot : undefined,
    ])
      if (
        typeof key === "string" &&
        key.startsWith("mythical:") &&
        !available.delete(key)
      )
        return false;
  }
  return true;
}

function readRecord(json: string): HeroDraft {
  const value: unknown = JSON.parse(json);
  // Early planning drafts predate the sheet and have no gameplay state.
  if (
    record(value) &&
    value.sheet === undefined &&
    value.state === undefined &&
    Object.keys(value).every((key) =>
      [
        "version",
        "id",
        "name",
        "level",
        "notes",
        "sources",
        "overrides",
      ].includes(key),
    )
  )
    value.state = emptyState();
  if (!isDraftShape(value))
    throw new Error("Invalid or unsupported hero draft");
  return normalizeStrikes(value);
}

// Keep the saved snapshot and the next read identical for concurrent edit checks.
function normalizeStrikes(draft: HeroDraft): HeroDraft {
  const gear = draft.sheet?.equipment ?? draft.equipment;
  if (!gear) return draft;
  let changed = false;
  function normalize<T extends Item>(item: T): T {
    if (!item.strikeOverrides) return item;
    const overrides = normalizeStrikeOverrides(item.strikeOverrides);
    if (overrides === item.strikeOverrides) return item;
    changed = true;
    const next = { ...item };
    if (overrides) next.strikeOverrides = overrides;
    else delete next.strikeOverrides;
    return next;
  }
  const equipment = {
    ...gear,
    weapons: gear.weapons.map(normalize),
    armor: gear.armor.map(normalize),
    items: gear.items.map(normalize),
    ...(gear.removedRelics && {
      removedRelics: gear.removedRelics.map(normalize),
    }),
  };
  if (!changed) return draft;
  return draft.sheet
    ? { ...draft, sheet: { ...draft.sheet, equipment } }
    : { ...draft, equipment };
}

export class CounterError extends Error {}

export function parseDraft(json: string): HeroDraft {
  const draft = readRecord(json);
  const issue = counterIssue(draft.state);
  if (issue) throw new CounterError("Invalid or unsupported counter. " + issue);
  return draft;
}

// Separate keys keep a bad record or a save in another tab isolated.
const prefix = "legends-rise:hero:";
export function readDrafts() {
  const drafts: HeroDraft[] = [];
  const repairs: { id: string; name: string; issue: string; json: string }[] =
    [];
  const unreadable: { id: string; json: string }[] = [];
  let warning = "";
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      let json: string | null = null;
      try {
        json = localStorage.getItem(key);
        if (json === null) continue;
        const draft = readRecord(json);
        if (key !== prefix + draft.id) throw new Error();
        const issue = counterIssue(draft.state);
        if (issue)
          repairs.push({ id: draft.id, name: draft.name, issue, json });
        else drafts.push(draft);
      } catch {
        if (json !== null)
          unreadable.push({ id: key.slice(prefix.length), json });
        warning =
          "Some saved heroes could not be read. Their data is unchanged. Check Manage Heroes for available backups.";
      }
    }
  } catch {
    warning = "Browser storage is unavailable. Export your draft to keep it.";
  }
  if (repairs.length)
    warning = (
      warning +
      " Some heroes need numerical repair. Use Manage Heroes to export the originals."
    ).trim();
  return { drafts, warning, repairs, unreadable };
}

class DraftError extends Error {}

export function saveFailureReason(error: unknown) {
  if (error instanceof DraftError) return error.message;
  if (error instanceof DOMException) {
    if (error.name === "QuotaExceededError")
      return "Browser storage limit reached. Export a backup before freeing space, then retry.";
    if (error.name === "SecurityError")
      return "Browser storage access is blocked. Check site permissions and retry.";
  }
  return "Check browser storage and retry. Export a backup before leaving.";
}

function checkStored(id: string, previous?: HeroDraft) {
  const key = prefix + id;
  const stored = localStorage.getItem(key);
  if (stored === null) {
    if (previous)
      throw new DraftError(
        "This hero is no longer in browser storage. Export a backup before leaving.",
      );
    return key;
  }
  if (!previous)
    throw new DraftError(
      "A hero with this ID already exists. Export a backup and check Manage Heroes before importing a separate copy.",
    );
  let current: HeroDraft;
  try {
    current = parseDraft(stored);
  } catch {
    throw new DraftError(
      "The saved copy could not be read. Export your edits before checking Manage Heroes for the original.",
    );
  }
  if (JSON.stringify(current) === JSON.stringify(previous)) return key;
  throw new DraftError(
    "The saved copy changed. Export your edits before reopening the latest copy in Manage Heroes.",
  );
}

export function saveDraft(draft: HeroDraft, previous?: HeroDraft) {
  if (!isDraftShape(draft) || counterIssue(draft.state))
    throw new DraftError(
      "Invalid hero draft. Check your entries and export a backup before leaving.",
    );
  const key = checkStored(draft.id, previous);
  const saved = {
    ...normalizeStrikes(draft),
    modifiedAt: new Date().toISOString(),
  };
  localStorage.setItem(key, JSON.stringify(saved));
  return saved;
}

export function deleteDraft(draft: HeroDraft) {
  localStorage.removeItem(checkStored(draft.id, draft));
}

export function duplicateDraft(
  draft: HeroDraft,
  library: readonly HeroDraft[],
) {
  const copy = structuredClone(draft);
  copy.id = crypto.randomUUID();
  const name = draft.name.trim() || "Unnamed Hero";
  const names = new Set(library.map((hero) => hero.name.trim()));
  copy.name = name + " (Copy)";
  for (let i = 2; names.has(copy.name); i++)
    copy.name = name + " (Copy " + i + ")";
  return saveDraft(copy);
}
