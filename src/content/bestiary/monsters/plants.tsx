import { Link } from "react-router-dom";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const plants = [
  {
    anchor: "rot-sapling",
    description:
      "Rot saplings are small sentient plant creatures animated by dark magic to hate the living.",
    tactics: (
      <span>
        Rot saplings prefer to fight near heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.rot-sapling",
      kind: "monster",
      name: "Rot Sapling",
      hp: 2,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Plant"],
      tier: 1,
      threat: "Minion",
      resistances: "necrotic",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 1, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 1,
        damageType: "physical",
        zones: 3,
      },
    },
  },
  {
    anchor: "rot-spawn",
    description:
      "Rot spawns are medium sized sentient plant creatures animated by dark magic to hate the living.",
    tactics: (
      <span>
        Rot spawns prefer to fight near heroes to use grasping scratch, and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.rot-spawn",
      kind: "monster",
      name: "Rot Spawn",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Plant"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      resistances: "necrotic",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.rotting-aura",
          attackRoll: true,
          name: "Rotting Aura",
          description: (
            <span>
              Once per turn, when an enemy becomes engaged to the rot spawn or
              starts their turn engaged to it, the rot spawn makes an attack
              roll against that enemy's Guard. On a success or higher, the enemy
              is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.grasping-scratch",
          name: "Grasping Scratch",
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
      ],
    },
  },
  {
    anchor: "rot-needler",
    description:
      "Rot needlers are medium sized sentient plant creatures animated by dark magic to hate the living that shoot barbed needles at foes.",
    tactics: (
      <span>
        Rot needlers prefer to fight afar from heroes to use bleeding needle.
      </span>
    ),
    primary: {
      id: "monster.rot-needler",
      kind: "monster",
      name: "Rot Needler",
      hp: 8,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Plant"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      resistances: "necrotic",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.bleeding-needle",
          name: "Bleeding Needle",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 physical damage",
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
    anchor: "rot-tree",
    description:
      "Rot trees are large sentient trees animated by dark magic to hate the living. Rot trees are usually the source of the rot curse, and create rot saplings.",
    tactics: (
      <span>
        Rot trees move slowly but prefer to be near heroes to use grasping vine
        followed by rot curse. If they don't have anyone seized, they use create
        sapling.
      </span>
    ),
    primary: {
      id: "monster.rot-tree",
      kind: "monster",
      name: "Rot Tree",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Plant"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      resistances: "necrotic",
      weaknesses: "fire",
      speeds: "land 0",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.grasping-vine",
          name: "Grasping Vine",
          keywords: "range, weapon",
          target: <span>1 creature within 1 zone</span>,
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
      maneuvers: [
        {
          id: "maneuver.rot-curse",
          name: "Rot Curse",
          keywords: "magical",
          defense: "Spirit",
          target: "1 creature seized by the rot tree",
          critical: (
            <span>
              The rot tree controls the target's turns (overcome ends)
            </span>
          ),
          success: <span>The rot tree controls the target's next turn</span>,
        },
        {
          id: "maneuver.create-sapling",
          name: "Create Sapling",
          keywords: "magical, range",
          effect:
            "The rot tree creates up to 2 rot saplings within 1 zone, to a maximum of 4 active rot saplings created by this rot tree.",
        },
      ],
    },
  },
  {
    anchor: "dryad",
    description:
      "Dryads are faerie guardians of trees and those that dwell in wooded areas. Dryads prefer to convince intruders to leave or not harm their trees, but will resort to violence if necessary.",
    tactics: (
      <span>
        Dryads prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , and use tree stride as a maneuver to keep their distance.
      </span>
    ),
    primary: {
      id: "monster.dryad",
      kind: "monster",
      name: "Dryad",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Faerie", "Plant"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      maneuvers: [
        {
          id: "maneuver.tree-stride",
          name: "Tree Stride",
          keywords: "magical, range",
          target: "1 tree within 1 zone",
          effect: (
            <span>
              Dryad{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              next to the targeted tree
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "dryad-queen",
    description:
      "Dryads are faerie guardians of trees and those that dwell in wooded areas. Dryads prefer to convince intruders to leave or not harm their trees, but will resort to violence if necessary. Dryad queens rule a grove of other dryads.",
    tactics: (
      <span>
        Dryad queens prefer to fight near heroes to use branch and keep them in
        range of their dryad's beauty, and use tree stride as a maneuver to keep
        their distance.
      </span>
    ),
    primary: {
      id: "monster.dryad-queen",
      kind: "monster",
      name: "Dryad Queen",
      hp: 60,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Faerie", "Plant"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 5, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.dryads-beauty",
          attackRoll: true,
          name: "Dryad's Beauty",
          description: (
            <span>
              Once per turn, when an enemy enters or starts their turn in the
              dryad queen's zone, the dryad queen makes an attack roll against
              their Spirit. On a success or higher, the creature can't use
              hostile abilities against the dryad queen (next turn ends).
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.branch",
          name: "Branch",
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
          damage: "5 physical damage",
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
          id: "action.leaf",
          name: "Leaf",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.tree-stride",
          name: "Tree Stride",
          keywords: "magical, range",
          target: "1 tree within 1 zone",
          effect: (
            <span>
              The dryad queen{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              next to the targeted tree
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.overgrowth",
          attackRoll: true,
          name: "Overgrowth",
          keywords: "magical, range",
          round: "1",
          target: "1 zone within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>
              , and when an enemy enters or starts their turn in the zone, the
              dryad queen makes an attack roll against the enemy's Guard. On a
              success or higher, the target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
        {
          id: "boss-action.assist-your-queen",
          name: "Assist Your Queen!",
          keywords: "magical, range",
          round: "3",
          effect: "Dryad queen summons a dryad within 1 zone",
        },
        {
          id: "boss-action.you-serve-me-now",
          name: "You Serve Me Now",
          keywords: "magical, range",
          round: "5",
          target: "1 creature within 2 zones",
          defense: "Spirit",
          critical:
            "Target becomes controlled by the dryad queen (overcome ends)",
          success:
            "Target becomes controlled by the dryad queen (next turn ends)",
        },
      ],
    },
  },
  {
    anchor: "woodlord",
    description:
      "Woodlords are large tree like guardians of forests. They are rare as their kind takes centuries to grow from awakened trees. Woodlords avoid violence unless provoked or their land is threatened, especially by fire",
    tactics: (
      <span>
        Woodlords prefer to be near heroes to use slam and uproot. They also use
        awaken tree if they need help.
      </span>
    ),
    primary: {
      id: "monster.woodlord",
      kind: "monster",
      name: "Woodlord",
      hp: 60,
      guard: 16,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Plant"],
      tier: 2,
      threat: "Major",
      role: "Tank",
      weaknesses: "fire",
      traits: [majorMonster],
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.slam",
          name: "Slam",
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
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.awaken-tree",
          name: "Awaken Tree",
          keywords: "magical, range, recharge",
          target: <span>1 tree within 2 zones</span>,
          effect:
            "The targeted tree becomes an awakened tree that is friendly to the woodlord and listens to the woodlord's commands",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.uproot",
          name: "Uproot",
          defense: "Guard",
          target: "1d4+1 enemies in the woodlord's zone",
          critical: <span>Same as a success, and 2 physical damage</span>,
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
    anchor: "awakened-tree",
    description:
      "Awakened trees are large trees given life by magic, usually by woodlords. After centuries, they eventually become woodlords.",
    tactics: (
      <span>
        Awakened trees prefer to be near heroes to use slam and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.awakened-tree",
      kind: "monster",
      name: "Awakened Tree",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Plant"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.slam",
          name: "Slam",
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
          damage: "8 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.throw-rock",
          name: "Throw Rock",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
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
    anchor: "rot-woodlord",
    description:
      "Rot woodlords are large tree like guardians of forests that have been corrupted by the rot curse. Filled with hatred for the living, these corrupted trees seek to eradicate any newcomer to their woods. Over time, a rot woodlord's woods become corrupted as well and transform into an area of great evil.",
    tactics: (
      <span>
        Rot woodlords prefer to be near heroes to use rotting slam and uproot.
        They also use awaken tree if they need help.
      </span>
    ),
    primary: {
      id: "monster.rot-woodlord",
      kind: "monster",
      name: "Rot Woodlord",
      hp: 156,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Plant"],
      tier: 2,
      threat: "Boss",
      role: "Disabler",
      resistances: "necrotic",
      weaknesses: "fire",
      traits: [bossMonster],
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 8,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.rotting-slam",
          name: "Rotting Slam",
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
          damage: "10 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.awaken-tree",
          name: "Awaken Tree",
          keywords: "magical, range, recharge",
          target: <span>1 tree within 2 zones</span>,
          effect:
            "The targeted tree becomes an awakened tree that is friendly to the rot woodlord and listens to the rot woodlord's commands",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.uproot",
          name: "Uproot",
          defense: "Guard",
          target: "1d4+1 enemies in the rot woodlord's zone",
          critical: <span>Same as a success, and 4 physical damage</span>,
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.summon-the-rot",
          name: "Summon the Rot",
          round: "1",
          keywords: "magical, range",
          effect:
            "The rot woodlord summons 5 rot spawn minions (see below statblock) within 2 zones",
        },
        {
          id: "boss-action.rot-aura",
          attackRoll: true,
          name: "Rot Aura",
          round: "3",
          keywords: "aura, magical",
          duration: "Scene ends",
          effect: (
            <span>
              Once per turn, when an enemy enters or starts their turn in the
              rot woodlord's zone, the rot woodlord makes an attack roll against
              their Spirit. On a success or higher, the enemy is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends), or instead takes 4 necrotic damage if they were
              already hindered before the attack.
            </span>
          ),
        },
        {
          id: "boss-action.animate-roots",
          name: "Animate Roots",
          round: "5",
          keywords: "aura, magical",
          duration: "Scene ends",
          effect: (
            <span>
              The rot woodlord's zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              for enemies. When the rot woodlord makes an attack roll from rot
              aura, the target is also{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends) on a success or higher.
            </span>
          ),
        },
      ],
    },
    additional: [
      {
        id: "monster.rot-woodlord.rot-spawn-minion",
        kind: "monster",
        name: "Rot Spawn Minion",
        hp: 4,
        guard: 14,
        spirit: 12,
        pb: 4,
        size: "Medium",
        types: ["Plant"],
        tier: 2,
        threat: "Minion",
        resistances: "necrotic",
        weaknesses: "fire",
        melee: { id: "strike.melee", amount: 2, damageType: "physical" },
        traits: [
          {
            id: "trait.grasping-vines",
            name: "Grasping Vines",
            description: (
              <span>
                When a group of rot spawn minions gets a success or higher on a
                strike, the target is seized (overcome ends) by the
                participating rot spawn minions.
              </span>
            ),
          },
        ],
      },
    ],
  },
  {
    anchor: "green-man",
    description:
      "Green men are mythical humanoid plant creatures from the green realm that often rule as kings of their domain. Their presence is sometimes worshipped by mortals while others fear the green men as they can transform mortals into plants when angered.",
    tactics: (
      <span>
        Green men prefer to be near heroes to expose them to green aura. They
        use vine and quick vine to seize enemies, and vine lash to pull enemies
        closer when available.
      </span>
    ),
    primary: {
      id: "monster.green-man",
      kind: "monster",
      name: "Green Man",
      hp: 108,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Medium",
      types: ["Faerie", "Plant"],
      tier: 3,
      threat: "Major",
      role: "Bruiser",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        majorMonster,
        {
          id: "trait.green-aura",
          attackRoll: true,
          name: "Green Aura",
          description: (
            <span>
              Once per turn, when a non-plant enemy enters or starts their turn
              in the green man's zone, the green man makes an attack roll
              against their Spirit. On a success, the target becomes{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends), or dazed (overcome ends) on a critical success.
              If the target is already dazed by this trait, then on a success or
              higher, the target instead permanently becomes an inanimate plant
              and can't act. The green man can reverse the transformation, as
              can applying sap from that green man to the plant or using magic
              capable of removing a tier 3 curse.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.vine",
          name: "Vine",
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
          damage: "12 physical damage",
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
          id: "action.vine-lash",
          name: "Vine Lash",
          keywords: "magical, range, recharge",
          target: <span>All enemies within 1 zone</span>,
          defense: "Guard",
          damage: "9 physical",
          success: "Target is pulled to become engaged to the green man",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.quick-vine",
          attackRoll: true,
          name: "Quick Vine",
          effect:
            "The green man can use vine, but treats the attack roll as one result lower",
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default plants;
