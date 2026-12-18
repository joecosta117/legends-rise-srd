import { airSpells } from "../content/spells/air";
import { Link } from "react-router-dom";
import type { ComponentProps } from "react";
import type AbilityCard from "../components/AbilityCard";
import type { AbilityDefinition } from "./model";

// Existing sheet summaries keyed by the SRD's canonical destinations.
// Rulebook pages still own their inline JSX for the search index.
export type SheetAbility = Omit<AbilityDefinition, "body"> & {
  supplement?: React.ReactElement;
  body: string | ComponentProps<typeof AbilityCard>;
};
export const sheetAbilities = {
  "/fighting-styles#skirmish/double-charge": {
    name: "Double Charge",
    type: "Action",
    body: {
      frequency: "At-will",
      descriptor: "You dash across the battlefield before foes can react.",
      requirement:
        "Wield a standard melee, thrown ranged, or short ranged weapon",
      effect: (
        <span>
          <Link className="internal-link" to="/combat-abilities#charge">
            Charge
          </Link>
          , moving twice as part of the charge.
        </span>
      ),
    },
  },
  "/classes/swordmage#details/enspell-weapon": {
    name: "Enspell Weapon",
    type: "Maneuver",
    body: {
      frequency: "At-will",
      descriptor:
        "You channel a spell into your blade to unleash as you swing.",
      requirement:
        "Wield your arcane weapon, which must not already be enspelled",
      duration: "Next turn ends",
      effect: (
        <span>
          Cast a targeted action or maneuver battle spell. Its effect triggers
          only on the target of your next{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            Strike
          </Link>{" "}
          before this ability ends. Use the Strike attack roll if required. If
          the spell deals damage, change the Strike damage type to match. For
          multiple targets, zones or zone borders, the Strike target must be a
          target, in a targeted zone or next to a targeted border.
        </span>
      ),
    },
  },
  "/ancestries#cambion/fiend-form": {
    name: "Fiend Form",
    type: "Maneuver",
    encounter: true,
    body: {
      frequency: "Encounter",
      descriptor:
        "You unleash the power of the lower realms to transform into a fiend.",
      keywords: "Magical",
      duration: "Scene ends",
      effect:
        "Gain temporary HP equal to your proficiency bonus. When you deal damage from an attack roll, deal additional damage equal to your tier.",
    },
  },
  "/classes/swordmage#details/chaos-knight/destructive-enspell": {
    name: "Destructive Enspell",
    type: "Reaction",
    body: {
      frequency: "At-will",
      descriptor: "Chaotic magic lashes out from your weapon toward a foe.",
      trigger: "You use Enspell Weapon",
      keywords: "Magical, Range",
      target: "1 creature within 1 zone",
      effect:
        "Deal arcane damage equal to your tier, or use the triggering spell’s damage type if it deals damage.",
    },
  },
  "/classes/swordmage#details/arcane-weapon": {
    name: "Arcane Weapon",
    type: "Free Action",
    body: "Teleport your arcane weapon to your hand if it is within 1 mile of you.",
  },
  "/ancestries#cambion/infernal-heart": {
    name: "Infernal Heart",
    body: "You gain resistance to unholy damage.",
  },
} satisfies Record<string, SheetAbility>;

export type AirSpellId = (typeof airSpells)[number]["id"];

export function sheetSpell(id: AirSpellId): SheetAbility {
  const spell = airSpells.find((entry) => entry.id === id);
  if (!spell) throw new Error("Unknown Air spell " + id);
  return {
    name: spell.name,
    type: spell.actionType,
    detail: spell.tier + " mana",
    body: spell.card,
    supplement: "supplement" in spell ? spell.supplement : undefined,
  };
}
