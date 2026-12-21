import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const saint = {
  id: "archetype.saint",
  title: "Saint",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      Through the utmost devoutness or perhaps a greater destiny, a deity or
      supernatural force has chosen you to be their representative in the mortal
      realm. As a saint, you are empowered with a small sliver of divinity.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.saint.divine-power",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditions: ["holy", "unholy"],
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Divine Power",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#holy">
            holy
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/battle-spells#unholy">
            unholy
          </Link>{" "}
          tradition {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.saint.saintly-grace",
      benefit: { resistances: ["Holy", "Necrotic", "Unholy"] },
      level: 8,
      name: "Saintly Grace",
      body: (
        <>
          <p>
            You are imbued with your deity’s blessing. You gain the following
            benefits:
          </p>
          <ul>
            <li>
              <span>
                You are unaffected by diseases and can’t die of old age.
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
                to holy, necrotic, and unholy damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.saint.blessing-of-the-divine",
      level: 10,
      card: {
        name: "Blessing of the Divine",
        actType: "Action",
        descriptor:
          "You channel the power of your god to restore an ally from all ailments.",
        frequency: "At-will",
        keywords: "Magical, Range",
        target: "1 creature within 1 zone",
        effect: (
          <span>
            Target can end all negative conditions affecting them, and if
            they’re{" "}
            <Link className="internal-link" to="/rules/combat#dying">
              unconscious
            </Link>
            from the defeat or gamble death action, then they{" "}
            <ToolTip preset="heal" /> equal to your proficiency bonus. They also
            gain <Modifier type="f" count="1" /> to rolls (scene ends).
          </span>
        ),
      },
    },
    {
      id: "archetype.saint.immortal-saint",
      level: 10,
      name: "Immortal Saint",
      body: (
        <p>
          Your deity has a greater purpose for you and will protect you even if
          you fall. If you are killed, you return to life after 1d10 days in a
          sanctuary dedicated to your deity. At the end of your adventures, you
          ascend to sit at the right hand side of your deity as their trusted
          advisor and become a legend among your faith.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
