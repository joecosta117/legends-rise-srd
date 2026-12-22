import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const demonLord = {
  id: "archetype.demon-lord",
  title: "Demon Lord",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have embraced the power of sin and darkness enough to catch the
      attention of the lower realms. You are a rare, infamous mortal that has
      the potential to become something truly diabolical, a demon lord of the
      lower realms.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.demon-lord.devil-soul",
      benefit: {
        creatureType: "Fiend",
        nightVision: true,
        resistances: ["Unholy"],
      },
      level: 8,
      name: "Devil Soul",
      body: (
        <>
          <p>
            Your mortal body begins its fell transformation and you gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes fiend.</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>
                You gain <ToolTip preset="night" />.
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
                to unholy damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.demon-lord.aura-of-damnation",
      level: 8,
      card: {
        name: "Aura of Damnation",
        actType: "Action",
        descriptor:
          "Corrupting energy radiates from you that causes your foes to tremble in fear.",
        frequency: "Encounter",
        keywords: "Aura, Escalation, Magical",
        duration: "Scene ends",
        target: "Each enemy within your zone",
        defense: "Spirit",
        damage: "3 unholy damage per your tier",
        effect: (
          <span>
            Your zone becomes a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zone
            </Link>{" "}
            (1 unholy per your tier) only to your enemies. When a creature takes
            this damage, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Spirit, and on a success, the target is also
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "archetype.demon-lord.summon-underlings",
      frequency: "Once per scene",
      level: 10,
      spellGrants: [{ contentId: "spell.unholy.summon-fiend" }],
      name: "Summon Underlings",
      body: (
        <p>
          You learn the{" "}
          <Link
            className="internal-link"
            to="/battle-spells#unholy-summon-fiend"
          >
            summon fiend
          </Link>{" "}
          battle spell even if you don't know the unholy tradition. Once per
          scene, you can cast this spell at a spell tier equal to your tier
          without spending mana.
        </p>
      ),
    },
    {
      id: "archetype.demon-lord.hellish-descent",
      level: 10,
      name: "Hellish Descent",
      attackRoll: true,
      body: (
        <>
          <p>
            Your soul becomes fully demonic. Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, your body disappears in a flash of unholy energy.{" "}
            <AttackText>
              Make an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against each foe’s Spirit within 1 zone, dealing unholy damage
              equal to your proficiency bonus. On a success, a target is also
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (scene ends).
            </AttackText>{" "}
            At the end of the scene, the ground opens up to hell, and you step
            out with hit points equal to your <ToolTip preset="shakenVal" />.
          </p>
          <p>
            At the end of your adventures, you descend to the lower realms to
            join the rulers of the hells as a powerful demon.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
