import { loadClass, loadStyle } from "./abilities";
import { applyClass, classDetails, classPicks } from "./classes";
import type { HeroDraft } from "./drafts";
import { canStartBuild, offerBuilds } from "./starterEligibility";
import {
  activeRelics,
  changeItem,
  equip,
  inventory,
  isRelic,
  withEquipment,
} from "./inventory";
import { learnMagic, magicPlan } from "./magic";
import type { ClassChoice, Item } from "./model";
import { checkAncestry } from "./references";
import { starterBuilds, type StarterBuild } from "./starterBuilds";
import { learnTraining, trainingPlan } from "./training";
import { learnUpgrade } from "./upgrades";

function startingEquipment(draft: HeroDraft, build: StarterBuild) {
  const carried = inventory(draft);
  const used = new Set<string>();
  function add(section: "weapons" | "armor" | "items", item: Item) {
    // A personal item kept across a class change can already fill this role.
    const existing = carried[section].find(
      (i) =>
        !used.has(i.id) &&
        !isRelic(i) &&
        i.contentId === item.contentId &&
        i.name === item.name &&
        i.weaponType === item.weaponType &&
        i.weaponGroup === item.weaponGroup &&
        !!i.implement === !!item.implement,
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
  previousClassId?: string,
) {
  const build = starterBuilds.find((b) => b.subclassId === subclassId);
  if (!build) throw new Error("Unknown starter build");
  const current = draft.classChoice;
  const eligible = previousClassId
    ? offerBuilds(draft, previousClassId)
    : canStartBuild(draft);
  if (!eligible || (current && current.id !== build.classId))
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
  // features and any talent funded by those features in the same edit.
  const ancestry = draft.ancestry
    ? (await checkAncestry(draft.ancestry)).details
    : undefined;
  const change = applyClass(
    equipped,
    choice,
    owner,
    ancestry,
    draft.level,
    current ? owner : undefined,
    build.talent,
    undefined,
    await activeRelics(inventory(draft)),
  );
  if (change.lost.length || change.affected.length || !change.updated.sheet)
    throw new Error("Starter build would replace existing selections");
  const experiences = [...change.updated.sheet.experiences];
  if (!experiences[0]?.trim() && !experiences.includes(build.experience))
    experiences[0] = build.experience;
  experiences[0] ??= "";
  experiences[1] ??= "";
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
  // Faith associations are supplied, but the player describes their Divine Origin.
  if (options.some((p) => p.feature.faithTraditions)) {
    keys.add("faith");
    const { faith, faithCount } = magicPlan(next, initial);
    if (faith.length !== faithCount || new Set(faith).size !== faithCount)
      throw new Error("Incomplete faith associations");
  }
  if (
    options.some((p) => p.status && !p.feature.faithTraditions) ||
    initial.performanceSlots.some((s) => !s.selected) ||
    Object.keys(choice.picks).some((key) => !keys.has(key))
  )
    throw new Error("Unavailable starter class choice");

  for (const id of build.upgrades ?? []) {
    const plan = details().upgrades;
    const upgrade = plan.catalog.find((u) => u.id === id);
    if (!upgrade) throw new Error("Unknown upgrade " + id);
    next = learnUpgrade(next, plan, upgrade);
  }

  if (build.training) {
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

  // Elemental Magic can already supply a listed spell. Its class slot
  // stays open in Review. Never spend an ancestry's own tradition benefit.
  for (const id of [...(build.traditions ?? []), ...(build.spells ?? [])]) {
    if (next.ancestry?.grantIds?.includes(id)) continue;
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
