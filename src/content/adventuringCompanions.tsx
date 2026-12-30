import { Link } from "react-router-dom";
import ToolTip from "../components/ToolTip";
import type { MonsterDefinition } from "./bestiary/types";
import type { Role } from "./monsterCreation";

export type AdventuringCompanion = Omit<
  MonsterDefinition,
  "kind" | "threat" | "role"
> & {
  readonly kind: "companion";
  readonly role: Role;
};

export const deara = {
  id: "deara",
  kind: "companion",
  name: "Deara",
  size: "Medium",
  types: ["Humanoid"],
  tier: 1,
  role: "Support",
  hp: 10,
  guard: 11,
  spirit: 11,
  pb: 2,
  melee: { id: "strike.melee", amount: 3, damageType: "physical" },
  actions: [
    {
      id: "action.destructive-ray",
      name: "Destructive Ray",
      keywords: "magical, range",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      damage: "2 unholy damage",
      critical: (
        <>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          unholy damage
        </>
      ),
    },
  ],
  maneuvers: [
    {
      id: "maneuver.quick-heal",
      name: "Quick Heal",
      frequency: "Once per scene",
      keywords: "magical, range",
      target: "1 creature within 1 zone",
      effect: (
        <>
          The target may spend a{" "}
          <Link className="internal-link" to="/rules/combat#rules/recoveries">
            recovery
          </Link>{" "}
          to <ToolTip preset="heal" /> 8 HP instead of the usual{" "}
          <ToolTip preset="shakenVal" />.
        </>
      ),
    },
  ],
} as const satisfies AdventuringCompanion;
