import { Link } from "react-router-dom";
import Modifier from "../../../components/Modifier";
import ToolTip from "../../../components/ToolTip";
import dragons from "../../bestiary/monsters/dragons";
import humanoids from "../../bestiary/monsters/humanoids";
import { bossMonster } from "../../bestiary/traits";
import type { MonsterDefinition } from "../../bestiary/types";
import { dragonHP } from "./encounters";

export const jailedKobolds = {
  id: "suncrest.jailed-kobolds",
  kind: "monster",
  name: "Jailed Kobolds",
  size: "Small",
  types: ["Humanoid"],
  tier: 1,
  threat: "Minion",
  hp: 2,
  guard: 12,
  spirit: 10,
  pb: 2,
  melee: { id: "strike.melee", amount: 1, damageType: "physical" },
  traits: [
    {
      id: "trait.one-turn-one-act",
      name: "One Turn, One Act",
      description:
        "All four act on one shared turn. Each can use either an action or a maneuver, not both.",
    },
    {
      id: "trait.easy-to-kill",
      name: "Easy to Kill",
      description: (
        <>
          Any damage below a minion’s maximum HP makes it{" "}
          <ToolTip preset="shaken" />. Any further damage kills a shaken minion.
        </>
      ),
    },
    {
      id: "trait.overkill",
      name: "Overkill",
      description:
        "Excess damage from a single-target attack that kills a minion carries to another minion of the group in the same zone, repeating if enough damage remains.",
    },
    {
      id: "trait.group-attack",
      name: "Group Attack",
      description: (
        <>
          Minions in the same zone can{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          a single target with one{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>
          . Multiply base damage by the number of attacking minions.
        </>
      ),
    },
  ],
} as const satisfies MonsterDefinition;

export const flameDrake = dragons.find(
  (entry) => entry.anchor === "flame-drake",
)!.primary;

export const guard = {
  id: "suncrest.kobold-guard",
  kind: "monster",
  name: "Kobold Guard",
  size: "Small",
  types: ["Humanoid"],
  tier: 1,
  threat: "Standard",
  role: "Skirmisher",
  hp: 10,
  guard: 12,
  spirit: 10,
  pb: 2,
  melee: { id: "strike.melee", amount: 4, damageType: "physical" },
  traits: [
    {
      id: "trait.pack-tactics",
      name: "Pack Tactics",
      description: (
        <>
          The guard gains <Modifier type="f" count="1" /> on attack rolls
          against creatures{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          to an ally.
        </>
      ),
    },
  ],
} as const satisfies MonsterDefinition;

const priest = humanoids.find(
  (entry) => entry.anchor === "dark-priest",
)!.primary;
export const cultist = {
  ...priest,
  id: "suncrest.kobold-cultist",
  name: "Kobold Cultist",
  size: "Small",
} as const satisfies MonsterDefinition;

const young = dragons.find(
  (entry) => entry.anchor === "young-umbral-dragon",
)!.primary;

// Keep the young dragon's defenses, movement, vision and Shadow Lurk.
export const dragon = {
  ...young,
  id: "suncrest.young-umbral-dragon",
  hp: dragonHP[1].hp,
  threat: "Boss",
  melee: { ...young.melee, amount: 6 },
  traits: [
    bossMonster,
    young.traits.find((t) => t.id === "trait.light-vulnerability")!,
  ],
  actions: [
    {
      ...young.actions.find((a) => a.id === "action.shadow-breath")!,
      damage: "5 necrotic damage",
      effect: (
        <>
          Available once per scene;{" "}
          <Link
            className="internal-link"
            to="/abilities-and-keywords#rules/keywords/recharge"
          >
            regain one use
          </Link>{" "}
          when the dragon becomes <ToolTip preset="shaken" />, at most once per
          scene.
        </>
      ),
    },
  ],
  maneuvers: [
    {
      ...young.maneuvers.find((a) => a.id === "maneuver.create-darkness")!,
      effect:
        "Extinguish ordinary flames in the targeted zone and fill it with ordinary darkness. The zone can be illuminated normally.",
    },
  ],
  bossActions: [
    {
      id: "boss-action.frightening-roar",
      round: "1",
      name: "Frightening Roar",
      keywords: "range",
      target: "All enemies",
      defense: "Spirit",
      critical: (
        <>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (overcome ends)
        </>
      ),
      success: "hindered (next turn ends)",
      effect: (
        <>
          The dragon becomes{" "}
          <Link className="internal-link" to="/rules/combat#hidden">
            hidden
          </Link>{" "}
          (it begins in the dim rear zone).
        </>
      ),
    },
    {
      id: "boss-action.grasping-shadows",
      round: "3",
      name: "Grasping Shadows",
      keywords: "magical, range",
      target: "1 zone within 2 zones",
      duration: "Scene ends",
      attackRoll: true,
      effect: (
        <>
          The target becomes a{" "}
          <Link
            className="internal-link"
            to="/rules/combat#rules/types-of-zones/dangerous-zone"
          >
            dangerous zone
          </Link>{" "}
          (2 necrotic damage on first entering or starting a turn there). When a
          creature takes this damage, the dragon can attack that creature’s
          Spirit. <b>Success:</b>{" "}
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends).
        </>
      ),
    },
    {
      id: "boss-action.umbral-veil",
      round: "5",
      name: "Umbral Veil",
      keywords: "magical",
      effect: (
        <>
          The dragon becomes{" "}
          <Link className="internal-link" to="/rules/combat#rules/invisibility">
            invisible
          </Link>{" "}
          (next turn ends).
        </>
      ),
    },
  ],
} as const satisfies MonsterDefinition;
