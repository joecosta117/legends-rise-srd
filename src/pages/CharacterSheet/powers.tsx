import type { HeroDraft } from "../../character/drafts";
import type { CompanionProfiles } from "../../character/companions";
import tiers from "virtual:spell-tiers";
import { magicPlan } from "../../character/magic";
import { trainingPlan } from "../../character/training";
import { SummonElement } from "../../components/ClassHeader/grantContext";
import { alignedCustomRelics, activeRelics } from "../../character/inventory";
import {
  loadAttacks,
  type StrikeConfig,
  type ConfiguredAttack,
} from "../../character/equipment";
import { strike } from "../../content/combat/strike";
import type { AbilityContent } from "../../content/abilities";
import { displayName } from "../../content/classStats";
import { companionAction } from "./companionAttacks";
import { isValidElement, use, type ReactNode } from "react";
import AbilityCard from "../../components/AbilityCard";
import CopyAbility from "../../components/AbilityCard/CopyAbility";
import { powerLimit } from "../../character/model";
import type { CustomFeature, CharacterConfig } from "../../character/model";
import {
  type classDetails,
  classPicks,
  featureName,
} from "../../character/classes";
import {
  requiresAttack,
  loadAbilities,
  type SheetAbility,
} from "../../character/abilities";
function strikeContent(
  attack: ConfiguredAttack,
  weapon?: string,
): AbilityContent {
  const requirement = [
    weapon,
    attack.properties,
    attack.training,
    attack.card.requirement,
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    descriptor: strike.card.descriptor,
    frequency: strike.card.frequency,
    defense: strike.card.defense,
    ...attack.card,
    critical: attack.criticalEffect ? (
      <span>
        {attack.card.critical} · {attack.criticalEffect}
      </span>
    ) : (
      attack.card.critical
    ),
    requirement,
  };
}

type CastingGrant = {
  id: string;
  name: string;
  frequency?: SheetAbility["frequency"];
};
export type Power = SheetAbility & {
  attackBonus?: number;
  attacker?: string;
  meleeOption?: string;
  element?: string;
  limit?: ReturnType<typeof powerLimit>;
  rollable?: boolean;
  id: string;
  source: string;
  sharedSource?: string;
  customText?: boolean;
  provenance?: string;
  spell?: {
    tradition: string;
    tier: number;
    relic: boolean;
    grants?: CastingGrant[];
    freeOnly?: boolean;
  };
  sourceId?: string;
  selection?: string;
  choiceStatus?: string;
  content: ReactNode;
};
const groups = [
  { heading: "Actions", type: "Action" },
  { heading: "Maneuvers", type: "Maneuver" },
  { heading: "Reactions", type: "Reaction" },
  { heading: "Free Actions", type: "Free Action" },
  { heading: "Traits & Passives", type: undefined },
  { heading: "Rituals", type: "Ritual" },
] as const;
export type SheetDetails = ReturnType<typeof classDetails> | undefined;
export type PowerConfig = Pick<CharacterConfig, "abilities" | "sources"> &
  StrikeConfig;
