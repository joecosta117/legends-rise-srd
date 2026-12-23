import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const beasts = [
  {
    anchor: "giant-ape",
    description:
      "Giant apes are huge apes that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant apes will rush the heroes to use fist and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver. Giant apes use throw rock against distant heroes and
        overpower against seized heroes.
      </span>
    ),
    primary: {
      id: "monster.giant-ape",
      kind: "monster",
      name: "Giant Ape",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Beast"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      speeds: "climb 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.fist",
          name: "Fist",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.throw-rock",
          name: "Throw Rock",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "tyrannosaurus",
    description:
      "The king of dinosaurs, the tyrannosaurus is a gigantic predator. Some brave giant tribes tame tyrannosaurus as dangerous mounts.",
    tactics: (
      <span>
        Tyrannosaurus will rush the heroes to use bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.tyrannosaurus",
      kind: "monster",
      name: "Tyrannosaurus",
      hp: 72,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Beast"],
      tier: 1,
      threat: "Boss",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.bite",
          name: "Bite",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "6 physical damage",
          success: (
            <span>
              If the target is large or smaller, it gets swallowed by the
              tyrannosaurus. While swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. If a swallowed creature deals 4 or more damage on a
              single turn, the tyrannosaurus throws up the target. If the
              tyrannosaurus is reduced to 0 hit points, all swallowed creatures
              are released.
            </span>
          ),
        },
        {
          id: "action.tail",
          name: "Tail",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "6 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.tail-lash",
          attackRoll: true,
          name: "Tail Lash",
          trigger: "A creature enters the tyrannosaurus' zone",
          effect:
            "The tyrannosaurus can use tail against the triggering creature",
        },
      ],
      bossActions: [
        {
          id: "boss-action.tyrannosaurus-rampage",
          attackRoll: true,
          name: "Tyrannosaurus Rampage",
          round: "1",
          effect: <span>The tyrannosaurus can move twice then bite</span>,
        },
        {
          id: "boss-action.swinging-tail",
          attackRoll: true,
          name: "Swinging Tail",
          round: "3",
          target: "All enemies in the tyrannosaurus' zone",
          effect: "The tyrannosaurus can use tail against each target",
        },
        {
          id: "boss-action.enraged",
          name: "Enraged",
          round: "5",
          duration: "Scene ends",
          effect:
            "The tyrannosaurus gains +1 fortune to all attack rolls and ends any negative effects on itself",
        },
      ],
    },
  },
  {
    anchor: "giant-shark",
    description:
      "Giant sharks are huge sharks that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant sharks will rush the heroes to use bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver. Giant sharks prioritize shaken heroes.
      </span>
    ),
    primary: {
      id: "monster.giant-shark",
      kind: "monster",
      name: "Giant Shark",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Beast"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      speeds: "land 0, swim 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: (
            <span>The giant shark can only breathe underwater.</span>
          ),
        },
        {
          id: "trait.predator",
          name: "Predator",
          description: (
            <span>
              The giant shark gains <Modifier type="f" count="1" /> to attack
              rolls against <ToolTip preset="shaken" />
              targets
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.bite",
          name: "Bite",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "giant-bear",
    description:
      "Giant bears are huge bears that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant bears will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver. Giant bears use bear charge to close the distance and
        prioritize seized targets.
      </span>
    ),
    primary: {
      id: "monster.giant-bear",
      kind: "monster",
      name: "Giant Bear",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Beast"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      speeds: "climb 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.mauler",
          name: "Mauler",
          description: (
            <span>
              The giant bear gains <Modifier type="f" count="1" /> to attack
              rolls against seized targets
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.bear-charge",
          attackRoll: true,
          name: "Bear Charge",
          effect: (
            <span>
              The giant bear uses{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              , but can move twice as part of their charge.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "giant-scorpion",
    description:
      "Giant scorpions are huge scorpions that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant scorpions will rush the heroes to use pincer or stinger and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.giant-scorpion",
      kind: "monster",
      name: "Giant Scorpion",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.pincer",
          name: "Pincer",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.stinger",
          name: "Stinger",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "giant-spider",
    description:
      "Giant spiders are huge spiders that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant spiders will rush the heroes to use mandibles or web area and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.giant-spider",
      kind: "monster",
      name: "Giant Spider",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      speeds: "climb 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.mandible",
          name: "Mandible",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.web-area",
          name: "Web Area",
          target: <span>1d4+1 enemies within the giant spider's zone</span>,
          defense: "Guard",
          critical: "seized (overcome ends)",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "giant-snake",
    description:
      "Giant snakes are huge snakes that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant snakes will rush the heroes to use bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.giant-snake",
      kind: "monster",
      name: "Giant Snake",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.bite",
          name: "Bite",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "lion",
    description:
      "Lions are majestic large cats that are sometimes tamed by humanoids.",
    tactics: (
      <span>
        Lions will rush the heroes to use pounce and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.lion",
      kind: "monster",
      name: "Lion",
      hp: 6,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Minor",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.pounce",
          name: "Pounce",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "giant-wolf",
    description:
      "Giant wolves are huge wolves that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant wolves will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver. Giant wolves focus their attacks on heroes engaged
        with their allies.
      </span>
    ),
    primary: {
      id: "monster.giant-wolf",
      kind: "monster",
      name: "Giant Wolf",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        {
          id: "trait.pack-tactics",
          name: "Pack Tactics",
          description:
            "The giant wolf gains +1 fortune on attack rolls against creatures engaged to an ally",
        },
      ],
    },
  },
  {
    anchor: "giant-octopus",
    description:
      "Giant octopuses are huge octopuses that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant octopuses will rush the heroes to use tentacle and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.giant-octopus",
      kind: "monster",
      name: "Giant Octopus",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      speeds: "land 0, swim 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: (
            <span>The giant octopus can only breathe underwater.</span>
          ),
        },
      ],
      actions: [
        {
          id: "action.tentacle",
          name: "Tentacle",
          keywords: "weapon",
          target: <span>1 creature within the octopus' zone</span>,
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "velociraptor",
    description: "Velociraptors are smaller dinosaurs that hunt in packs.",
    tactics: (
      <span>
        Velociraptors will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver. Velociraptors focus their attacks on heroes engaged
        with their allies.
      </span>
    ),
    primary: {
      id: "monster.velociraptor",
      kind: "monster",
      name: "Velociraptor",
      hp: 5,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Beast"],
      tier: 1,
      threat: "Minor",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.pack-tactics",
          name: "Pack Tactics",
          description:
            "The velociraptor gains +1 fortune on attack rolls against creatures engaged to an ally",
        },
      ],
    },
  },
  {
    anchor: "giant-crab",
    description:
      "Giant crabs are huge crabs that like other giant beasts were believed to have been created by magical experiments in ages past.",
    tactics: (
      <span>
        Giant crabs will rush the heroes to use pincer and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.giant-crab",
      kind: "monster",
      name: "Giant Crab",
      hp: 12,
      guard: 14,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Beast"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      speeds: "swim 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: <span>The giant crab can breathe underwater.</span>,
        },
      ],
      actions: [
        {
          id: "action.pincer",
          name: "Pincer",
          keywords: "melee, weapon",
          target: <span>1 engaged creature</span>,
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default beasts;
