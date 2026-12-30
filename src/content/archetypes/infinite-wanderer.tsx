import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const infiniteWanderer = {
  id: "archetype.infinite-wanderer",
  title: "Infinite Wanderer",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You travel far and wide, journeying across all the realms with a mere
      step. Perhaps you are a hero seeking new lands to help, an ominous
      presence that brings doom to the places you arrive, or you are a worldly
      traveler eager to explore the multiverse.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.infinite-wanderer.worldly-jaunt",
      upgradesAbilityIds: ["ritual.dimensional-travel"],
      level: 8,
      ritualGrant: "ritual.dimensional-travel",
      name: "Worldly Jaunt",
      body: (
        <p>
          You learn the{" "}
          <Link
            className="internal-link"
            to="/rules/magic#ritual-dimensional-travel"
          >
            dimensional travel
          </Link>{" "}
          ritual. You can cast dimensional travel with{" "}
          <Modifier type="f" count="1" />, and you add your proficiency bonus to
          the ritual’s{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          even if you don’t know magic.
        </p>
      ),
    },
    {
      id: "archetype.infinite-wanderer.wanderers-step",
      benefit: { speed: 1 },
      level: 8,
      name: "Wanderer\u2019s Step",
      body: (
        <p>
          You move across space with every step. Your speeds increase by +1.
          Whenever you{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>
          , you can choose to{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          the distance instead.
        </p>
      ),
    },
    {
      id: "archetype.infinite-wanderer.otherworldly-wanderer",
      upgradesAbilityIds: ["ritual.realm-shift"],
      level: 10,
      ritualGrant: "ritual.realm-shift",
      name: "Otherworldly Wanderer",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/rules/magic#ritual-realm-shift">
            realm shift
          </Link>{" "}
          ritual. You can cast realm shift with <Modifier type="f" count="1" />,
          and you add your proficiency bonus to the ritual’s{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          even if you don’t know magic.
        </p>
      ),
    },
    {
      id: "archetype.infinite-wanderer.travelling-legend",
      level: 10,
      name: "Travelling Legend",
      body: (
        <p>
          Your travels across the realms have changed your body beyond that of a
          normal mortal. If you are killed, you return to life after 1d10 days
          in any location of your choice, having traveled there from another
          realm. At the end of your adventures, you wander the multiverse,
          becoming an otherworldly legend.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
