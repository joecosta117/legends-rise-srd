import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const eternalTrickster = {
  id: "archetype.eternal-trickster",
  title: "Eternal Trickster",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have lived a life of legendary cunning, having thwarted and bewildered
      even the most powerful of entities. You have used your supernatural
      trickery for good or evil, or perhaps you enjoy being an agent of chaos.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.eternal-trickster.supernatural-cunning",
      level: 8,
      name: "Supernatural Cunning",
      body: (
        <p>
          You add <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>
          .
        </p>
      ),
    },
    {
      id: "archetype.eternal-trickster.disappearing-trick",
      level: 8,
      card: {
        name: "Disappearing Trick",
        actType: "Reaction",
        descriptor:
          "With a mocking wink, you disappear from your attacker’s grasp.",
        frequency: "At-will",
        keywords: "Magical",
        trigger: (
          <span>
            Creatures make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you
          </span>
        ),
        effect: (
          <span>
            After the triggering attack roll is resolved, you{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            up to 1 zone and become{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              invisible
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "archetype.eternal-trickster.supernaturally-slippery",
      level: 10,
      name: "Supernaturally Slippery",
      body: (
        <p>
          Results of{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against you need to be 10 or higher than your defense to be considered
          a critical success.
        </p>
      ),
    },
    {
      id: "archetype.eternal-trickster.legendary-infamy",
      level: 10,
      name: "Legendary Infamy",
      body: (
        <p>
          Your exploits have both earned the respect and ire of many across the
          realms. If you are killed, you return to life after 1d10 days in a
          safe location of your choice as your enemies only thought they killed
          you. At the end of your adventures, you are invited to the courts of
          both mortal and otherworldly rulers such as faerie queens or fiendish
          lords to awe them with tales of your greatest tricks.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
