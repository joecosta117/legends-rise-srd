import { AttackText } from "../../components/AbilityCard/AttackText";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Relic } from "./types";
export const relicImplements = [
  {
    id: "item.relicimplements.magic-wand",
    frequency: "Once per scene",
    name: "Magic Wand",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This wand is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical wand is infused with a tier 1{" "}
          <Link className="internal-link" to="/battle-spells">
            battle spell
          </Link>{" "}
          . Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast the wand's battle spell at a spell tier up to your tier
          without spending mana.
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.rod-of-piercing",
    name: "Rod of Piercing",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          This rod amplifies your magic to pierce through your foe’s defenses.
        </i>
      </p>
    ),
    ability: {
      id: "item.relicimplements.rod-of-piercing.pierce-resistances",
      card: {
        name: "Pierce Resistances",
        actType: "Reaction",
        descriptor: "You weaken a foe's defenses.",
        keywords: "Magical, Range",
        trigger: (
          <span>
            You deal damage to a creature but they have{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              resistances
            </Link>{" "}
            to your damage
          </span>
        ),
        effect: "Ignore the creature's resistances to the triggering damage.",
        frequency: "At-will",
      },
    },
  },
  {
    id: "item.relicimplements.staff-of-magic",
    name: "Staff of Magic",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This staff is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical staff is infused with a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          and a tier 0 battle spell from that tradition that you can cast using
          the staff. While holding the staff, you are treated as knowing the
          infused magic tradition and its infused battle spell.
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.staff-of-summoning",
    name: "Staff of Summoning",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This staff is decorated with carvings of otherworldly beings.</i>
      </p>
    ),
    body: (
      <>
        <p>
          Whenever you conjure one or more summoned creatures, each gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus if you conjured only one creature, or
          your tier if you conjured multiple creatures (scene ends).
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.greater-magic-wand",
    frequency: "Once per scene",
    name: "Greater Magic Wand",
    tier: 2,
    description: (
      <p className="item__description">
        <i>This wand is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical wand is infused with a tier 2{" "}
          <Link className="internal-link" to="/battle-spells">
            battle spell
          </Link>{" "}
          . Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast the wand's battle spell at a spell tier up to your tier
          without spending mana.
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.greater-staff-of-magic",
    name: "Greater Staff of Magic",
    tier: 2,
    description: (
      <p className="item__description">
        <i>This staff is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical staff is infused with a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          , and a tier 0 battle spell and tier 1 battle spell from that
          tradition. While holding the staff, you are treated as knowing the
          infused magic tradition and its infused battle spells.
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.staff-of-the-mage",
    name: "Staff of the Mage",
    benefit: { mana: 1 },
    tier: 3,
    description: (
      <p className="item__description">
        <i>This staff is enchanted with the strongest of magic.</i>
      </p>
    ),
    attackRoll: true,
    body: (
      <>
        <p>You gain the following features while holding the staff:</p>
        <ul>
          <li>
            <span>Your maximum mana increases by +1</span>
          </li>
          <li>
            <span>
              Your Guard increases by +1 while wearing mystic robes or unarmored
            </span>
          </li>
          <li>
            <span>
              {" "}
              <AttackText>
                As an action, you can permanently destroy the staff to unleash
                an arcane explosion. Make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against the Spirit of each creature within 1 zone, including
                yourself, dealing 30 arcane damage. If a creature becomes{" "}
                <ToolTip preset="shaken" /> by this damage or is already shaken,
                then they are instead reduced to 0 hit points.
              </AttackText>
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "item.relicimplements.superior-magic-wand",
    frequency: "Once per scene",
    name: "Superior Magic Wand",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This wand is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical wand is infused with a tier 3{" "}
          <Link className="internal-link" to="/battle-spells">
            battle spell
          </Link>{" "}
          . Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast the wand's battle spell at a spell tier up to your tier
          without spending mana.
        </p>
      </>
    ),
  },
  {
    id: "item.relicimplements.superior-staff-of-magic",
    name: "Superior Staff of Magic",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This staff is empowered with magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This magical staff is infused with a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          , and a tier 0 battle spell, tier 1 battle spell, and tier 2 battle
          spell from that tradition. While holding the staff, you are treated as
          knowing the infused magic tradition and its infused battle spells.
        </p>
      </>
    ),
  },
] as const satisfies readonly Relic[];
