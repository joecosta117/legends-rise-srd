import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const hydromancer = {
  id: "archetype.hydromancer",
  title: "Hydromancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Hydromancers channel the magic of the rivers and seas to move and shape
      water.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.hydromancer.watery-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "water",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Watery Magic",
      body: (
        <p>
          You channel water magic to call upon the power of rivers and seas. You
          learn the{" "}
          <Link className="internal-link" to="/battle-spells#water">
            water
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.hydromancer.aquatic-soul",
      benefit: { swim: "land", resistances: ["Fire"] },
      level: 5,
      name: "Aquatic Soul",
      body: (
        <p>
          You gain the protection of the oceans. You can breathe underwater,
          gain a swim speed equal to your land speed, and gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to fire damage.
        </p>
      ),
    },
    {
      id: "archetype.hydromancer.wave-magic",
      level: 7,
      name: "Wave Magic",
      body: (
        <p>
          You glide around like on water. Once per turn, when you cast a spell,
          you can
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          as a free action.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
