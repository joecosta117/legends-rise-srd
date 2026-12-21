import type { LegendaryArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const primalAspect = {
  id: "archetype.primal-aspect",
  title: "Primal Aspect",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      You have become so attuned to the natural world, you have begun a
      transformation into a primal spirit. Like other primal spirits, you are a
      manifestation of nature. Whether you choose to use this power to bring
      primal wrath upon your foes or guard others is up to you.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.primal-aspect.nature-power",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "nature",
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Nature Power",
      body: (
        <p>
          You have the magic of nature. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#nature">
            nature
          </Link>{" "}
          tradition {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.primal-aspect.one-with-the-elements",
      benefit: { resistances: ["Cold", "Fire", "Lightning", "Toxic"] },
      level: 8,
      name: "One with the Elements",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to cold, fire, lightning, and toxic damage.
        </p>
      ),
    },
    {
      id: "archetype.primal-aspect.primal-spirits-aura",
      level: 10,
      name: "Primal Spirits Aura",
      body: (
        <p>
          At the start of your turn, you can call upon nature spirits to angrily
          swirl around you until you dismiss them as a free action. While the
          spirits swirl around you, enemies treat your zone as a difficult zone
          while you and your allies within your zone ignore difficult zones.
        </p>
      ),
    },
    {
      id: "archetype.primal-aspect.avatar-of-nature",
      level: 10,
      name: "Avatar of Nature",
      body: (
        <p>
          Nature spirits guard your life. If you are killed, you return to life
          after 1d10 days in a location of natural tranquility. At the end of
          your adventures, you transcend your physical form to fully join the
          spirit realm to help protect the natural world and lead future
          guardians.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
