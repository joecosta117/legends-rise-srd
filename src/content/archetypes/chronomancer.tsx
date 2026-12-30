import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const chronomancer = {
  id: "archetype.chronomancer",
  title: "Chronomancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Chronomancers have learned the dangerous and esoteric magic of
      manipulating time.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.chronomancer.time-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "time",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Time Magic",
      body: (
        <p>
          You channel dangerous time magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#time">
            time
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.chronomancer.time-dilation",
      upgradesAbilityIds: ["spell.time.chronal-adjustment"],
      level: 5,
      spellGrants: [{ contentId: "spell.time.chronal-adjustment" }],
      ifSpellKnown: { tier: 0, tradition: "time" },
      name: "Time Dilation",
      body: (
        <p>
          You learn the chronal adjustment battle spell, or another tier 0
          battle spell from the time tradition if you already know this spell.
          At the start of a combat encounter before anyone takes a turn, you can
          cast chronal adjustment as a free action.
        </p>
      ),
    },
    {
      id: "archetype.chronomancer.echo-spell",
      level: 7,
      card: {
        name: "Echo Spell",
        actType: "Reaction",
        descriptor:
          "You hold onto remnants of a spell to conjure an echo of the magic later.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell of a spell tier lower than your tier",
        effect:
          "Until the end of your next turn, you can cast the triggering spell again without spending mana, but you can’t use this ability on that spell.",
      },
    },
  ],
} as const satisfies HeroicArchetype;
