import { rollDice, modifiers, reroll, breakdown, type Roll } from "./dice";
import { useState, type ReactNode } from "react";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import { Link } from "react-router-dom";
function StrikeCard() {
  const [die, roll] = useState<Roll>();
  return (
    <>
      <AbilityCard
        accordion
        descriptor="You attack with a weapon."
        frequency="At-will"
        keywords="Weapon, Melee"
        requirement="Scimitar · Standard melee blade · 1 hand"
        target="1 engaged creature"
        defense="Guard"
        failure="1 physical damage"
        success="3 physical damage"
        critical="6 physical damage including the blade critical effect"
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

type Power = {
  name: string;
  source: string;
  detail?: string;
  body: ReactNode;
  encounter?: boolean;
};
const groups: { heading: string; type?: string; powers: Power[] }[] = [
  {
    heading: "Actions",
    type: "Action",
    powers: [
      { name: "Strike", source: "Scimitar", body: <StrikeCard /> },
      {
        name: "Double Charge",
        source: "Skirmish",
        body: (
          <AbilityCard
            accordion
            frequency="At-will"
            descriptor="You dash across the battlefield before foes can react."
            requirement="Wield a standard melee, thrown ranged, or short ranged weapon"
            effect={
              <span>
                <Link className="internal-link" to="/combat-abilities#charge">
                  Charge
                </Link>
                , moving twice as part of the charge.
              </span>
            }
          />
        ),
      },
      {
        name: "Gust",
        source: "Air",
        detail: "0 mana",
        body: (
          <AbilityCard
            accordion
            descriptor="You conjure a small blast of air."
            frequency="Spell 0 (Air)"
            target="1 creature within 3 zones"
            defense="Guard"
            keywords="Magical, Range"
            damage="2 physical damage per your tier"
            critical="Pushed within their zone"
          />
        ),
      },
    ],
  },
  {
    heading: "Maneuvers",
    type: "Maneuver",
    powers: [
      {
        name: "Enspell Weapon",
        source: "Swordmage",
        body: (
          <AbilityCard
            accordion
            frequency="At-will"
            descriptor="You channel a spell into your blade to unleash as you swing."
            requirement="Wield your arcane weapon, which must not already be enspelled"
            duration="Next turn ends"
            effect={
              <span>
                Cast a targeted action or maneuver battle spell. Its effect
                triggers only on the target of your next{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  Strike
                </Link>{" "}
                before this ability ends. Use the Strike attack roll if
                required. If the spell deals damage, change the Strike damage
                type to match. For multiple targets, zones or zone borders, the
                Strike target must be a target, in a targeted zone or next to a
                targeted border.
              </span>
            }
          />
        ),
      },
      {
        name: "Fiend Form",
        source: "Cambion",
        encounter: true,
        body: (
          <AbilityCard
            accordion
            frequency="Encounter"
            descriptor="You unleash the power of the lower realms to transform into a fiend."
            keywords="Magical"
            duration="Scene ends"
            effect="Gain temporary HP equal to your proficiency bonus. When you deal damage from an attack roll, deal additional damage equal to your tier."
          />
        ),
      },
    ],
  },
  {
    heading: "Reactions",
    type: "Reaction",
    powers: [
      {
        name: "Destructive Enspell",
        source: "Chaos Knight",
        body: (
          <AbilityCard
            accordion
            frequency="At-will"
            descriptor="Chaotic magic lashes out from your weapon toward a foe."
            trigger="You use Enspell Weapon"
            keywords="Magical, Range"
            target="1 creature within 1 zone"
            effect="Deal arcane damage equal to your tier, or use the triggering spell’s damage type if it deals damage."
          />
        ),
      },
    ],
  },
  {
    heading: "Free Actions",
    type: "Free Action",
    powers: [
      {
        name: "Arcane Weapon",
        source: "Swordmage",
        body: (
          <p>
            Teleport your arcane weapon to your hand if it is within 1 mile of
            you.
          </p>
        ),
      },
    ],
  },
  {
    heading: "Traits & Passives",
    powers: [
      {
        name: "Infernal Heart",
        source: "Cambion",
        body: <p>You gain resistance to unholy damage.</p>,
      },
    ],
  },
];
export type EncounterState = {
  reset: () => void;
  used: Record<string, boolean>;
  toggle: (name: string) => void;
};
function ExpandablePower({
  power,
  type,
  encounter,
  bySource = false,
}: {
  power: Power;
  type?: string;
  encounter: EncounterState;
  bySource?: boolean;
}) {
  const used = !!encounter.used[power.name];
  const subtitle = [
    bySource ? type : power.source,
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
        actType={type}
        content={power.body}
      />
      {power.encounter && (
        <button
          className="button usage"
          aria-label={power.name + " · " + (used ? "Expended" : "Ready")}
          aria-pressed={used}
          onClick={() => encounter.toggle(power.name)}
        >
          <span>{used ? "Expended" : "Ready"}</span>
        </button>
      )}
    </div>
  );
}
const abilities = groups.flatMap((group) =>
  group.powers.map((power) => ({ power, type: group.type })),
);
export function HeroFeatures({
  sources,
  encounter,
}: {
  sources: { heading: string; source: string; features?: string[] }[];
  encounter: EncounterState;
}) {
  return (
    <>
      {sources.map(({ heading, source, features }) => {
        const rows = abilities.filter(({ power }) => power.source === source);
        if (!rows.length && !features?.length) return null;
        return (
          <section key={heading + "-" + source}>
            <h3>
              {heading}
              {source && " · " + source}
            </h3>
            {features?.map((feature) => (
              <div className="featureName" key={feature}>
                {feature}
              </div>
            ))}
            {rows.map(({ power, type }) => (
              <ExpandablePower
                key={power.name}
                power={power}
                type={type}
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
export function Combat({ encounter }: { encounter: EncounterState }) {
  return (
    <>
      {groups.map(
        (group) =>
          group.powers.length > 0 && (
            <section key={group.heading}>
              <div className="sectionTitle">
                <h2>{group.heading}</h2>
                {group === groups[0] && (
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
                  key={power.name}
                  power={power}
                  type={group.type}
                  encounter={encounter}
                />
              ))}
            </section>
          ),
      )}
    </>
  );
}
