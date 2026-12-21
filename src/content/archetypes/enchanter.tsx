import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const enchanter = {
  id: "archetype.enchanter",
  title: "Enchanter",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>You use subtle mind magic to manipulate the emotions of others.</p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.enchanter.enchantment-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "enchantment",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Enchantment Magic",
      body: (
        <p>
          You begin to master beguiling magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#enchantment">
            enchantment
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.enchanter.potent-enchantments",
      benefit: { resistances: ["Psychic"] },
      level: 5,
      name: "Potent Enchantments",
      body: (
        <p>
          You have trained your mind in evading and forcing mental intrusion.
          When you deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to psychic damage. You also gain resistance to psychic damage.
        </p>
      ),
    },
    {
      id: "archetype.enchanter.master-manipulator",
      level: 7,
      name: "Master Manipulator",
      body: (
        <p>
          All of your magic infects your foes’ minds. When you get a success or
          higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals psychic damage, the target becomes{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
