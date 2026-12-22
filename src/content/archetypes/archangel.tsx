import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const archangel = {
  id: "archetype.archangel",
  title: "Archangel",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have devoted your life to championing the virtues of good in
      accordance with the upper realms. You are a rare mortal that has been
      offered a chance to become something more: an angelic lord of the
      celestial realms.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.archangel.empyreal-soul",
      benefit: { creatureType: "Angel", fly: "land", resistances: ["Holy"] },
      level: 8,
      name: "Empyreal Soul",
      body: (
        <>
          <p>
            Your mortal body begins its ascension and you gain the following
            benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes angel.</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>
                You gain a fly speed equal to your land speed, or increase your
                current fly speed by +1.
              </span>
            </li>
            <li>
              <span>
                You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to holy damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.archangel.grace-of-the-heavens",
      level: 8,
      card: {
        name: "Grace of the Heavens",
        actType: "Maneuver",
        descriptor:
          "You bestow the powers of the celestial realms upon your allies.",
        frequency: "Encounter",
        keywords: "Magical",
        duration: "Scene ends",
        target: "You and each ally within your zone",
        effect: (
          <span>
            Each targeted ally gains a fly speed of 1. You and each targeted
            ally gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus. If a creature already has temporary
            hit points, instead increase them by this amount.
          </span>
        ),
      },
    },
    {
      id: "archetype.archangel.aura-of-revelation",
      level: 10,
      name: "Aura of Revelation",
      body: (
        <p>
          Your presence banishes the darkness and surrounds your foes in
          revealing light. Your zone always has normal lighting and while in
          your zone, enemies are{" "}
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>
          .
        </p>
      ),
    },
    {
      id: "archetype.archangel.celestial-ascension",
      level: 10,
      name: "Celestial Ascension",
      attackRoll: true,
      body: (
        <>
          <p>
            Your soul becomes fully angelic. Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, your body disappears in a flash of radiant light.{" "}
            <AttackText>
              Make an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against each foe’s Spirit within 1 zone, dealing holy damage equal
              to your proficiency bonus. On a success, a target is also{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>{" "}
              (scene ends).
            </AttackText>{" "}
            At the end of the scene, you appear in a column of heavenly fire
            with hit points equal to your <ToolTip preset="shakenVal" />.
          </p>
          <p>
            At the end of your adventures, you ascend to the upper realms to
            join the rulers of the heavens as a powerful angel.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
