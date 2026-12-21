import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { FightingStyle } from "./types";

export const twoWeapons = {
  id: "style.two-weapons",
  name: "Two Weapons",
  description: "You prefer to wield two weapons to devastating effect.",
  techniques: [
    {
      id: "technique.two-weapons.dual-attack",
      attackRoll: true,
      card: {
        name: "Dual Attack",
        actType: "Action",
        descriptor:
          "As your first weapon slices your foe, you follow up with your second weapon.",
        frequency: "At-will",
        requirement: "You’re wielding a weapon in each hand",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with each weapon at <Modifier type="mf" count="1" /> against the
            same target
          </span>
        ),
      },
    },
    {
      id: "technique.two-weapons.offhand-attack",
      attackRoll: true,
      card: {
        name: "Offhand Attack",
        actType: "Maneuver",
        descriptor: "You attempt a lighter followup attack.",
        frequency: "At-will",
        requirement: "You’re wielding a weapon in each hand",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , but treat the result of your{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            as one result lower
          </span>
        ),
      },
    },
    {
      id: "technique.two-weapons.twin-charge",
      attackRoll: true,
      card: {
        name: "Twin Charge",
        actType: "Action",
        descriptor:
          "You rush forward then unleash a flurry of attacks with your two weapons.",
        frequency: "At-will",
        requirement: "You’re wielding a weapon in each hand",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#charge">
              Charge
            </Link>{" "}
            to{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with each weapon at <Modifier type="mf" count="1" /> against the
            same target
          </span>
        ),
      },
    },
    {
      id: "technique.two-weapons.twin-flurry",
      attackRoll: true,
      card: {
        name: "Twin Flurry",
        actType: "Action",
        descriptor:
          "You unleash an onslaught of attacks from your twin weapons at nearby enemies.",
        frequency: "At-will",
        target: (
          <span>
            1d4+1{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            enemies
          </span>
        ),
        requirement: "You’re wielding a weapon in each hand",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            each target, but treat each{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            as one result lower
          </span>
        ),
      },
    },
    {
      id: "technique.two-weapons.twin-parry",
      card: {
        name: "Twin Parry",
        actType: "Reaction",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            made against your Guard
          </span>
        ),
        frequency: "At-will",
        requirement: "You’re wielding a weapon in each hand",
        descriptor:
          "As your foe attacks you, you bring up your dual weapons to deflect.",
        effect: "Triggering attack roll against only you takes +1 misfortune",
      },
    },
  ],
} as const satisfies FightingStyle;
