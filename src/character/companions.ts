import { normalProgressionLevel } from "./progression";
import {
  beastSpeeds,
  beastTypes,
  companions,
  familiarWeakness,
  familiarResistances,
  familiarTypes,
} from "../content/companions";
import { strike } from "../content/combat/strike";
import type {
  ClassFeature,
  ClassTalent,
  SummonBenefit,
} from "../content/classes/types";
import type { classDetails } from "./classes";
import type { Active } from "./inventory";
import { shakenThreshold, gmTalent, type CharacterConfig } from "./model";

type Details = ReturnType<typeof classDetails>;
type Progression = CharacterConfig["progression"];
type Profile = keyof typeof companions;
type Grant = { feature: ClassFeature; abilityId: string };
type Talents = ReadonlyMap<string, ClassTalent>;
type Speeds = { land: number; fly?: number; swim?: number; climb?: number };

const minions = "class.summoner.conjure-minions";
const summons = "class.summoner.conjure-summons";
const enhancement = "class.summoner.summons-enhancement";
const beast = "subclass.ranger.beastheart.primal-beast";
const binder = "subclass.occultist.binder.binders-familiar";
const empower = "subclass.occultist.binder.empower-familiar";

function stats(key: Profile, grant: Grant, progression: Progression) {
  const { proficiencyBonus: pb, tier } = progression;
  const base = companions[key];
  const speeds: Speeds = { land: base.land };
  return {
    name: base.name,
    size: base.size,
    sourceId: grant.feature.id,
    abilityId: grant.abilityId,
    tier,
    proficiencyBonus: pb,
    maxHP: base.hp === "PB" ? pb : base.hp * tier,
    guard: base.guard + pb,
    spirit: base.spirit + pb,
    speeds,
    nightVision: false,
    resistances: [] as string[],
    weaknesses: [] as string[],
    pending: [] as string[],
  };
}

function melee(key: Profile, { proficiencyBonus, tier }: Progression) {
  const { amount, type } = companions[key].melee;
  const damageType: string = type;
  return {
    attackBonus: proficiencyBonus,
    defense: strike.card.defense,
    damage: amount === "PB" ? proficiencyBonus : amount * tier,
    damageType,
  };
}

function selection<T extends string>(
  values: readonly string[] | undefined,
  allowed: readonly T[],
) {
  if (values?.length === 1) return allowed.find((v) => v === values[0]);
}

function primalBeast(hero: CharacterConfig, grant: Grant, talents: Talents) {
  const { progression } = hero;
  const base = stats("beast", grant, progression);
  const type = selection(hero.classChoice?.picks[beast], beastTypes);
  if (!type) base.pending.push(beast);
  if (type === "air" || type === "water")
    Object.assign(base.speeds, beastSpeeds[type]);
  const dual = talents.has("class.ranger.dual-predators");
  return {
    ...base,
    creatureType: companions.beast.type,
    type,
    traits: grant.feature.companionTraits?.filter((t) => t.only === type),
    underwaterOnly: type === "water",
    shaken: shakenThreshold(base.maxHP),
    melee: {
      ...melee("beast", progression),
      pounceOnSuccess: type === "land",
      againstPrey: dual ? { extraDamage: progression.tier } : undefined,
    },
    commandWithMarkPrey: dual,
    doublePrey: talents.has("class.ranger.double-prey"),
    undyingCompanion: talents.has("class.ranger.undying-companion"),
  };
}

