import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const dragonAscendant = {
  id: "archetype.dragon-ascendant",
  title: "Dragon Ascendant",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      Through a magical affinity from either a powerful gift, arcane bloodline,
      or other means, you have begun your transformation into a mighty dragon of
      legends.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.dragon-ascendant.dragon-soul",
      benefit: { creatureType: "Dragon", nightVision: true, fly: "land" },
      level: 8,
      energyTypes: ["cold", "fire", "lightning", "toxic"],
      name: "Dragon Soul",
      body: (
        <>
          <p>
            Your mortal body begins to transform into a dragon and you gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes dragon.</span>
            </li>
            <li>
              <span>
                You gain <ToolTip preset="night" />.
              </span>
            </li>
            <li>
              <span>
                You gain a fly speed equal to your land speed, or increase your
                current fly speed by +1.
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
                to cold, fire, lightning, or toxic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.dragon-ascendant.dragon-form",
      frequency: "Once per scene",
      level: 8,
      spellGrants: [{ contentId: "spell.arcane.dragon-transformation" }],
      name: "Dragon Form",
      body: (
        <p>
          You learn the{" "}
          <Link
            className="internal-link"
            to="/battle-spells#arcane-dragon-transformation"
          >
            dragon transformation
          </Link>{" "}
          battle spell even if you don’t know the arcane magic tradition. Once
          per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast this spell at a spell tier equal to your tier without
          spending mana.
        </p>
      ),
    },
    {
      id: "archetype.dragon-ascendant.greater-dragon-form",
      upgradesAbilityIds: ["spell.arcane.dragon-transformation"],
      level: 10,
      name: "Greater Dragon Form",
      body: (
        <>
          <p>
            When you cast the dragon transformation battle spell, the spell’s
            benefits improve in the following ways:
          </p>
          <ul>
            <li>
              <span>Your size becomes colossal</span>
            </li>
            <li>
              <span>Your fly speed increases to 2</span>
            </li>
            <li>
              <span>Your natural melee weapons deal 4 physical damage</span>
            </li>
            <li>
              <span>
                When you unleash energy as a dragon, you regain a use of this
                after you become <ToolTip preset="shaken" /> once per spell
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.dragon-ascendant.draconic-apotheosis",
      level: 10,
      name: "Draconic Apotheosis",
      attackRoll: true,
      body: (
        <>
          <p>
            Your body and soul have fully become a dragon’s. Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, your body explodes in elemental energy.{" "}
            <AttackText>
              Make an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against each enemy’s Guard within 1 zone, dealing 2 damage per
              tier and 1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              damage per tier. Both damage types are either cold, fire,
              lightning, or toxic (your choice) as appropriate to your type of
              dragon.
            </AttackText>{" "}
            At the end of the scene, elements coalesce to reform your body with
            hit points equal to your <ToolTip preset="shakenVal" />.
          </p>
          <p>
            At the end of your adventures, you shed your mortal body and become
            a true dragon with the ability to shapechange back to your old,
            lesser mortal form. You take a lair in a land of your choosing as
            you amass the treasures of your adventures.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
