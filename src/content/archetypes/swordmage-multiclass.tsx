import type { HeroicArchetype } from "./types";
import { heroicMagic, heroicMana } from "./shared";

export const swordmageMulticlass = {
  id: "archetype.swordmage-multiclass",
  title: "Swordmage Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.swordmage",
  hitPoints: 12,
  description: <p>You have learned to infuse magic into your weapon.</p>,
  features: [
    {
      id: "archetype.swordmage-multiclass.5th-level-features",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.swordmage.enspell-weapon",
        "class.swordmage.arcane-weapon",
      ],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditionsFrom: "class.swordmage.swordmage-magic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>
            You gain the following features from the swordmage at 5th level:
          </p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>You gain training in all weapons and light armor.</span>
            </li>
            <li>
              <span>
                You learn a magic tradition listed in the swordmage magic
                feature, and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the enspell weapon feature.</span>
            </li>
            <li>
              <span>You gain the arcane weapon feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.swordmage-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.swordmage.dimensional-enspell"],
      name: "7th-Level Features",
      body: <p>You gain the swordmage’s dimensional enspell feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
