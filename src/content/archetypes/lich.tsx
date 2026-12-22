import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const lich = {
  id: "archetype.lich",
  title: "Lich",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      Through forbidden magic, you have unlocked secrets to immortality through
      undeath. Not all that pursue this path are evil, as some seek the power
      and immortality of lichdom out of necessity. Regardless, you have used
      dark magic to become an infamous lich.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.lich.forbidden-knowledge",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "death",
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Forbidden Knowledge",
      body: (
        <p>
          You tap into forbidden magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#death">
            death
          </Link>{" "}
          tradition {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.lich.soulprison",
      benefit: {
        creatureType: "Undead",
        nightVision: true,
        resistances: ["Necrotic"],
      },
      level: 8,
      name: "Soulprison",
      body: (
        <>
          <p>
            You construct a soulprison that holds your soul in an inanimate
            object as you transform into a protolich. Your soulprison can be any
            object, with many choosing something dear to them. You gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes undead</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>
                You gain <ToolTip preset="night" />
              </span>
            </li>
            <li>
              <span>
                You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to necrotic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.lich.dread-presence",
      level: 10,
      name: "Dread Presence",
      attackRoll: true,
      body: (
        <p>
          Your very presence invokes terror in lesser mortals.{" "}
          <AttackText>
            When a creature starts their turn in your zone or enters your zone
            on their turn, you can make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Spirit. On a success, the target is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends). You can only make this attack roll against the
            same target once per turn.
          </AttackText>
        </p>
      ),
    },
    {
      id: "archetype.lich.true-lichdom",
      level: 10,
      name: "True Lichdom",
      body: (
        <p>
          Your soulprison has been completed as you finish your transformation
          into a lich. If you are killed, you return to life after 1d10 days
          next to your soulprison as long as your soulprison is not destroyed.
          At the end of your adventures, you take up land as your own dread
          domain, a place where you rule as a fearsome master of death with
          legions of undead servants at your command.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
