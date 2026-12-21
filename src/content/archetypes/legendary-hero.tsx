import type { LegendaryArchetype } from "./types";
import { Link } from "react-router-dom";
import { legendaryMagic, trainingChoice, legendaryMana } from "./shared";

export const legendaryHero = {
  id: "archetype.legendary-hero",
  title: "Legendary Hero",
  classification: "Legendary",
  level: 8,
  description: (
    <p>
      You have saved the land countless times and will continue to do so. You
      are a champion against threats against your realm and the rest of the
      multiverse.
    </p>
  ),
  features: [
    {
      id: "archetype.legendary-hero.legendary-champion",
      level: 8,
      choose: 1,
      choices: [
        {
          id: "archetype.legendary-hero.magic-hero",
          level: 8,
          magic: {
            startingTraditions: 1,
            startingSpellsFromTradition: 1,
            withoutMana: legendaryMana,
          },
          insteadOfClassTalent: { spellOrTradition: true },
          hitPoints: 10,
          name: "Magic Hero",
          body: (
            <p>
              Your hit points increase by +10. You learn a{" "}
              <Link className="internal-link" to="/battle-spells">
                magic tradition
              </Link>{" "}
              {legendaryMagic}
            </p>
          ),
        },
        {
          id: "archetype.legendary-hero.martial-hero",
          benefit: {
            armor: ["Light armor", "Shields"],
            weapons: ["All weapons"],
          },
          level: 8,
          training: trainingChoice,
          insteadOfClassTalent: trainingChoice,
          hitPoints: 14,
          name: "Martial Hero",
          body: (
            <p>
              Your hit points increase by +14, and you learn a{" "}
              <Link className="internal-link" to="/fighting-styles">
                fighting style
              </Link>{" "}
              or technique. When you pick a class talent, you can instead learn
              a technique or fighting style. You also become trained in light
              armor, shields, and all weapons.
            </p>
          ),
        },
      ],
      name: "Legendary Champion",
      body: <p>Choose what type of hero you are: magic or martial.</p>,
    },
    {
      id: "archetype.legendary-hero.heroes-never-fail",
      level: 8,
      name: "Heroes Never Fail",
      body: (
        <p>
          You gain a{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>{" "}
          whenever you get a critical success on a roll instead of only when you
          roll a natural 20.
        </p>
      ),
    },
    {
      id: "archetype.legendary-hero.incredible-achievements",
      level: 10,
      talents: { class: 1, theme: 1 },
      name: "Incredible Achievements",
      body: <p>You gain a theme talent and class talent.</p>,
    },
    {
      id: "archetype.legendary-hero.heroic-fable",
      level: 10,
      name: "Heroic Fable",
      body: (
        <p>
          Your heroic deeds transcend you into a legend of folklore. If you are
          killed, you return to life after 1d10 days in a safe location as the
          people’s belief in your myth stops you from dying until your heroic
          journey is over. At the end of your adventures, you either live the
          rest of your days as a loved hero or fade away until you are needed
          again.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
