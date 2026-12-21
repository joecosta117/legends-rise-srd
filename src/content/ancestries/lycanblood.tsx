import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import fortune from "../../assets/fortune-icon-v2.png";
import type { Ancestry } from "./types";

export const lycanblood = {
  id: "ancestry.lycanblood",
  anchor: "lycanblood",
  name: "Lycanblood",
  description: (
    <p>
      Children of lycanthropes often possess minor powers of their cursed
      parents, including animalistic traits. There are many types of
      lycanthropes from werewolves to wererats, so consider what your heritage
      manifests.
    </p>
  ),
  size: "Small or medium",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.lycanblood.supernatural-predator",
      slot: "secondary",
      name: "Supernatural Predator",
      body: (
        <p>
          You gain{" "}
          <b>
            +1 <img className="icon" src={fortune} alt="fortune icon" />
          </b>{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against <ToolTip preset="shaken" /> targets.
        </p>
      ),
    },
    {
      id: "ancestry.lycanblood.lycan-form",
      slot: "primary",
      card: {
        name: "Lycan Form",
        actType: "Maneuver",
        descriptor:
          "Your body transforms into an animalistic hybrid form that makes you stronger than normal.",
        frequency: "Encounter",
        keywords: "Magical",
        duration: "Scene ends",
        effect: (
          <span>
            You gain <ToolTip preset="regen" /> equal to your tier while{" "}
            <ToolTip preset="shaken" />, your natural melee weapons deal 3
            physical damage, and <Modifier type="f" count="1" /> to{" "}
            <Link className="internal-link" to="/combat-abilities#overpower">
              overpower
            </Link>{" "}
            and any{" "}
            <Link className="internal-link" to="/rules/skills">
              skill rolls
            </Link>{" "}
            requiring athleticism.
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
