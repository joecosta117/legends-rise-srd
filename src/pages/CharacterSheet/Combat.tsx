import { rollDice, modifiers, reroll, breakdown, type Roll } from "./dice";
import { useState, type ReactNode } from "react";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import type {
  CharacterConfig,
  Attack,
  GameplayState,
} from "../../character/model";
import {
  sheetSpell,
  sheetAbilities,
  type SheetAbility,
} from "../../character/abilities";
function StrikeCard({ attack, weapon }: { attack: Attack; weapon?: string }) {
  const [die, roll] = useState<Roll>();
  const requirement = [weapon, attack.properties, attack.card.requirement]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <AbilityCard accordion {...attack.card} requirement={requirement} />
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
function powersFor(hero: CharacterConfig): Power[] {
  const attacks = hero.attacks.map((attack): Power => {
    const weapon = hero.equipment.weapons.find(
      (item) => item.id === attack.weaponId,
    )?.name;
    return {
      id: attack.id,
      name: attack.name,
      type: "Action",
      source: weapon ?? "",
      body: <StrikeCard attack={attack} weapon={weapon} />,
    };
  });
  const learned = hero.abilities.map(
    ({ id, sourceId, ...reference }): Power => {
      const definition: SheetAbility =
        "custom" in reference
          ? reference.custom
          : "contentId" in reference
            ? sheetSpell(reference.contentId)
            : sheetAbilities[reference.href];
      const source = hero.sources.find((group) => group.id === sourceId);
      const { body, supplement, ...info } = definition;
      return {
        ...info,
        id,
        sourceId,
        source: source?.name ?? source?.kind ?? "",
        body:
          typeof body === "string" ? (
            <p>{body}</p>
          ) : (
            <>
              <AbilityCard accordion {...body} />
              {supplement}
            </>
          ),
      };
    },
  );
  return [...attacks, ...learned];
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
    power.encounter ? "Encounter" : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="sheetPower" data-used={used}>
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
type Props = { hero: CharacterConfig; encounter: EncounterState };
export function HeroFeatures({ hero, encounter }: Props) {
  const powers = powersFor(hero);
  return (
    <>
      {hero.sources.map(({ id, kind, name, features = [] }) => {
        const rows = powers.filter((power) => power.sourceId === id);
        const theme = kind === "Theme" && name;
        const labels = theme ? [theme, ...features] : features;
        if (!rows.length && !labels.length && !name) return null;
        return (
          <section key={id}>
            <h3>
              {kind}
              {!theme && name && " · " + name}
            </h3>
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
  const powers = powersFor(hero);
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
