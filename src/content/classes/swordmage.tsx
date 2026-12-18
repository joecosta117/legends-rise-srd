import { Link } from "react-router-dom";
import type { CardFeature, TextFeature } from "../abilities";

export const enspellWeapon = {
  id: "class.swordmage.enspell-weapon",
  card: {
    name: "Enspell Weapon",
    actType: "Maneuver",
    descriptor: "You channel a spell into your blade to unleash as you swing.",
    requirement:
      "You’re wielding your arcane weapon and your weapon isn't already enspelled.",
    duration: "Next turn ends",
    frequency: "At-will",
    effect: (
      <span>
        <span>
          <span>
            You cast a battle spell that takes a maneuver or action, has a
            target, but the effect only triggers on the target of your next{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            before this ability ends.
          </span>
          <ul>
            <li>
              <span>
                If the spell deals damage, change your strike's damage type to
                match the spell's damage type.
              </span>
            </li>
            <li>
              <span>
                Use your strike's{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                for spells requiring one.
              </span>
            </li>
            <li>
              <span>
                If the spell targets multiple creatures, zones, or zone borders,
                then your strike's target must be one of the targets, in a
                targeted zone, or next to a targeted zone border.
              </span>
            </li>
          </ul>
        </span>
      </span>
    ),
  },
} as const satisfies CardFeature;

export const arcaneWeapon = {
  id: "class.swordmage.arcane-weapon",
  name: "Arcane Weapon",
  grant: {
    actType: "Free Action",
    body: (
      <>
        As a free action, you can{" "}
        <Link className="internal-link" to="/rules/combat#special-movement">
          teleport
        </Link>{" "}
        your arcane weapon to your hand if it is within 1 mile of you, the same
        realm as you at tier 2, or anywhere at tier 3.
      </>
    ),
  },
  body: (
    <>
      You have attuned yourself to a weapon that typically serves as your
      implement. Choose one weapon to become your arcane weapon. You can change
      your arcane weapon to a different weapon with an action.
    </>
  ),
} as const satisfies TextFeature;

export const destructiveEnspell = {
  id: "subclass.swordmage.chaos-knight.destructive-enspell",
  card: {
    name: "Destructive Enspell",
    actType: "Reaction",
    descriptor: "Chaotic magic lashes out from your weapon toward a foe.",
    trigger: <span>You use enspell weapon</span>,
    keywords: "Magical, Range",
    frequency: "At-will",
    target: "1 creature within 1 zone",
    effect:
      "Target takes arcane damage equal to your tier, or damage of the spell's damage type if the triggering spell deals damage.",
  },
} as const satisfies CardFeature;