function empoweredFamiliar(
  hero: CharacterConfig,
  grant: Grant,
  talents: Talents,
) {
  const { progression } = hero;
  const base = stats("empowered", grant, progression);
  const type = selection(hero.classChoice?.picks[binder], familiarTypes);
  if (!type) base.pending.push(binder);
  else {
    base.resistances.push(familiarResistances[type]);
    if (familiarWeakness.types.some((t) => t === type))
      base.weaknesses.push(familiarWeakness.damageType);
  }
  const greater = talents.get(
    "class.occultist.greater-familiar",
  )?.greaterFamiliar;
  if (greater && type === "fiend") base.speeds.fly = greater.fiend.fly;
  return {
    ...base,
    creatureType: type,
    traits: grant.feature.companionTraits,
    manaCost: progression.tier,
    shaken: shakenThreshold(base.maxHP),
    melee: {
      ...melee("empowered", progression),
      againstHex:
        greater && type === "fiend"
          ? { extraDamage: progression.tier }
          : greater && type === "aberration"
            ? { onSuccess: greater.aberration.condition }
            : undefined,
    },
    hexChallenger: true,
    twinHex: talents.has("class.occultist.twin-hex"),
    defensiveSacrifice: talents.has("class.occultist.defensive-sacrifice"),
    undeadOvercome: greater && type === "undead" ? greater.undead : undefined,
  };
}

// Resolve shared choices once for both profiles. Inherited picks belong
// to the archetype even when the primary class also grants a companion.
function summonInputs(
  hero: CharacterConfig,
  details: Details,
  grants: Map<string, Grant>,
  talents: Talents,
  path: Details["active"][number] | undefined,
  active: readonly Active[],
) {
  const pending: string[] = [];
  const sub = path ? path.subclass : details.sub;
  const alignment = sub?.alignment;
  const origin = sub?.features.find((f) => f.level === 1);
  const picked = origin?.elementChoice
    ? path
      ? path.picks[origin.id + ":0"]
      : selection(
          hero.classChoice?.picks[origin.id],
          alignment?.traditions ?? [],
        )
    : undefined;
  const element = alignment?.traditions.find((t) => t === picked);
  const aligned =
    origin && grants.has(origin.id)
      ? element
        ? alignment?.elements?.[element]
        : alignment?.summons
      : undefined;
  if (!aligned) pending.push(origin?.id ?? "subclass.summoner");

  const benefits: SummonBenefit[] = aligned ? [aligned] : [];
  const owned = path ? [] : details.acquired;
  let aura: Details["summonChoices"][number] | undefined;
  for (const { talent, entry } of owned) {
    if (!talents.has(talent.id)) continue;
    if (talent.summonBenefit && !benefits.includes(talent.summonBenefit))
      benefits.push(talent.summonBenefit);
    if (!talent.adaptations && !talent.chooseAuraDamageType) continue;
    const pick = details.summonChoices.find((p) => p.id === entry.id);
    if (talent.chooseAuraDamageType) aura = pick;
    else if (talent.adaptations && pick?.value)
      benefits.push(talent.adaptations[pick.value]);
    else pending.push("talent:" + entry.id);
  }
  const upgrade = sub?.features.find((f) => f.grantedBy === enhancement);
  const sacrifice = talents.get("class.summoner.explosive-sacrifice");
  return {
    progression: hero.progression,
    inherited: !!path,
    grants,
    sub,
    origin,
    element,
    aligned,
    benefits,
    pending,
    aura,
    action:
      upgrade && grants.has(enhancement) ? grants.get(upgrade.id) : undefined,
    has: (slug: string) => !path && talents.has("class.summoner." + slug),
    sacrifice: sacrifice && "card" in sacrifice ? sacrifice : undefined,
    staff: active.some(
      (a) => a.relic.id === "item.relicimplements.staff-of-summoning",
    ),
  };
}

