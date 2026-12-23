import Bestiary from "../../components/Bestiary";
import "./index.scss";
import UndeadMonsters from "./AllMonsters/undead";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { cloneElement } from "react";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import HumanoidMonsters from "./AllMonsters/humanoids";
import DragonMonsters from "./AllMonsters/dragons";
import DemonMonsters from "./AllMonsters/demons";
import ElementalMonsters from "./AllMonsters/elementals";
import GiantMonsters from "./AllMonsters/giants";
import ConstructMonsters from "./AllMonsters/constructs";
import MonstrosityMonsters from "./AllMonsters/monstrosities";
import OozeMonsters from "./AllMonsters/oozes";
import PlantMonsters from "./AllMonsters/plants";
import AberrationMonsters from "./AllMonsters/aberrations";
import AngelMonsters from "./AllMonsters/angels";
import FaerieMonsters from "./AllMonsters/faeries";
import BeastMonsters from "./AllMonsters/beasts";
import { JSX } from "react";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import { Sword, BowArrow } from "lucide-react";

interface MonsterListProps {
  name: string;
  tier: string;
  type: string;
  description: string;
  role: string;
  tactics: string | JSX.Element;
  threat: string;
  statBlock: JSX.Element;
  secondaryMonster?: JSX.Element;
}

const MonsterList = [
  ...AberrationMonsters,
  ...AngelMonsters,
  ...BeastMonsters,
  ...ConstructMonsters,
  ...DragonMonsters,
  ...DemonMonsters,
  ...ElementalMonsters,
  ...FaerieMonsters,
  ...GiantMonsters,
  ...HumanoidMonsters,
  ...MonstrosityMonsters,
  ...OozeMonsters,
  ...PlantMonsters,
  ...UndeadMonsters,
];

function Monsters() {
  return (
    <div className="monsters">
      <div className="monsters-content">
        <h1 id="rules">Monsters</h1>
        <p>
          When building encounters, carefully consider how many enemies to use
          as well as the role and threat of your chosen enemies.
        </p>
        <InfoAccordion id="rules/reading-monster-entries"
          title="Reading Monster Entries"
          content={
            <div>
              <p>
                Each monster entry begins with its name, tier, role, and threat
                level. Each monster also has a brief description of them as well
                as preferred tactics in combat. Their stat block provides
                essential information such as hit points (HP), defenses, basic
                attacks, and special abilities.
              </p>
              <Monster
                name="Monster Example"
                hp="12"
                guard="12"
                spirit="10"
                pb="2"
                type="Size and Creature Type"
                tier="1"
                threat="Standard"
                role="Role"
                resistances="any resistances"
                weaknesses="any weaknesses"
                speeds="fly 1"
                vision="night"
                basicMelee="damage on melee strike"
                basicRanged="damage on ranged strike (weapon's range)"
                traits={[
                  {
                    name: "Trait Example",
                    description: (
                      <span>
                        Traits such as regeneration, auras, or other passive
                        effects are listed under traits.
                      </span>
                    ),
                  },
                ]}
                actions={[
                  {
                    // basic: true,
                    name: "Attack Example",
                    keywords: "melee, weapon",
                    target: (
                      <span>
                        1{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#engaged"
                        >
                          engaged
                        </Link>{" "}
                        creature
                      </span>
                    ),
                    defense: "Guard",
                    damage: "4 physical damage",
                  },
                ]}
                maneuvers={[
                  {
                    name: "Maneuver Example",
                    effect:
                      "Any special maneuvers are listed under the maneuver section.",
                  },
                ]}
                reactions={[
                  {
                    name: "Reaction Example",
                    effect:
                      "Any special reactions are listed under the maneuver section.",
                  },
                ]}
              />
              <h3 className="header" style={{ marginTop: "15px" }}>
                General Statistics
              </h3>
              <p>
                In the top section of a monster's entry, you will find general
                information on the monster:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Hit Points:</b> Will be abbreviated as HP with the
                    monster's <ToolTip preset="shaken" /> value in parenthesis.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Proficiency Bonus:</b> Will be abbreviated as PB. Add
                    this bonus to all attack rolls the monster makes.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Resistances and Weaknesses:</b> If the monster has any
                    resistances or weaknesses, then they will be listed.
                  </span>
                </li>
                <li>
                  <span>
                    <b>
                      <Sword className="strike-key" size={16} aria-hidden />{" "}
                      Melee Strike :
                    </b>{" "}
                    How much damage the monster does on a melee strike from a
                    claw, bite, or weapon attack.
                  </span>
                </li>
                <li>
                  <span>
                    <b>
                      <BowArrow className="strike-key" size={16} aria-hidden />{" "}
                      Ranged Strike :
                    </b>{" "}
                    How much damage the monster does on a ranged strike with the
                    number of zones for the range listed in parenthesis. This
                    could be from a weapon attack or natural ranged attack like
                    spitting acid or shooting webs.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Speed:</b> If the monster has any special speeds, then
                    they will be listed. Otherwise, you can assume all monstes
                    have a land speed of 1.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Vision:</b> If the monster has any special vision, then
                    they will be listed.
                  </span>
                </li>
              </ul>

              <h3 className="header">Special Abilities</h3>
              <p>
                On the bottom half of a monster's entry, you'll find any special
                abilities they have such as passive traits, actions, maneuvers,
                and reactions. Like heroes, monsters can use basic actions and
                maneuvers.
              </p>
              <p>
                For boss monsters, they also have boss abilities, which are
                special abilities that activate at the start of round 1, 3, and
                5. These abilities don't count as the boss's turn.
              </p>
            </div>
          }
        />

        <Bestiary<MonsterListProps> kind="monsters" entries={MonsterList}>
          {(
            {
              name,
              statBlock,
              tier,
              threat,
              role,
              description,
              tactics,
              secondaryMonster,
            },
            link,
          ) => (
            <PowerAccordion
              {...link}
              variant="info"
              lazy
              subtitle={[`Tier ${tier}`, threat !== "Standard" && threat, role]
                .filter(Boolean)
                .join(" ")}
              title={name}
              content={
                <div>
                  <p className="bestiary__description">{description}</p>
                  <p className="monsters-content__tactics">{tactics}</p>
                  {cloneElement(statBlock, {
                    embedded: statBlock.props.name === name,
                  })}
                  {secondaryMonster && (
                    <div style={{ marginTop: "20px" }}>{secondaryMonster}</div>
                  )}
                </div>
              }
            />
          )}
        </Bestiary>
      </div>
    </div>
  );
}

export default Monsters;
