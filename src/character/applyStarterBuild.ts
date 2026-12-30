import { loadClass, loadStyle } from "./abilities";
import { applyClass, classDetails, classPicks, pickName } from "./classes";
import { acquiredExperiences, type HeroDraft } from "./drafts";
import { experienceAllowance, experienceGrants } from "./experiences";
import { canStartBuild, type CreationScope } from "./starterEligibility";
import {
  activeRelics,
  changeItem,
  equip,
  inventory,
  isRelic,
  withEquipment,
} from "./inventory";
import { learnMagic, magicPlan, reconcileMagic } from "./magic";
import type { ClassChoice, Item } from "./model";
import { checkAncestry } from "./references";
import type { StartingChoices } from "./starterBuilds";
import { learnTraining, trainingPlan, reconcileTraining } from "./training";
import { learnUpgrade, removeUpgrade } from "./upgrades";
import { resolveHero } from "./resolve";

// A subclass edit normally keeps purchases supported by the same class.
// For an explicit build change use the editors' removal operations to free
// those slots. Leave ancestry and independent purchases to the normal guard.
export async function releaseClassChoices(draft: HeroDraft) {
  const { defense, d: ancestry, active } = await resolveHero(draft);
  const { owner, classDetails: details } = defense;
  const prior = draft.classChoice;
  if (!owner || !details || !prior || !draft.sheet)
    throw new Error("Missing class");
  const fromClass = (slot?: string) => slot?.startsWith(prior.id + ".");
  const lost: string[] = [];
  const retained: ClassChoice["picks"] = {};
  for (const [key, values] of Object.entries(prior.picks)) {
    const feature = owner.features.find((f) => f.id === key);
    if (feature?.faithTraditions || key.startsWith("talent:"))
      retained[key] = values;
    else if (feature || key === "faith") {
      const names = values.map(
        (v) =>
          details.performanceSlots.find((s) => s.selected?.id === v)?.selected
            ?.card.name ?? pickName(feature, v, inventory(draft).weapons),
      );
      if (key === "faith")
        lost.push("Faith associations · " + names.join(", "));
      else lost.push(...names);
    }
  }
  for (const { entry, upgrade } of details.upgrades.acquired) {
    if (!fromClass(entry.upgradeSlot)) continue;
    draft = removeUpgrade(draft, entry);
    lost.push(upgrade.name);
  }
  for (const entry of [...draft.sources, ...(draft.sheet?.abilities ?? [])]) {
    const change = fromClass(entry.trainingSlot)
      ? reconcileTraining(draft, details, entry.id)
      : fromClass(entry.magicSlot)
        ? reconcileMagic(draft, details, entry.id)
        : undefined;
    if (change) {
      draft = change.updated;
      lost.push(...change.lost);
    }
  }
  // At level 1 a class can fund one class or theme talent.
  const talent = draft.sheet?.abilities.find((a) => fromClass(a.talentSlot));
  const change = applyClass(
    draft,
    { id: prior.id, picks: {} },
    owner,
    ancestry,
    draft.level,
    owner,
    talent && { remove: talent.id },
    undefined,
    active,
  );
  return {
    ...change,
    lost: [...lost, ...change.lost],
    retained,
    performanceSlots: details.performanceSlots,
  };
}

function startingEquipment(draft: HeroDraft, build: StartingChoices) {
  const carried = inventory(draft);
  const used = new Set<string>();
  function add(section: "weapons" | "armor" | "items", item: Item) {
    // A personal item can already fill this role. Match each copy once.
    const existing = carried[section].find(
      (i) =>
        !used.has(i.id) &&
        !isRelic(i) &&
        i.contentId === item.contentId &&
        (section === "armor" || i.name === item.name) &&
        i.weaponType === item.weaponType &&
        i.weaponGroup === item.weaponGroup &&
        (!item.implement || i.implement),
    );
    if (existing) {
      item = existing;
      used.add(item.id);
    } else draft = changeItem(draft, item.id, section, item);
    if (section === "armor" && !carried.equippedIds?.includes(item.id))
      draft = withEquipment(draft, equip(inventory(draft), item));
    return item.id;
  }
  add("armor", { id: crypto.randomUUID(), contentId: build.armor });
  if (build.shield)
    add("armor", {
      id: crypto.randomUUID(),
      contentId: "item.armor.shield",
      ...(build.shield === "implement" && { implement: true }),
    });
  const weaponIds = build.weapons?.map((weapon) =>
    add("weapons", { ...weapon, id: crypto.randomUUID() }),
  );
  if (build.implement)
    add("items", {
      id: crypto.randomUUID(),
      contentId: "item.goods.magic-implement",
      name: build.implement,
    });
  return { equipped: draft, weaponIds };
}

// Propose normal, editable selections on a new draft or just-selected class.
// Never reset existing choices, save a build marker, or accept arbitrary loadouts.
export async function applyStarterBuild(
  draft: HeroDraft,
  subclassId: string,
  session?: CreationScope,
) {
  const { starterBuilds } = await import("./starterBuilds");
  const build = starterBuilds.find((b) => b.subclassId === subclassId);
  if (!build) throw new Error("Unknown starter build");
  return applyStartingChoices(draft, build, session);
}