function summonProfile(
  key: "minor" | "major",
  grant: Grant,
  inputs: ReturnType<typeof summonInputs>,
) {
  const {
    progression,
    grants,
    sub,
    origin,
    element,
    aligned,
    benefits,
    pending,
    aura,
    has,
    staff,
    sacrifice,
  } = inputs;
  const major = key === "major";
  const { tier, proficiencyBonus: pb, level } = progression;
  const base = stats(key, grant, progression);
  base.pending.push(...pending);
  const pendingAura = major && aura && !aura.value;
  if (pendingAura) base.pending.push(aura.key);
  const auraType = major ? aura?.value?.toLowerCase() : undefined;

  const attack = melee(key, progression);
  for (const b of benefits) {
    base.guard += (b.guard ?? 0) + (b.guardAndSpirit ?? 0);
    base.spirit += b.guardAndSpirit ?? 0;
    if (major) {
      base.maxHP += (b.majorHpPerPB ?? 0) * pb;
      if (b.majorDamagePerTier) attack.damage = b.majorDamagePerTier * tier;
    }
    if (b.strike) attack.damageType = b.strike;
    if (b.resistance) base.resistances.push(b.resistance);
    if (b.weakness) base.weaknesses.push(b.weakness);
    if (b.nightVision) base.nightVision = true;
    if (b.land) base.speeds.land = b.land;
    if (b.swim) base.speeds.swim = b.swim;
    if (b.climb) base.speeds.climb = b.climb;
    if (typeof b.fly === "number") base.speeds.fly = b.fly;
  }
  if (benefits.some((b) => b.fly === "land"))
    base.speeds.fly = base.speeds.land;

  // Missing alignment can change both damage and type. Keep known base
  // statistics available for review without publishing a guessed strike.
  const critical = major && aligned?.critical;
  const resolvedMelee = aligned
    ? {
        ...attack,
        groupAttack: !major,
        onCritical: critical
          ? {
              effect: critical,
              ongoingDamage: critical === "ongoing" ? tier : undefined,
            }
          : undefined,
      }
    : undefined;
  const range = benefits.find((b) => b.farStrikeRange)?.farStrikeRange;
  const explosion = sacrifice?.summonBenefit?.explosion;
  const growth = major ? benefits.find((b) => b.hugeAtLevel) : undefined;
  const action = major ? inputs.action : undefined;
  const elementalDamage =
    element && aligned
      ? (aligned.strike ?? companions.minor.melee.type)
      : undefined;
  const enhancedAttack =
    action && resolvedMelee && "card" in action.feature
      ? {
          abilityId: action.abilityId,
          sourceId: action.feature.id,
          onSuccess: action.feature.temporaryHPOnStrike
            ? {
                temporaryHP: tier,
                recipient: action.feature.temporaryHPOnStrike,
              }
            : aligned?.enhancementCondition
              ? { condition: aligned.enhancementCondition }
              : undefined,
          ...(action.feature.attackRoll
            ? resolvedMelee
            : {
                attackBonus: pb,
                defense: action.feature.card.defense,
                damage: tier,
                damageType: elementalDamage,
              }),
        }
      : undefined;
  const shaken = shakenThreshold(base.maxHP);
  return {
    ...base,
    inherited: inputs.inherited,
    subclassId: sub?.id,
    alignmentId: origin?.id,
    element,
    creatureType: aligned && (aligned.type ?? "elemental"),
    underwaterBreathing: benefits.some((b) => b.underwaterBreathing),
    melee: resolvedMelee,
    farStrike: resolvedMelee && range ? { ...resolvedMelee, range } : undefined,
    enhancementAbilityId: action?.abilityId,
    enhancement: enhancedAttack,
    doubleConjuring: major && has("double-conjuring"),
    shaken: major ? shaken : undefined,
    group: !major
      ? {
          perUse: pb,
          cap: grant.feature.minionCaps?.[tier - 1],
          masterConjurer: grants.has("class.summoner.master-conjurer"),
          endlessArmy: has("endless-army"),
        }
      : undefined,
    explosiveSacrifice:
      explosion && sacrifice
        ? {
            damage:
              explosion.perTier *
              tier *
              (major ? explosion.majorMultiplier : 1),
            damageType: explosion.damageType,
            attackBonus: pb,
            defense: sacrifice.card.defense,
            sourceId: sacrifice.id,
          }
        : undefined,
    // Reminders and optional effects do not modify permanent statistics.
    conditional: {
      allyOvercomeFortune:
        major && aligned?.allyOvercomeFortune
          ? Number(aligned.allyOvercomeFortune)
          : undefined,
      coverMisfortune: aligned?.coverMisfortune
        ? Number(aligned.coverMisfortune)
        : undefined,
      growth: growth?.hugeAtLevel
        ? {
            largeMisfortune: Number(growth.largeMisfortune),
            huge: normalProgressionLevel(level) >= growth.hugeAtLevel,
          }
        : undefined,
      destructiveAuraPending: !!pendingAura,
      destructiveAura: auraType
        ? { damage: tier, damageType: auraType }
        : undefined,
      elementalThroes:
        has("elemental-throes") && elementalDamage
          ? { damage: major ? pb : tier, damageType: elementalDamage }
          : undefined,
      absorbLife: major && has("absorb-life") ? { heal: tier } : undefined,
      rapidReconstruction:
        major && has("rapid-reconstruction")
          ? { manaCost: tier, heal: shaken }
          : undefined,
      damningSummons:
        major && has("damning-summons") ? { targets: pb } : undefined,
      invigoratingSummons:
        major && has("invigorating-summons") ? { temporaryHP: pb } : undefined,
      sentinelsSacrifice: major && has("sentinels-sacrifice"),
      umbralEntrance: major && has("umbral-entrance"),
      loyalDefender: has("loyal-defender"),
      coordinatedMovement: has("coordinated-movement"),
      spellConduit: has("spell-conduit"),
      staffOfSummoning: staff ? { single: pb, multiple: tier } : undefined,
    },
  };
}

