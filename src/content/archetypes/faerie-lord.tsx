import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const faerieLord = {
  id: "archetype.faerie-lord",
  title: "Faerie Lord",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have a magical affinity to the green realm or perhaps caught the
      interest of the fickle faerie lords. You have been invited to join their
      chaotic ranks if you can prove yourself.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.faerie-lord.green-body",
      benefit: {
        creatureType: "Faerie",
        nightVision: true,
        resistances: ["Psychic"],
      },
      level: 8,
      name: "Green Body",
      body: (
        <>
          <p>
            As your body becomes changed by faerie magic, you gain the following
            benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes faerie.</span>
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
                to psychic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.faerie-lord.dreams-of-the-green",
      level: 8,
      card: {
        name: "Dreams of the Green",
        actType: "Action",
        descriptor:
          "You weaken the barrier between this realm and the green realm, as the terrain harasses your foes and faerie magic cloaks your allies.",
        frequency: "Encounter",
        keywords: "Escalation, Magical, Range",
        duration: "Scene ends",
        defense: "Spirit",
        damage: "3 psychic damage per your tier",
        target: "All enemies in 1 zone within 3 zones",
        effect: (
          <span>
            Enemies treat the targeted zone as a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zone
            </Link>
            . You and allies within the targeted zone are{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              invisible
            </Link>
          </span>
        ),
      },
    },
    {
      id: "archetype.faerie-lord.faerie-aura",
      level: 10,
      name: "Faerie Aura",
      attackRoll: true,
      body: (
        <p>
          At the start of your turn, you can call upon faerie spirits to
          distract your foes.{" "}
          <AttackText>
            When an enemy starts their turn in your zone or enters your zone on
            their turn, you can make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            against their Spirit. On a success, the target is{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (next turn ends). You can only make this attack roll against the
            same target once per turn.
          </AttackText>
        </p>
      ),
    },
    {
      id: "archetype.faerie-lord.ruler-of-the-green",
      level: 10,
      name: "Ruler of the Green",
      body: (
        <p>
          Your soul has been claimed by the green realm. If you are killed, you
          return to life after 1d10 days in the green realm and can easily
          travel back to wherever realm you were when you died. At the end of
          your adventures, you join the ranks of the faerie lords in the green
          realm to live an eternal life of merriment, mischief, and revelry.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
