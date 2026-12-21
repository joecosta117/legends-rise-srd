import type { LegendaryArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const archmage = {
  id: "archetype.archmage",
  title: "Archmage",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      You have devoted your life to unlocking the secrets of magic and have
      achieved a power few mortals can comprehend. You will go down in history
      as one of the world’s greatest spellcasters.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.archmage.magical-knowledge",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Magical Knowledge",
      body: (
        <p>
          You seek to understand all magic. You learn a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.archmage.magical-breadth",
      level: 8,
      spellFromAnyTradition: true,
      name: "Magical Breadth",
      body: (
        <p>
          You learn a battle spell, even if you don’t know the magic tradition.
        </p>
      ),
    },
    {
      id: "archetype.archmage.master-of-magic",
      benefit: { extraMana: 1 },
      level: 10,
      name: "Master of Magic",
      body: (
        <p>
          You can tap into magical energies better than most. Your mana
          increases by +1.
        </p>
      ),
    },
    {
      id: "archetype.archmage.arcane-immortality",
      level: 10,
      name: "Arcane Immortality",
      body: (
        <p>
          You have unlocked the greatest magical secret of all: immortality. You
          are unaffected by diseases and can’t die of old age. If you are
          killed, you return to life after 1d10 days in a location only known to
          you as your arcane safeguards ensure your survival, such as
          transferring your essence to a clone. At the end of your adventures,
          you create a magical tower where you continue to study and deepen your
          magical talents.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
