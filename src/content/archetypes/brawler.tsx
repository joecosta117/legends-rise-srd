import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { styleTraining, hp14, trainingChoice } from "./shared";

export const brawler = {
  id: "archetype.brawler",
  title: "Brawler",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 14,
  description: (
    <p>
      Unlike other fighters, you prefer to fight with your body and eschew
      dependency on a weapon.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.brawler.brawler-tactics",
      level: 5,
      style: "style.brawling",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Brawler Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#brawling">
            brawling
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.brawler.brawler-training",
      benefit: {
        weapon: { id: "item.weapons.natural-melee", extra: 1 },
        armor: ["Light armor"],
      },
      level: 5,
      name: "Brawler Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in light armor</span>
            </li>
            <li>
              <span>Your natural melee weapon base damage increases by +1</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.brawler.stunning-knockout",
      level: 5,
      attackRoll: true,
      card: {
        name: "Stunning Knockout",
        actType: "Action",
        descriptor:
          "With a hard hitting punch or kick, you knock your foe so hard they can barely move in pain.",
        frequency: "Encounter",
        keywords: "Escalation",
        effectTiers: true,
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a natural melee weapon
          </span>
        ),
        success: (
          <span>
            <Link className="internal-link" to="/conditions#dazed">
              dazed
            </Link>{" "}
            (scene ends) and{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
        critical: (
          <span>
            Same as a success, and 1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            physical damage per your tier
          </span>
        ),
      },
    },
    {
      id: "archetype.brawler.brawling-technique",
      level: 7,
      name: "Brawling Technique",
      body: (
        <p>
          You know how to best use your body despite your size. You ignore any
          penalties from being smaller for{" "}
          <Link className="internal-link" to="/combat-abilities#overpower">
            overpower
          </Link>
          . You also gain <Modifier type="f" count="1" /> to overpower.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
