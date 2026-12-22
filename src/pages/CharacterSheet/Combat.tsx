import descriptions from "virtual:tradition-descriptions";
import tiers from "virtual:spell-tiers";
import { displayName } from "../../content/classStats";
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
import { breakdown } from "./dice";
import { Die } from "./Dashboard";
import { useRoller, rollSource } from "./roller";
import { abilityTitle, type SharedAbility } from "./abilityMessage";
import { companionAction } from "./companionAttacks";
import { Send } from "lucide-react";
import { isValidElement, use, type ReactNode } from "react";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import { powerLimit } from "../../character/model";
import type {
  CustomFeature,
  CharacterConfig,
  GameplayState,
} from "../../character/model";
import { classDetails, classPicks, featureName } from "../../character/classes";
import {
  requiresAttack,
  classIds,
  loadClass,
  loadAbilities,
  loadStyle,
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

export function ShareAbility({
  power,
  compact,
}: {
  power: SharedAbility;
  compact?: boolean;
}) {
  const { sharing } = useRoller();
  if (!sharing.enabled) return null;
  const label = "Share Ability for " + abilityTitle(power);
  return (
    <button
      type="button"
      className={
        compact
          ? "button button--tertiary shareAbility"
          : "button button--secondary shareAbility"
      }
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      onClick={() => sharing.shareAbility(power)}
    >
      {compact ? <Send size={17} aria-hidden /> : "Share Ability"}
    </button>
  );
}

export function AttackControls({
  power,
  quick,
}: {
  power: SharedAbility & { id: string };
  quick?: boolean;
}) {
  const { latest, roll, keepHigher } = useRoller();
  const result =
    latest?.source === rollSource(power) ? latest.result : undefined;
  const attack = () => roll(power);
  if (quick)
    return (
      <button
        type="button"
        className="button die quickRoll"
        aria-label={"Roll attack for " + abilityTitle(power)}
        onClick={attack}
      >
        <Die />
      </button>
    );
  return (
    <div className="rollLine">
      <button type="button" className="button button--primary" onClick={attack}>
        Roll d20
      </button>
      {result && (
        <>
          <output>
            {result.total}
            <small>{breakdown(result)}</small>
          </output>
          <button
            type="button"
            className="button button--secondary"
            onClick={keepHigher}
          >
            Reroll d20
          </button>
        </>
      )}
    </div>
  );
}

type Power = SheetAbility & {
  attacker?: string;
  element?: string;
  limit?: ReturnType<typeof powerLimit>;
  rollable?: boolean;
  id: string;
  source: string;
  customText?: boolean;
  provenance?: string;
  spell?: { tradition: string; tier: number; relic: boolean };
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
];
export type PowerConfig = Pick<CharacterConfig, "abilities" | "sources"> &
  StrikeConfig;
function usePowers(hero: CharacterConfig | PowerConfig, combat = false) {
  const { profiles } = useRoller();
  const customs = alignedCustomRelics(hero.equipment);
  const configured = loadAttacks(hero);
  const active = use(activeRelics(hero.equipment));
  const definitions = use(loadAbilities(hero.abilities));
  const choice = "classChoice" in hero ? hero.classChoice : undefined;
  const details =
    choice && classIds().includes(choice.id)
      ? classDetails(
          use(loadClass(choice.id)),
          choice,
          hero.progression.level,
          hero.abilities,
          hero.sources,
        )
      : undefined;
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
  const attacks = use(configured).map((attack): Power => {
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
      rollable: requiresAttack({ name: strike.card.name, body: strike.card }),
      name: weapon || strike.card.name,
      type: strike.card.actType,
      source: weapon ? strike.card.name : "",
      body,
      content: <AbilityCard accordion {...body} />,
    };
  });
  const training = trainingPlan(
    { sources: hero.sources, sheet: hero, level: hero.progression.level },
    details,
  );
  // Earlier drafts already recorded the element, before it also granted a tradition.
  const tradition = details?.elementSource;
  const sources =
    tradition && !hero.sources.some((s) => s.id === tradition.id)
      ? [...hero.sources, tradition]
      : hero.sources;
  const magic = magicPlan(
    {
      level: hero.progression.level,
      sources,
      sheet: hero,
      classChoice: choice,
    },
    details,
  );
  // A new fixed grant can overlap an earlier learned spell. Retain both
  // records for future edits, but show one card with both granting sources.
  const spellSources = new Map<string, string[]>();
  const duplicate = new Set<string>();
  for (const a of magic.spells) {
    if (active.some(({ item }) => item.id === a.sourceId)) continue;
    const labels = spellSources.get(a.contentId);
    if (labels) {
      duplicate.add(a.id);
      labels.push(magic.labelFor(a));
    } else spellSources.set(a.contentId, [magic.labelFor(a)]);
  }
  const learned = hero.abilities.map(({ id, sourceId }, index): Power => {
    const original = definitions[index];
    const conditional = combat ? original.wielder : undefined;
    const upgrade = details?.upgrades.acquired.find((a) => a.entry.id === id);
    const entry = hero.abilities[index];
    const definition = companionAction(
      conditional ?? original,
      id,
      "contentId" in entry ? entry.contentId : undefined,
      profiles,
    );
    const damage = details?.damageChoices.find((p) => p.id === id);
    const pick = picks.find((p) => id === "grant:" + p.feature.id);
    const enhancement = enhancements.find((f) => id === "grant:" + f.id);
    const parent =
      enhancement &&
      details?.features.find((f) => f.id === enhancement.grantedBy);
    const source = hero.sources.find((group) => group.id === sourceId);
    const relic = active.find((a) => a.item.id === sourceId)?.relic;
    const spellLabels =
      "contentId" in entry && !relic
        ? spellSources.get(entry.contentId)
        : undefined;
    const freeSpell =
      "contentId" in entry &&
      relic?.grants?.some((grant) => grant === entry.contentId);
    const { body, supplement, ...info } = definition;
    return {
      ...info,
      element: details?.element,
      limit: (freeSpell && relic?.freeCastAtHeroTier) || powerLimit(definition),
      rollable: requiresAttack(definition),
      customText: "custom" in entry,
      spell:
        "contentId" in entry && entry.contentId.startsWith("spell.")
          ? {
              tradition: entry.contentId.split(".")[1],
              tier: tiers[entry.contentId],
              relic: !!relic,
            }
          : undefined,
      detail: parent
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
      selection: damage?.value ?? pick?.selected,
      choiceStatus: damage && !damage.value ? "Choice needed" : pick?.status,
      source: conditional
        ? original.name + " · While equipped"
        : (spellLabels?.join(" · ") ??
          source?.name ??
          customs.find((c) => c.item.id === sourceId)?.item.name ??
          relic?.name ??
          source?.kind ??
          ""),
      body,
      supplement,
      content:
        typeof body === "string" ? (
          <div className="sheet-rules">
            <p>{body}</p>
          </div>
        ) : isValidElement(body) ? (
          <div className="sheet-rules">
            {details?.element ? (
              <SummonElement.Provider value={details.element}>
                {body}
              </SummonElement.Provider>
            ) : (
              body
            )}
          </div>
        ) : (
          <>
            <AbilityCard accordion {...body} custom={"custom" in entry} />
            {supplement}
          </>
        ),
    };
  });
  return {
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
export type EncounterState = {
  expended: GameplayState["expended"];
  toggle: (id: string) => void;
  reset: () => void;
};
function independent({ id, custom }: CustomFeature): Power {
  return {
    ...custom,
    limit: powerLimit(custom),
    rollable: requiresAttack(custom),
    id,
    source: "Custom Feature",
    customText: true,
    content:
      typeof custom.body === "string" ? (
        <div className="custom-text">{custom.body}</div>
      ) : (
        <AbilityCard accordion {...custom.body} custom />
      ),
  };
}
export function FeaturePower({
  feature,
  encounter,
}: {
  feature: CustomFeature;
  encounter: EncounterState;
}) {
  return (
    <ExpandablePower
      power={independent(feature)}
      encounter={encounter}
      bySource
    />
  );
}
export function ExpandablePower({
  power,
  encounter,
  bySource = false,
}: {
  power: Power;
  encounter: EncounterState;
  bySource?: boolean;
}) {
  const used = encounter.expended.includes(power.id);
  const spellSource =
    power.spell && (bySource || power.spell.relic) ? power.source : undefined;
  const detailedSpellSource = spellSource?.includes(" · ")
    ? spellSource
    : undefined;
  const provenance = power.provenance ?? detailedSpellSource;
  const subtitle = [
    power.spell
      ? bySource
        ? "Tier " + power.spell.tier
        : displayName(power.spell.tradition)
      : bySource
        ? power.type
        : power.source,
    power.detail,
    power.spell && bySource ? power.type : undefined,
    !detailedSpellSource && spellSource,
    power.selection && "Selected · " + power.selection,
    power.choiceStatus,
    power.limit && !power.detail?.startsWith(power.limit)
      ? power.limit
      : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className="sheetPower"
      data-custom={power.customText}
      data-used={used}
      data-choice={power.selection || power.choiceStatus ? true : undefined}
    >
      <PowerAccordion
        variant="info"
        headerAction={power.rollable && <AttackControls power={power} quick />}
        title={power.name}
        subtitle={subtitle}
        actType={power.type}
        content={
          <>
            {power.content}
            {power.rollable && <AttackControls power={power} />}
            <ShareAbility power={power} />
            {provenance && (
              <div className="power-source">Source · {provenance}</div>
            )}
          </>
        }
      />
      {power.limit && (
        <button
          className="button usage"
          aria-label={power.name + " · " + (used ? "Expended" : "Ready")}
          aria-pressed={used}
          onClick={() => encounter.toggle(power.id)}
        >
          <span>{used ? "Expended" : "Ready"}</span>
        </button>
      )}
    </div>
  );
}
type Props = { hero: CharacterConfig | PowerConfig; encounter: EncounterState };
export function HeroFeatures({ hero, encounter }: Props) {
  const { powers, sources, training, magic } = usePowers(hero);
  const themes = hero.sources.filter(
    (s, i, all) =>
      s.kind === "Theme" &&
      s.name &&
      all.findIndex(
        (t) =>
          t.kind === "Theme" &&
          (t.contentId ?? t.name) === (s.contentId ?? s.name),
      ) === i,
  );
  // Only learned spells move to the tradition list. Item casting permissions
  // belong to the item, and knowing one spell doesn't confer a tradition.
  const spellGroups = new Map<string, Power[]>();
  for (const id of magic.groups.keys()) spellGroups.set(id, []);
  const otherPowers = powers.filter((power) => {
    if (!power.spell || power.spell.relic) return true;
    const id = power.spell.tradition;
    const rows = spellGroups.get(id) ?? [];
    rows.push(power);
    spellGroups.set(id, rows);
    return false;
  });
  return (
    <>
      {sources.map(({ id, kind, name, features = [] }) => {
        const source = training.styles.find((s) => s.id === id);
        const style = source && loadStyle(source.contentId);
        const rows = otherPowers.filter((power) => power.sourceId === id);
        const theme = kind === "Theme" && name;
        const labels = features.filter(
          (label) =>
            !rows.some(
              (row) =>
                row.selection && label === row.name + " · " + row.selection,
            ),
        );
        const showGroup =
          rows.length ||
          labels.length ||
          (!theme &&
            name &&
            !magic.traditions.some((t) => t.id === id) &&
            !powers.some(
              (p) => p.sourceId === id && p.spell && !p.spell.relic,
            ));
        const showThemes = themes[0]?.id === id;
        if (!showGroup && !showThemes) return null;
        return (
          <section key={id}>
            {showThemes && (
              <>
                <h3>Themes</h3>
                <div className="chips theme-labels">
                  {themes.map((t) => (
                    <span key={t.id}>{t.name}</span>
                  ))}
                </div>
              </>
            )}
            {!!showGroup && (
              <h3>
                {kind}
                {name && " · " + name}
              </h3>
            )}
            {style && source && (
              <>
                <div className="featureName">{training.labelFor(source)}</div>
                <p>{use(style).description}</p>
              </>
            )}
            {labels.map((feature) => (
              <div className="featureName" key={feature}>
                {feature}
              </div>
            ))}
            {rows.map((power) => (
              <ExpandablePower
                key={power.id}
                power={power}
                encounter={encounter}
                bySource
              />
            ))}
          </section>
        );
      })}
      {[...spellGroups].map(([id, rows]) => {
        const grants = magic.groups.get(id);
        return (
          <section className="sheet-tradition" key={id}>
            <h3>
              {displayName(id)} {grants ? "Tradition" : "Spells"}
            </h3>
            {grants ? (
              <>
                <p>{descriptions[id]}</p>
                <small>
                  Granted by {grants.map(magic.labelFor).join(" · ")}
                </small>
              </>
            ) : (
              <small>Individual spells · Tradition not learned</small>
            )}
            {rows
              .sort((a, b) => a.spell!.tier - b.spell!.tier)
              .map((power) => (
                <ExpandablePower
                  key={power.id}
                  power={power}
                  encounter={encounter}
                  bySource
                />
              ))}
          </section>
        );
      })}
    </>
  );
}
export function Combat({
  hero,
  encounter,
  features = [],
}: Props & { features?: CustomFeature[] }) {
  const powers = [
    ...usePowers(hero, true).powers,
    ...features.map(independent),
  ];
  const sections = groups
    .map((group) => ({
      ...group,
      powers: powers.filter((power) => power.type === group.type),
    }))
    .filter((group) => group.powers.length);
  return (
    <>
      {sections.map((group, index) => (
        <section key={group.heading}>
          <div className="sectionTitle">
            <h2>{group.heading}</h2>
            {index === 0 && powers.some((power) => power.limit) && (
              <button
                className="button button--tertiary reset"
                title="Restore encounter and scene powers at the start of the next scene"
                onClick={encounter.reset}
              >
                Reset Powers
              </button>
            )}
          </div>
          {group.powers.map((power) => (
            <ExpandablePower
              key={power.id}
              power={power}
              encounter={encounter}
            />
          ))}
        </section>
      ))}
    </>
  );
}
