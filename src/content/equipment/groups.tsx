import { Link } from "react-router-dom";
import type { WeaponGroup } from "./types";
export const groups = [
  {
    id: "item.groups.axes",
    name: "Axes",
    examples: "Throwing Axe, Greataxe, Handaxe",
    critical: (
      <>
        target takes 1{" "}
        <Link className="internal-link" to="/rules/combat#ongoing-damage">
          ongoing
        </Link>{" "}
        physical damage per your tier
      </>
    ),
  },
  {
    id: "item.groups.bombs",
    name: "Bombs",
    examples: "Bomb, Hand Cannon, Grenade",
    critical:
      "1d4 other creatures (your choice) within target's zone take 1 physical damage per your tier",
  },
  {
    id: "item.groups.bows",
    name: "Bows",
    examples: "Composite Bow, Longbow, Shortbow",
    critical: "target's speed is halved (next turn ends)",
  },
  {
    id: "item.groups.blades",
    name: "Blades",
    examples: "Daggers, Greatsword, Scimitar",
    damagePerTier: 1,
  },
  {
    id: "item.groups.clubs",
    name: "Clubs",
    examples: "Club, Morningstar, Staff",
    critical: "target can't use reactions (next turn ends)",
  },
  {
    id: "item.groups.flails",
    name: "Flails",
    examples: "Flail, Heavy Flail, Whip",
    critical: (
      <>
        target falls{" "}
        <Link className="internal-link" to="/conditions#prone">
          prone
        </Link>
      </>
    ),
  },
  {
    id: "item.groups.hammers",
    name: "Hammers",
    examples: "Hammer, Maul, Throwing Hammer",
    critical: "target is pushed up to 1 zone",
  },
  {
    id: "item.groups.polearms",
    name: "Polearms",
    examples: "Javelin, Spear, Staff",
    critical: (
      <>
        target is{" "}
        <Link className="internal-link" to="/conditions#hindered">
          hindered
        </Link>{" "}
        (next turn ends)
      </>
    ),
  },
  {
    id: "item.groups.reloaders",
    name: "Reloaders",
    examples: "Blunderbuss, Crossbow, Musket",
    critical: (
      <>
        target is{" "}
        <Link className="internal-link" to="/conditions#vulnerable">
          vulnerable
        </Link>{" "}
        (next turn ends)
      </>
    ),
  },
  {
    id: "item.groups.repeaters",
    name: "Repeaters",
    examples: "Repeater Crossbow, Pepperbox Pistol, Volley Bow",
    critical: "target can't use reactions (next turn ends)",
  },
  {
    id: "item.groups.unarmed",
    name: "Unarmed",
    examples: "Claw, Foot, Fist",
    critical: (
      <>
        target is{" "}
        <Link className="internal-link" to="/conditions#dazed">
          dazed
        </Link>{" "}
        (next turn ends)
      </>
    ),
  },
] as const satisfies readonly WeaponGroup[];
