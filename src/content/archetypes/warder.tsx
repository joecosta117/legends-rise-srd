import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const warder = {
  id: "archetype.warder",
  title: "Warder",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Warders are arcane guardians that channel abjuration magic to shield
      others from harm.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.warder.abjuration-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "protection",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Abjuration Magic",
      body: (
        <p>
          You channel protective magic to shield others. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#protection">
            protection
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.warder.arcane-shield",
      level: 5,
      name: "Arcane Shield",
      body: (
        <p>
          You have surrounded yourself in a constant state of protection. After
          a safe rest, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to double your proficiency bonus.
        </p>
      ),
    },
    {
      id: "archetype.warder.friendly-ward",
      level: 7,
      name: "Friendly Ward",
      body: (
        <p>
          You can split your magical energy to shield an ally. When you cast a
          tier 1+ battle spell, choose a creature within 1 zone of you to gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to double the spell tier (scene ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