export type CompanionProfiles = {
  minor?: ReturnType<typeof summonProfile>;
  major?: ReturnType<typeof summonProfile>;
  beast?: ReturnType<typeof primalBeast>;
  empowered?: ReturnType<typeof empoweredFamiliar>;
};

// Intersect live feature grants with owned abilities. Stale picks, spell
// summons and standalone theme talents never create a companion.
export function resolveCompanions(
  hero: CharacterConfig | undefined,
  details: Details | undefined,
  active: readonly Active[],
): CompanionProfiles {
  const result: CompanionProfiles = {};
  if (!hero || !details) return result;
  const conjuration = (f: ClassFeature) => f.id === minions || f.id === summons;
  const primary = details.features.some(conjuration);
  const inherited = primary
    ? undefined
    : details.active.find((p) => p.inherited.some(conjuration));
  if (
    !primary &&
    !inherited &&
    !details.features.some((f) => f.id === beast || f.id === binder)
  )
    return result;

  const grants = new Map<string, Grant>();
  const sources = new Set(
    hero.sources
      .filter((s) => s.kind === "Class" || s.kind === "Subclass")
      .map((s) => s.id),
  );
  for (const entry of hero.abilities) {
    if (!("contentId" in entry)) continue;
    const features =
      inherited && entry.sourceId === inherited.source.id
        ? inherited.inherited
        : sources.has(entry.sourceId)
          ? details.features
          : details.independent;
    const feature = features?.find((f) => f.id === entry.contentId);
    if (feature) grants.set(feature.id, { feature, abilityId: entry.id });
  }
  const talents = new Map<string, ClassTalent>();
  for (const { talent, entry } of details.acquired) {
    if (
      entry.talentSlot !== gmTalent &&
      (talent.tier > hero.progression.tier ||
        (talent.requiresSubclass &&
          talent.requiresSubclass !== details.sub?.id))
    )
      continue;
    talents.set(talent.id, talent);
  }
  const primal = grants.get(beast);
  if (primal) result.beast = primalBeast(hero, primal, talents);
  const familiar = grants.get(empower);
  if (familiar && grants.has(binder))
    result.empowered = empoweredFamiliar(hero, familiar, talents);
  const minor = grants.get(minions);
  const major = grants.get(summons);
  if (minor || major) {
    const inputs = summonInputs(
      hero,
      details,
      grants,
      talents,
      inherited,
      active,
    );
    if (minor) result.minor = summonProfile("minor", minor, inputs);
    if (major) result.major = summonProfile("major", major, inputs);
  }
  return result;
}
