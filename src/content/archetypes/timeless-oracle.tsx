import type { LegendaryArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const timelessOracle = {
  id: "archetype.timeless-oracle",
  title: "Timeless Oracle",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      You have glimpsed the weave of fate and stepped beyond its threads.
      Whether guided by visions, stars, or echoes of forgotten futures, you now
      walk a path outside time itself. Past and future blur before you, and
      prophecy bends to your will. You shape what must be with knowledge no
      mortal should possess.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.timeless-oracle.timeless-knowledge",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "time",
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Timeless Knowledge",
      body: (
        <p>
          You delve into the time bending magic beyond most mortals. You learn
          the{" "}
          <Link className="internal-link" to="/battle-spells#time">
            time
          </Link>{" "}
          tradition {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.timeless-oracle.fate-dice",
      level: 8,
      name: "Fate Dice",
      body: (
        <p>
          After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , roll a number of d20 equal to your proficiency bonus, and record the
          results. These are your fate dice. When you see the result of a roll,
          you can expend one of your fate dice to replace the roll's d20 result
          with that die's result.
        </p>
      ),
    },
    {
      id: "archetype.timeless-oracle.prophetic-knowledge",
      level: 10,
      freeActions: ["combat.study"],
      name: "Prophetic Knowledge",
      body: (
        <p>
          At the start of an encounter, you can use free actions to{" "}
          <Link className="internal-link" to="/combat-abilities#study">
            study
          </Link>{" "}
          a number of times equal to your proficiency bonus.
        </p>
      ),
    },
    {
      id: "archetype.timeless-oracle.eternal-seer",
      level: 10,
      name: "Eternal Seer",
      body: (
        <>
          <p>
            Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, reality rewinds and you return to life with hit
            points equal to your shaken value. If you have expended any fate
            dice during this scene, you regain one of those fate dice of your
            choice.
          </p>
          <p>
            At the end of your adventures, time no longer holds meaning. Your
            presence begins to fade from the world like a dream forgotten upon
            waking. Some say you now dwell at the edge of time, watching every
            moment unfold at once. Others claim your final breath was the
            beginning of a prophecy yet to come. But in every age, when fate
            teeters on the edge, someone hears your voice in their dreams,
            whispering the path forward.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
