import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12, heroicMagic, heroicMana } from "./shared";

export const mageKnight = {
  id: "archetype.mage-knight",
  title: "Mage Knight",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 12,
  description: (
    <p>You blend magic with weapons to achieve devastating effect.</p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.mage-knight.combat-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "war",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Combat Magic",
      body: (
        <p>
          You gain an understanding of battle magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#war">
            war
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.mage-knight.magic-warrior",
      benefit: { armor: ["Light armor", "Shields"], weapons: ["All weapons"] },
      level: 5,
      name: "Magic Warrior",
      body: <p>You gain training in light armor, shields, and all weapons.</p>,
    },
    {
      id: "archetype.mage-knight.ward-of-war",
      level: 7,
      name: "Ward of War",
      body: (
        <>
          <p>
            At the start of each scene, you gain a magical ward with maximum hit
            points equal to your proficiency bonus. When you take damage, your
            ward takes the damage instead, with any excess damage carrying over
            to you. Direct damage bypasses your ward and the ward takes damage
            before temporary hit points.
          </p>
          <p>
            When you cast a tier 1 or higher battle spell, your ward{" "}
            <ToolTip preset="heals" /> equal to the spell's tier.
          </p>
        </>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
