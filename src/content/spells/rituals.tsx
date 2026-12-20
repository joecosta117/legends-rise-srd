import { Link } from "react-router-dom";
import type { AbilityContent } from "../abilities";

interface Ritual {
  readonly id: `ritual.${string}`;
  readonly anchor: string;
  card: AbilityContent & {
    name: string;
    actType: "Ritual";
    cast: string;
    success: NonNullable<AbilityContent["success"]>;
    partial: NonNullable<AbilityContent["partial"]>;
    failure: NonNullable<AbilityContent["failure"]>;
  };
}

export const rituals = [
  {
    id: "ritual.create-sanctuary",
    anchor: "ritual-create-sanctuary",
    card: {
      name: "Create Sanctuary",
      actType: "Ritual",
      descriptor:
        "You create a castle, tower, or temple to serve as a home base.",
      keywords: "Magical",
      cast: "1 day",
      effect:
        "You construct a permanent castle, mansion, tower, temple, or any type of structure near you. You can determine if the structure has walls surrounding it or any other nearby structural features.",
      success: "Structure can be as large as a castle",
      partial: "Structure can be as large as a tower",
      failure:
        "Ritual fails, and you can't attempt this ritual again until after a safe rest",
    },
  },
  {
    id: "ritual.dimensional-travel",
    anchor: "ritual-dimensional-travel",
    card: {
      name: "Dimensional Travel",
      actType: "Ritual",
      descriptor:
        "As you all gather around, you teleport everyone across the world.",
      keywords: "Magical",
      cast: "10 minutes",
      target: "Any location within your realm",
      effect: (
        <span>
          You{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          a number of willing creatures up to your proficiency bonus, including
          yourself and creatures next to you.
        </span>
      ),
      success: "Teleportation works as intended",
      partial: "Teleport to a location near the intended target",
      failure:
        "Teleport to a random location within your realm, and you can't attempt this ritual again until after a safe rest",
    },
  },
  {
    id: "ritual.realm-shift",
    anchor: "ritual-realm-shift",
    card: {
      name: "Realm Shift",
      actType: "Ritual",
      descriptor: "You teleport yourself and allies to another realm.",
      keywords: "Magical",
      cast: "10 minutes",
      target: "Any location within another realm",
      effect: (
        <span>
          You{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          a number of willing creatures up to your proficiency bonus, including
          yourself and creatures next to you.
        </span>
      ),
      success: "Teleportation works as intended",
      partial: "Teleport to a location near the intended target",
      failure:
        "Teleport to a random location within a random realm, and you can't attempt this ritual again until after a safe rest",
    },
  },
  {
    id: "ritual.resurrect",
    anchor: "ritual-resurrect",
    card: {
      name: "Resurrect",
      actType: "Ritual",
      descriptor:
        "You bring someone back from death even if their body is lost.",
      keywords: "Magical",
      cast: "1 day",
      success: (
        <span>
          If the target is willing, they are resurrected fully rested with all
          their resources. Otherwise the target stays dead.
        </span>
      ),
      partial:
        "Same as a success, but the target returns with 1 hit point and all expendable resources depleted.",
      failure:
        "Ritual fails, you can't attempt this ritual again until after a safe rest, and you take a growing +1 misfortune on this ritual to resurrect the same target again.",
    },
  },
  {
    id: "ritual.wish",
    anchor: "ritual-wish",
    card: {
      name: "Wish",
      actType: "Ritual",
      descriptor: "You change the fabric of reality to your whims with a wish.",
      keywords: "Magical",
      cast: "1 day",
      success:
        "You make a wish that is granted with a complication, such as angering a god or taking riches from a criminal organization now mad at you. The GM determines how the wish is manifested and the nature of the complication. You also take a growing +1 misfortune to perform this ritual again.",
      partial:
        "Same as a success, but roll a 1d20. On a 10 or less, you can't perform this ritual again.",
      failure:
        "Ritual fails, you can't attempt this ritual again until after a safe rest, and you take a growing +1 misfortune to perform this ritual again.",
    },
  },
] as const satisfies readonly Ritual[];