export function usePowers(
  hero: CharacterConfig | PowerConfig,
  profiles: CompanionProfiles,
  details: SheetDetails,
  combat = false,
) {
  const customs = alignedCustomRelics(hero.equipment);
  const configured = loadAttacks(hero);
  const active = use(activeRelics(hero.equipment));

  const mythicalTalents =
    "mythicalTalents" in hero ? hero.mythicalTalents : undefined;
  const choice = "classChoice" in hero ? hero.classChoice : undefined;

  const definitions = use(
    loadAbilities(hero.abilities, choice?.dual ? details?.features : undefined),
  );
  const picks =
    details && choice
      ? classPicks(
          details,
          choice,
          hero.progression.level,
          hero.equipment.weapons,
        )
      : [];
  const enhancements =
    details?.subclassGrants.filter((f) =>
      hero.abilities.some((a) => a.id === "grant:" + f.id),
    ) ?? [];
  const attacks = use(configured).map(
    (
      attack,
    ): Power & { configured: ConfiguredAttack; body: AbilityContent } => {
      const weapon =
        hero.equipment.weapons.find((item) => item.id === attack.weaponId)
          ?.name ??
        (attack.weaponId
          ? (hero.equipment.armor.find((item) => item.id === attack.weaponId)
              ?.name ?? "Shield")
          : undefined);
      const body = strikeContent(attack, weapon);
      return {
        id: attack.id,
        configured: attack,
        attackBonus: attack.attackBonus,
        rollable: requiresAttack({ name: strike.card.name, body: strike.card }),
        name: weapon || strike.card.name,
        type: strike.card.actType,
        source: weapon ? strike.card.name : "",
        body,
        content: <AbilityCard accordion {...body} />,
      };
    },
  );
  const training = trainingPlan(
    {
      sources: hero.sources,
      sheet: hero,
      level: hero.progression.level,
      mythicalTalents,
    },
    details,
  );
  // Earlier drafts already recorded the element, before it also granted a tradition.
  const tradition = details?.elementSource;
  const groups =
    tradition && !hero.sources.some((s) => s.id === tradition.id)
      ? [...hero.sources, tradition]
      : hero.sources;
  const sources = choice?.dual
    ? groups.map((group) => {
        if (group.kind !== "Class Talents") return group;
        const owner = groups.find(
          (s) => s.id === group.sourceId && s.kind === "Class",
        );
        return owner
          ? {
              ...group,
              name: [owner.name, group.name].filter(Boolean).join(" · "),
            }
          : group;
      })
    : groups;
  const magic = magicPlan(
    {
      level: hero.progression.level,
      mythicalTalents,
      sources,
      sheet: hero,
      classChoice: choice,
    },
    details,
  );
  // A new fixed grant can overlap an earlier learned spell. Retain both
  // records for future edits, but show one card with both granting sources.
  const permissions = new Map<string, CastingGrant>();
  definitions.forEach(({ freeSpellId, name, frequency }, i) => {
    if (freeSpellId)
      permissions.set(freeSpellId, {
        id: hero.abilities[i].id,
        name,
        frequency,
      });
  });
  const grants = new Map<string, CastingGrant[]>();
  const ordinary = new Set<string>();
  const spellSources = new Map<string, string[]>();
  const duplicate = new Set<string>();
  for (const a of magic.spells) {
    if (active.some(({ item }) => item.id === a.sourceId)) continue;
    const permission = permissions.get(a.id);
    if (permission) {
      const list = grants.get(a.contentId) ?? [];
      list.push(permission);
      grants.set(a.contentId, list);
    } else ordinary.add(a.contentId);
    const labels = spellSources.get(a.contentId);
    if (labels) {
      duplicate.add(a.id);
      labels.push(magic.labelFor(a));
    } else spellSources.set(a.contentId, [magic.labelFor(a)]);
  }
  const element =
    details?.element ?? profiles.major?.element ?? profiles.minor?.element;
  const learned = hero.abilities.map(({ id, sourceId }, index): Power => {
    const original = definitions[index];
    const conditional = combat ? original.wielder : undefined;
    const upgrade = details?.upgrades.acquired.find((a) => a.entry.id === id);
    const entry = hero.abilities[index];
    const summonChoice = details?.summonChoices.find((p) => p.id === id);
    const definition = companionAction(
      conditional ?? original,
      id,
      "contentId" in entry ? entry.contentId : undefined,
      profiles,
      undefined,
      summonChoice?.value,
    );
    const damage = details?.damageChoices.find((p) => p.id === id);
    const pick = picks.find((p) => id === "grant:" + p.feature.id);
    const enhancement = enhancements.find((f) => id === "grant:" + f.id);
    const parent =
      enhancement &&
      details?.features.find((f) => f.id === enhancement.grantedBy);
    const source = sources.find((group) => group.id === sourceId);
    const relic = active.find((a) => a.item.id === sourceId)?.relic;
    const spellLabels =
      "contentId" in entry && !relic
        ? spellSources.get(entry.contentId)
        : undefined;
    const mythicSpell =
      original.freeSpellId &&
      "contentId" in entry &&
      entry.contentId === "mythical.magic"
        ? definitions[
            hero.abilities.findIndex((a) => a.id === original.freeSpellId)
          ]
        : undefined;
    const freeSpell =
      "contentId" in entry &&
      relic?.grants?.some((grant) => grant === entry.contentId);
    const casts =
      "contentId" in entry && !relic ? grants.get(entry.contentId) : undefined;
    const sourceLabel = conditional
      ? original.name + " · While equipped"
      : (spellLabels?.join(" · ") ??
        source?.name ??
        customs.find((c) => c.item.id === sourceId)?.item.name ??
        relic?.name ??
        source?.kind ??
        "");
    const { body, supplement, ...info } = definition;
    return {
      ...info,
      // Ignore extra keys on imported custom records. Only official entries
      // can receive upgrades from the cached loader.
      upgrades: "custom" in entry ? undefined : info.upgrades,
      element,
      limit: (freeSpell && relic?.freeCastAtHeroTier) || powerLimit(definition),
      rollable: requiresAttack(definition),
      customText: "custom" in entry,
      spell:
        "contentId" in entry && entry.contentId.startsWith("spell.")
          ? {
              tradition: entry.contentId.split(".")[1],
              tier: tiers[entry.contentId],
              relic: !!relic,
              grants: casts,
              // Fixed spells are learned. A caster can pay their base cost
              // even without a second purchase or the spell's tradition.
              freeOnly:
                !!casts &&
                !ordinary.has(entry.contentId) &&
                tiers[entry.contentId] >
                  (("resources" in hero && hero.resources.mana) || 0),
            }
          : undefined,
      detail: mythicSpell
        ? mythicSpell.name + " · Tier " + hero.progression.tier + " · No mana"
        : parent
          ? featureName(parent)
          : freeSpell && relic?.freeCastAtHeroTier
            ? relic.freeCastAtHeroTier +
              " · Tier " +
              hero.progression.tier +
              " · No mana"
            : (info.detail ?? (conditional ? undefined : upgrade?.slot?.label)),
      provenance:
        entry.trainingSlot &&
        !entry.trainingSlot.startsWith("style:") &&
        entry.trainingSlot !== "gm"
          ? training.labelFor(entry)
          : undefined,
      id,
      sourceId,
      selection:
        damage?.value ??
        (summonChoice?.value
          ? displayName(summonChoice.value)
          : pick?.selected),
      choiceStatus: damage && !damage.value ? "Choice needed" : pick?.status,
      source: sourceLabel,
      sharedSource: choice?.dual ? sourceLabel : undefined,
      body,
      supplement,
      content:
        typeof body === "string" ? (
          <div className="sheet-rules">
            <p>{body}</p>
            <CopyAbility accordion card={{ descriptor: "", effect: body }} />
          </div>
        ) : isValidElement(body) ? (
          <div className="sheet-rules">
            {element ? (
              <SummonElement.Provider value={element}>
                {body}
              </SummonElement.Provider>
            ) : (
              body
            )}
            {"contentId" in entry && entry.contentId.startsWith("theme.") && (
              <CopyAbility accordion card={{ descriptor: "", effect: body }} />
            )}
          </div>
        ) : (
          <AbilityCard
            accordion
            {...body}
            custom={"custom" in entry}
            supplement={supplement}
          />
        ),
    };
  });
  return {
    attacks,
    training,
    magic,
    sources: [
      ...sources,
      ...customs.map(({ item }) => ({
        id: item.id,
        kind: "Equipment" as const,
        name: item.name,
        features: [],
      })),
      ...active
        .filter(({ item }) => !sources.some((s) => s.id === item.id))
        .map(({ item, relic }) => ({
          id: item.id,
          kind: "Equipment" as const,
          name: item.name ?? relic.name,
          features: [],
        })),
    ],
    powers: [
      ...customs.flatMap(({ item, relic }): Power[] =>
        relic.properties
          ? [
              {
                id: "passive:" + item.id,
                name: item.name ?? "Properties",
                sourceId: item.id,
                source: "Relic",
                body: relic.properties,
                content: <div className="custom-text">{relic.properties}</div>,
              },
            ]
          : [],
      ),
      ...active.flatMap(({ item, relic }): Power[] =>
        relic.body
          ? [
              {
                id: "passive:" + item.id,
                name: relic.name,
                limit: relic.frequency,
                rollable: relic.attackRoll,
                sourceId: item.id,
                source: "Relic",
                body: relic.body,
                content: <div className="sheet-rules">{relic.body}</div>,
              },
            ]
          : [],
      ),
      ...attacks,
      ...learned.filter(
        (power) =>
          !duplicate.has(power.id) &&
          !enhancements.some((f) => power.id === "grant:" + f.grantedBy),
      ),
    ],
  };
}
export function independent({ id, custom }: CustomFeature): Power {
  return {
    ...custom,
    upgrades: undefined,
    limit: powerLimit(custom),
    rollable: requiresAttack(custom),
    id,
    source: "Custom Feature",
    customText: true,
    content:
      typeof custom.body === "string" ? (
        <div className="custom-text">
          {custom.body}
          <CopyAbility
            accordion
            card={{ descriptor: "", effect: custom.body }}
          />
        </div>
      ) : (
        <AbilityCard accordion {...custom.body} custom />
      ),
  };
}

export function useCombatSections(
  hero: PowerConfig,
  profiles: CompanionProfiles,
  {
    customFeatures = [],
    abilityOrder,
  }: Pick<HeroDraft, "customFeatures" | "abilityOrder">,
  details: SheetDetails,
) {
  const {
    attacks,
    powers: resolved,
    sources,
    magic,
    training,
  } = usePowers(hero, profiles, details, true);
  const powers = [...resolved, ...customFeatures.map(independent)];
  const sections = groups
    .map((group) => {
      const category = group.type ?? "Passive";
      const rows = powers.filter((power) => power.type === group.type);
      const order = abilityOrder?.[category];
      if (order) {
        // Stable sort leaves unranked additions in their usual order at the end.
        const rank = new Map(order.map((id, index) => [id, index]));
        rows.sort(
          (a, b) =>
            (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length),
        );
      }
      return { ...group, category, powers: rows } as const;
    })
    .filter((group) => group.powers.length);
  return { sections, powers, attacks, sources, magic, training };
}
