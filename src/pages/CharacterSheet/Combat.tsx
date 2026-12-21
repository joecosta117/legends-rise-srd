import { trainingPlan } from "../../character/training";
import { SummonElement } from "../../components/ClassHeader/grantContext";
import { activeRelics } from "../../character/inventory";
import {
  loadAttacks,
  type StrikeConfig,
  type ConfiguredAttack,
} from "../../character/equipment";
import { strike } from "../../content/combat/strike";
import { rollDice, modifiers, reroll, breakdown, type Roll } from "./dice";
import { isValidElement, use, useState, type ReactNode } from "react";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import type { CharacterConfig, GameplayState } from "../../character/model";
import { classDetails, classPicks, featureName } from "../../character/classes";
import {
  classIds,
  loadClass,
  loadAbilities,
  loadStyle,
  type SheetAbility,
} from "../../character/abilities";
function StrikeCard({
  attack,
  weapon,
}: {
  attack: ConfiguredAttack;
  weapon?: string;
}) {
  const [die, roll] = useState<Roll>();
  const requirement = [
    weapon,
    attack.properties,
    attack.training,
    attack.card.requirement,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <AbilityCard
        accordion
        descriptor={strike.card.descriptor}
        frequency={strike.card.frequency}
        defense={strike.card.defense}
        {...attack.card}
        critical={
          attack.criticalEffect ? (
            <span>
              {attack.card.critical} · {attack.criticalEffect}
            </span>
          ) : (
            attack.card.critical
          )
        }
        requirement={requirement}
      />
      <div className="rollLine">
        <button
          className="button button--primary"
          onClick={() => roll(rollDice(modifiers(0, 0, 0)))}
        >
          Roll d20
        </button>
        <output>
          {die?.total}
          {die && <small>{breakdown(die)}</small>}
        </output>
        {die && (
          <button
            className="button button--secondary"
            onClick={() => roll(reroll(die))}
          >
            Reroll d20
          </button>
        )}
      </div>
    </>
  );
}

type Power = Omit<SheetAbility, "body"> & {
  id: string;
  source: string;
  sourceId?: string;
  selection?: string;
  choiceStatus?: string;
  body: ReactNode;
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
function usePowers(hero: CharacterConfig | PowerConfig) {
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
    return {
      id: attack.id,
      name: weapon || strike.card.name,
      type: strike.card.actType,
      source: weapon ? strike.card.name : "",
      body: <StrikeCard attack={attack} weapon={weapon} />,
    };
  });
  const training = trainingPlan(
    { sources: hero.sources, sheet: hero },
    details,
  );
  const learned = hero.abilities.map(({ id, sourceId }, index): Power => {
    const definition = definitions[index];
    const pick = picks.find((p) => id === "grant:" + p.feature.id);
    const enhancement = enhancements.find((f) => id === "grant:" + f.id);
    const parent =
      enhancement &&
      details?.features.find((f) => f.id === enhancement.grantedBy);
    const source = hero.sources.find((group) => group.id === sourceId);
    const relic = active.find((a) => a.item.id === sourceId)?.relic;
    const entry = hero.abilities[index];
    const freeSpell =
      "contentId" in entry &&
      relic?.grants?.some((grant) => grant === entry.contentId);
    const { body, supplement, ...info } = definition;
    return {
      ...info,
      detail: parent
        ? featureName(parent)
        : freeSpell && relic?.freeCastAtHeroTier
          ? relic.freeCastAtHeroTier +
            " · Tier " +
            hero.progression.tier +
            " · No mana"
          : entry.trainingSlot &&
              !entry.trainingSlot.startsWith("style:") &&
              entry.trainingSlot !== "gm"
            ? training.labelFor(entry)
            : info.detail,
      id,
      sourceId,
      selection: pick?.selected,
      choiceStatus: pick?.status,
      source: source?.name ?? relic?.name ?? source?.kind ?? "",
      body:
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
            <AbilityCard accordion {...body} />
            {supplement}
          </>
        ),
    };
  });
  // Earlier drafts already recorded the element, before it also granted a tradition.
  const tradition = details?.elementSource;
  const sources =
    tradition && !hero.sources.some((s) => s.id === tradition.id)
      ? [...hero.sources, tradition]
      : hero.sources;
  return {
    training,
    sources: [
      ...sources,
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
      ...active.flatMap(({ item, relic }): Power[] =>
        relic.body
          ? [
              {
                id: "passive:" + item.id,
                name: relic.name,
                sourceId: item.id,
                source: "Relic",
                body: <div className="sheet-rules">{relic.body}</div>,
              },
            ]
          : [],
      ),
      ...attacks,
      ...learned.filter(
        (power) =>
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
function ExpandablePower({
  power,
  encounter,
  bySource = false,
}: {
  power: Power;
  encounter: EncounterState;
  bySource?: boolean;
}) {
  const used = encounter.expended.includes(power.id);
  const subtitle = [
    bySource ? power.type : power.source,
    power.detail,
    power.selection && "Selected · " + power.selection,
    power.choiceStatus,
    power.encounter ? "Encounter" : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className="sheetPower"
      data-used={used}
      data-choice={power.selection || power.choiceStatus ? true : undefined}
    >
      <PowerAccordion
        variant="info"
        title={power.name}
        subtitle={subtitle}
        actType={power.type}
        content={power.body}
      />
      {power.encounter && (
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
  const { powers, sources, training } = usePowers(hero);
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
  return (
    <>
      {sources.map(({ id, kind, name, features = [] }) => {
        const source = training.styles.find((s) => s.id === id);
        const style = source && loadStyle(source.contentId);
        const rows = powers.filter((power) => power.sourceId === id);
        const theme = kind === "Theme" && name;
        const labels = features.filter(
          (label) =>
            !rows.some(
              (row) =>
                row.selection && label === row.name + " · " + row.selection,
            ),
        );
        const showGroup = rows.length || labels.length || (!theme && name);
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
    </>
  );
}
export function Combat({ hero, encounter }: Props) {
  const { powers } = usePowers(hero);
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
            {index === 0 && powers.some((power) => power.encounter) && (
              <button
                className="button button--tertiary reset"
                onClick={encounter.reset}
              >
                Reset Encounter Powers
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