// Both catalogs use the same level 1 guard and purchase rules. A starter
// suggests one experience, while a pregenerated draft already has both.
export async function applyStartingChoices(
  draft: HeroDraft,
  build: StartingChoices & { experience?: string },
  session?: CreationScope,
) {
  const { subclassId, experience } = build;
  const current = draft.classChoice;
  if (
    !canStartBuild(draft, session) ||
    (current && current.id !== build.classId)
  )
    throw new Error("Starter builds require a new level 1 hero");

  const owner = await loadClass(build.classId);
  const choice: ClassChoice = {
    id: owner.id,
    subclassId,
    picks: Object.fromEntries(
      Object.entries(build.picks ?? {}).map(([key, values]) => [
        key,
        [...values],
      ]),
    ),
  };
  const { equipped, weaponIds } = startingEquipment(draft, build);
  if (build.arcaneWeaponIndex !== undefined) {
    const id = weaponIds?.[build.arcaneWeaponIndex];
    if (!id) throw new Error("Missing Arcane Weapon");
    choice.picks["class.swordmage.arcane-weapon"] = [id];
  }
  // The draft has no other class. Resolve the level 1
  // features and any starting talent in the same edit.
  const ancestry = draft.ancestry
    ? (await checkAncestry(draft.ancestry)).details
    : undefined;
  // The guard has verified that every existing purchase is ancestry-funded.
  // Preserve those instances and leave matching class choices open.
  const owned = new Set<string>(draft.ancestry?.grantIds);
  for (const source of draft.sources)
    if (source.contentId && (source.trainingSlot || source.magicSlot))
      owned.add(source.contentId);
  for (const ability of draft.sheet?.abilities ?? [])
    if (
      "contentId" in ability &&
      (ability.talentSlot || ability.magicSlot || ability.upgradeSlot)
    )
      owned.add(ability.contentId);
  const change = applyClass(
    equipped,
    choice,
    owner,
    ancestry,
    draft.level,
    current ? owner : undefined,
    build.talent && owned.has(build.talent.learn) ? undefined : build.talent,
    undefined,
    await activeRelics(inventory(draft)),
  );
  if (change.lost.length || change.affected.length || !change.updated.sheet)
    throw new Error("Starter build would replace existing selections");
  const experiences = [...change.updated.sheet.experiences];
  // Keep the two ordinary level 1 fields visible, even with no suggestion.
  const base = experienceAllowance(draft.level, []);
  while (experiences.length < base) experiences.push("");
  if (
    experience &&
    !acquiredExperiences(change.updated).some(
      (value) => value.trim().toLowerCase() === experience.toLowerCase(),
    )
  ) {
    const count = experiences.filter((value) => value.trim()).length;
    if (
      count < base ||
      count <
        experienceAllowance(draft.level, [
          ...(await experienceGrants(change.updated.sheet.abilities)),
          ...(ancestry ? await experienceGrants(ancestry.abilities) : []),
        ])
    ) {
      const empty = experiences.findIndex((value) => !value.trim());
      experiences[empty < 0 ? experiences.length : empty] = experience;
    }
  }
  let next: HeroDraft = {
    ...change.updated,
    sheet: { ...change.updated.sheet, experiences },
  };

  const details = () =>
    classDetails(
      owner,
      choice,
      next.level,
      next.sheet?.abilities,
      next.sources,
    );
  const initial = details();
  const options = classPicks(
    initial,
    choice,
    next.level,
    inventory(next).weapons,
  );
  const keys = new Set([
    ...options.map((p) => p.feature.id),
    ...initial.performanceSlots.map((s) => s.key),
  ]);
  // Starters can leave the Divine Origin open while supplying associations.
  if (options.some((p) => p.feature.faithTraditions)) {
    keys.add("faith");
    const { faith, faithCount } = magicPlan(next, initial);
    if (faith.length !== faithCount || new Set(faith).size !== faithCount)
      throw new Error("Incomplete faith associations");
  }
  if (
    options.some((p) => p.status && !p.feature.faithTraditions) ||
    // Performances granted by an existing talent are still the player's choice.
    initial.performanceSlots.some(
      (s) => !s.selected && initial.features.some((f) => f.id === s.key),
    ) ||
    Object.keys(choice.picks).some((key) => !keys.has(key))
  )
    throw new Error("Unavailable starter class choice");

  for (const id of build.upgrades ?? []) {
    if (owned.has(id)) continue;
    const plan = details().upgrades;
    const upgrade = plan.catalog.find((u) => u.id === id);
    if (!upgrade) throw new Error("Unknown upgrade " + id);
    next = learnUpgrade(next, plan, upgrade);
  }

  if (build.training && !owned.has(build.training[0])) {
    const [styleId, technique] = build.training;
    const style = await loadStyle(styleId);
    if (!style?.techniques.some((t) => t.id === technique))
      throw new Error("Unavailable starter technique " + technique);
    for (const purchase of [undefined, technique]) {
      const plan = trainingPlan(next, details());
      const slot = plan.offer(style.id, !!purchase);
      if (!slot || !plan.outstanding.includes(slot))
        throw new Error("No starting training choice for " + style.id);
      next = learnTraining(next, plan, style, purchase);
    }
  }

  // Ancestry can already supply a listed spell or a whole tradition. Leave
  // the class choice open, including spells learned with that tradition.
  for (const id of [...(build.traditions ?? []), ...(build.spells ?? [])]) {
    if (
      owned.has(id) ||
      (id.startsWith("spell.") && owned.has(id.split(".")[1]))
    )
      continue;
    const plan = magicPlan(next, details());
    const slot = plan.offer(id);
    if (
      !slot ||
      !plan.outstanding.includes(slot) ||
      slot.id.startsWith("zero:origin:")
    )
      throw new Error("No starting magic choice for " + id);
    next = learnMagic(next, plan, id);
  }
  return next;
}
