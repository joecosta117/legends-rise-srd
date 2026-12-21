import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const geomancer = {
  id: "archetype.geomancer",
  title: "Geomancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Geomancers call upon the magic from the earth to manipulate rock and
      stone.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.geomancer.earth-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "earth",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Earth Magic",
      body: (
        <p>
          You call upon the magic of mountains and other such terrain. You learn
          the{" "}
          <Link className="internal-link" to="/battle-spells#earth">
            earth
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.geomancer.one-with-the-earth",
      benefit: { hpPerProficiency: 1 },
      level: 5,
      name: "One with the Earth",
      body: (
        <p>
          You are connected to the ground, stones, and metal. You ignore the
          movement penalty from difficult zones and your hit points increase by
          your proficiency bonus.
        </p>
      ),
    },
    {
      id: "archetype.geomancer.strength-of-the-mountains",
      level: 7,
      name: "Strength of the Mountains",
      body: (
        <p>
          Your earthen magic slams foes back. When you get a success or higher
          on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          from a magical ability that deals physical damage, you can knock the
          target{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
          .
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
