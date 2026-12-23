import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const elementals = [
  {
    anchor: "elemental-sprite",
    description:
      "Elemental sprites are the most basic of elemental creatures and resemble small humanoids with wings.",
    tactics: (
      <span>
        Elemental sprites like to fight in groups by using their flight to avoid
        too much harm. Each turn, a sprite will use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or spew elements if available.
      </span>
    ),
    primary: {
      id: "monster.elemental-sprite",
      kind: "monster",
      name: "Elemental Sprite",
      hp: 5,
      guard: 12,
      spirit: 10,
      speeds: "fly 1",
      pb: 2,
      size: "Tiny",
      types: ["Elemental"],
      tier: 1,
      threat: "Minor",
      role: "Skirmisher",
      melee: {
        id: "strike.melee",
        text: "3 physical (earth, water), fire (fire), lightning (air), or cold (ice)",
      },
      traits: [
        {
          id: "trait.elemental-type",
          name: "Elemental Type",
          description:
            "Each elemental sprite comes from one of the five elemental realms: air (lightning, fire), earth (physical), fire (fire, cold), ice (cold, fire), or water (fire, cold). The elemental sprite has resistance to their realm's first listed damage type and weakness to the second listed damage type, if any. Water elemental sprites also gain a swim speed 1 and can breathe underwater",
        },
      ],
      actions: [
        {
          id: "action.spew-elements",
          name: "Spew Elements",
          target: "1d4+1 enemies within the sprite's zone",
          keywords: "recharge",
          defense: "Guard",
          damage:
            "2 physical (earth, water), fire (fire), lightning (air), or cold (ice) damage",
        },
      ],
    },
  },
  {
    anchor: "air-elemental",
    description:
      "Air elementals are powerful creatures from the air realm that resemble vaguely humanoid shaped swirling wind.",
    tactics: (
      <span>
        Air elementals like to fight far from heroes by using electrical zap to
        hurt multiple heroes.
      </span>
    ),
    primary: {
      id: "monster.air-elemental",
      kind: "monster",
      name: "Air Elemental",
      hp: 8,
      guard: 12,
      spirit: 10,
      speeds: "fly 1",
      pb: 2,
      size: "Large",
      types: ["Elemental"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      resistances: "lightning",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "lightning",
        zones: 3,
      },
      actions: [
        {
          id: "action.electrical-zap",
          name: "Electrical Zap",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 lightning damage",
          success:
            "Lightning leaps out at another enemy within the target's zone dealing 2 lightning damage",
        },
      ],
    },
  },
  {
    anchor: "earth-elemental",
    description:
      "Earth elementals are powerful creatures from the earth realm that resemble vaguely humanoid shaped rocks.",
    tactics: (
      <span>
        Earth elementals like to fight near heroes by using slam followed up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.earth-elemental",
      kind: "monster",
      name: "Earth Elemental",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Elemental"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      resistances: "physical",
      speeds: "burrow 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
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
    anchor: "fire-elemental",
    description:
      "Fire elementals are powerful creatures from the fire realm that resemble vaguely humanoid shaped fire.",
    tactics: (
      <span>
        Fire elementals like to fight near heroes by using slam followed up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.fire-elemental",
      kind: "monster",
      name: "Fire Elemental",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Elemental"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 4, damageType: "fire" },
      ranged: { id: "strike.ranged", amount: 3, damageType: "fire", zones: 3 },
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
          damage: "4 fire damage",
          success: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ice-elemental",
    description:
      "Ice elementals are powerful creatures from the ice realm that resemble vaguely humanoid shaped ice.",
    tactics: (
      <span>
        Ice elementals like to fight near heroes by using slam followed up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        . They use hurl ice against distant heroes.
      </span>
    ),
    primary: {
      id: "monster.ice-elemental",
      kind: "monster",
      name: "Ice Elemental",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Elemental"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 3, damageType: "cold" },
      ranged: { id: "strike.ranged", amount: 2, damageType: "cold", zones: 3 },
      traits: [
        {
          id: "trait.freezing-aura",
          name: "Freezing Aura",
          description: (
            <span>
              The elemental's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              for enemies.
            </span>
          ),
        },
      ],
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
          damage: "3 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.hurl-ice",
          name: "Hurl Ice",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 cold damage",
          success: "speed halved (next turn ends)",
        },
      ],
    },
  },
  {
    anchor: "water-elemental",
    description:
      "Water elementals are powerful creatures from the water realm that resemble vaguely humanoid shaped water.",
    tactics: (
      <span>
        Water elementals like to fight near heroes by using slam followed up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.water-elemental",
      kind: "monster",
      name: "Water Elemental",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Elemental"],
      tier: 1,
      speeds: "swim 1",
      threat: "Standard",
      role: "Bruiser",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "Elemental can breathe underwater",
        },
      ],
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
          damage: "4 physical damage",
          success: <span>Shoved within their zone</span>,
        },
      ],
    },
  },
  {
    anchor: "elemental-minion",
    description:
      "Elemental minions are elemental creatures and resemble large humanoids of their elemental realm.",
    tactics: (
      <span>
        Elemental minions like to fight in groups and use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or hurl element against groups of enemies in their zone.
      </span>
    ),
    primary: {
      id: "monster.elemental-minion",
      kind: "monster",
      name: "Elemental Minion",
      hp: 4,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Minion",
      melee: {
        id: "strike.melee",
        text: "2 physical (earth, water), fire (fire), lightning (air), or cold (ice)",
      },
      ranged: {
        id: "strike.ranged",
        text: "2 physical (earth, water), fire (fire), lightning (air), or cold (ice)",
      },
      traits: [
        {
          id: "trait.elemental-type",
          name: "Elemental Type",
          description:
            "Each elemental minion comes from one of the five elemental realms: air (lightning, fire), earth (physical), fire (fire, cold), ice (cold, fire), or water (fire, cold). The elemental minion has resistance to their realm's first listed damage type and weakness to the second listed damage type, if any. Air elemental minions have a fly speed 1, water elemental minions have a swim speed 1 and can breathe underwater, and earth elemental minions have a burrow speed 1.",
        },
      ],
      actions: [
        {
          id: "action.hurl-element",
          name: "Hurl Element",
          target: "1d4+1 enemies within the minion's zone",
          keywords: "recharge",
          defense: "Guard",
          damage:
            "2 physical (earth, water), fire (fire), lightning (air), or cold (ice) damage",
        },
      ],
    },
  },
  {
    anchor: "storm-elemental",
    description:
      "Storm elementals are powerful creatures from the air realm that resemble vaguely humanoid shaped thunderstorms and swirling air.",
    tactics: (
      <span>
        Storm elementals like to fight far from heroes by using electrocuting
        bolt or storm's vengeance if available.
      </span>
    ),
    primary: {
      id: "monster.storm-elemental",
      kind: "monster",
      name: "Storm Elemental",
      hp: 22,
      guard: 14,
      spirit: 12,
      speeds: "fly 1",
      pb: 4,
      size: "Huge",
      types: ["Elemental"],
      tier: 2,
      threat: "Standard",
      role: "Artillery",
      resistances: "lightning",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "lightning",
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
        },
        {
          id: "action.electrocuting-bolt",
          name: "Electrocuting Bolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "6 lightning damage",
          success:
            "Lightning leaps out at another enemy within the target's zone dealing 4 lightning damage",
        },
        {
          id: "action.storms-vengeance",
          name: "Storm's Vengeance",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "8 lightning damage",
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
    anchor: "earthquake-elemental",
    description:
      "Earthquake elementals are huge creatures from the earth realm that resemble vaguely humanoid shaped rocks.",
    tactics: (
      <span>
        Earthquake elementals like to fight near heroes by using slam followed
        up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.earthquake-elemental",
      kind: "monster",
      name: "Earthquake Elemental",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Elemental"],
      tier: 2,
      threat: "Standard",
      role: "Tank",
      resistances: "physical",
      speeds: "burrow 1",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.quake-aura",
          attackRoll: true,
          name: "Quake Aura",
          description: (
            <span>
              When an enemy enters the elemental's zone or starts their turn
              there, the elemental makes an attack roll against the creature's
              Guard. On a success, the creature falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          ),
        },
      ],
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
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              , or if they're already prone, then they become{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "inferno-elemental",
    description:
      "Inferno elementals are huge creatures from the fire realm that resemble vaguely humanoid shaped fire.",
    tactics: (
      <span>
        Inferno elementals like to fight near heroes by using slam followed up
        by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.inferno-elemental",
      kind: "monster",
      name: "Inferno Elemental",
      hp: 26,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Elemental"],
      tier: 2,
      threat: "Standard",
      role: "Skirmisher",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 8, damageType: "fire" },
      ranged: { id: "strike.ranged", amount: 6, damageType: "fire", zones: 3 },
      traits: [
        {
          id: "trait.explosive-flames",
          name: "Explosive Flames",
          description: (
            <span>
              When the inferno elemental takes damage, all enemies within the
              elemental's zone take 2 fire damage.
            </span>
          ),
        },
      ],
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
          damage: "8 fire damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "blizzard-elemental",
    description:
      "Blizzard elementals are huge creatures from the ice realm that resemble vaguely humanoid shaped ice.",
    tactics: (
      <span>
        Blizzard elementals like to fight near heroes by using slam followed up
        by create blizzard.
      </span>
    ),
    primary: {
      id: "monster.blizzard-elemental",
      kind: "monster",
      name: "Blizzard Elemental",
      hp: 26,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Elemental"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "cold" },
      ranged: { id: "strike.ranged", amount: 4, damageType: "cold", zones: 3 },
      traits: [
        {
          id: "trait.freezing-aura",
          name: "Freezing Aura",
          description: (
            <span>
              The elemental's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              for enemies.
            </span>
          ),
        },
      ],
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
          damage: "6 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.hurl-ice",
          name: "Hurl Ice",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 cold damage",
          success: "speed halved (next turn ends)",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.create-blizzard",
          name: "Create Blizzard",
          keywords: "magical, range",
          target: <span>1 zone within 3 zones</span>,
          duration: "Until the end of the elemental's next turn",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (2 cold damage)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "tsunami-elemental",
    description:
      "Tsunami elementals are huge creatures from the water realm that resemble vaguely humanoid shaped water.",
    tactics: (
      <span>
        Tsunami elementals like to fight near heroes by using slam or crashing
        undercurrent if available, and then followed up by{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.tsunami-elemental",
      kind: "monster",
      name: "Tsunami Elemental",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Elemental"],
      tier: 2,
      speeds: "swim 1",
      threat: "Standard",
      role: "Bruiser",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "Elemental can breathe underwater",
        },
      ],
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
          success: <span>Shoved within their zone</span>,
        },
        {
          id: "action.crashing-undercurrent",
          name: "Crashing Undercurrent",
          keywords: "magical, recharge",
          target: <span>All enemies within 1 zone</span>,
          defense: "Guard",
          damage: "4 physical damage",
          success: "Pulled to the elemental's zone",
        },
      ],
    },
  },
  {
    anchor: "greater-elemental-minion",
    description:
      "Greater elemental minions are elemental creatures and resemble huge humanoids of their elemental realm.",
    tactics: (
      <span>
        Greater elemental minions like to fight in groups and use melee strike
        or hurl element against groups of enemies in their zone.
      </span>
    ),
    primary: {
      id: "monster.greater-elemental-minion",
      kind: "monster",
      name: "Greater Elemental Minion",
      hp: 6,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Huge",
      types: ["Elemental"],
      tier: 3,
      threat: "Minion",
      melee: {
        id: "strike.melee",
        text: "3 physical (earth, water), fire (fire), lightning (air), or cold (ice)",
      },
      ranged: {
        id: "strike.ranged",
        text: "3 physical (earth, water), fire (fire), lightning (air), or cold (ice)",
      },
      traits: [
        {
          id: "trait.elemental-type",
          name: "Elemental Type",
          description:
            "Each elemental minion comes from one of the five elemental realms: air (lightning, fire), earth (physical), fire (fire, cold), ice (cold, fire), or water (fire, cold). The elemental minion has resistance to their realm's first listed damage type and weakness to the second listed damage type, if any. Air elemental minions have a fly speed 1, water elemental minions have a swim speed 1 and can breathe underwater, and earth elemental minions have a burrow speed 1.",
        },
        {
          id: "trait.elemental-aura",
          name: "Elemental Aura",
          description: (
            <span>
              The greater elemental minion's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (3 physical [earth, water], fire [fire], lightning [air], or cold
              [ice] damage) for enemies. If there are multiple greater elemental
              minions of the same elemental type in the same zone, then only one
              aura is present.{" "}
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hurl-element",
          name: "Hurl Element",
          target: "1d4+1 enemies within the minion's zone",
          keywords: "recharge",
          defense: "Guard",
          damage:
            "3 physical (earth, water), fire (fire), lightning (air), or cold (ice) damage",
        },
      ],
    },
  },
  {
    anchor: "air-genie",
    description:
      "Air genies are powerful nobles of the air realm that command lesser elementals and resemble humanoids with noble attire.",
    tactics: (
      <span>
        Air genies like to fight close to heroes by using lightning blades or
        lightning flurry if available. They can easily escape harm with
        lightning dash.
      </span>
    ),
    primary: {
      id: "monster.air-genie",
      kind: "monster",
      name: "Air Genie",
      hp: 52,
      guard: 13,
      spirit: 13,
      speeds: "fly 1",
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Major",
      role: "Skirmisher",
      resistances: "lightning",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 8, damageType: "lightning" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "lightning",
        zones: 3,
      },
      traits: [majorMonster],
      actions: [
        {
          id: "action.lightning-blades",
          name: "Lightning Blades",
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
          damage: "8 lightning damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              lightning damage
            </span>
          ),
        },
        {
          id: "action.lightning-flurry",
          name: "Lightning Flurry",
          keywords: "magical, recharge",
          target: <span>All enemies in the genie's zone</span>,
          defense: "Guard",
          damage: "6 lightning damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              lightning damage
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.lightning-dash",
          name: "Lightning Dash",
          keywords: "magical",
          effect: (
            <span>
              All enemies engaged to the air genie take 2 lightning damage, then
              the genie uses{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "earth-genie",
    description:
      "Earth genies are powerful nobles of the earth realm that command lesser elementals and resemble humanoids with noble attire.",
    tactics: (
      <span>
        Earth genies like to fight close to heroes by using hammer and create
        barriers through earth wall. Each turn the genie will use shake ground.
      </span>
    ),
    primary: {
      id: "monster.earth-genie",
      kind: "monster",
      name: "Earth Genie",
      hp: 52,
      guard: 12,
      spirit: 12,
      speeds: "burrow 1",
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Major",
      role: "Disabler",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [majorMonster],
      actions: [
        {
          id: "action.hammer",
          name: "Hammer",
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
        {
          id: "action.hurl-stone",
          name: "Hurl Stone",
          keywords: "magical, range",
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
        {
          id: "action.earth-wall",
          name: "Earth Wall",
          keywords: "magical, range",
          target: <span>1 zone border within 3 zones</span>,
          duration: "Scene ends",
          effect:
            "A stone wall forms at the targeted zone border breaking line of sight and being impassable. The wall has defenses of 12 and 10 hit points.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.shake-ground",
          name: "Shake Ground",
          keywords: "magical, range",
          target: "All enemies in 1 zone within 3 zones",
          defense: "Guard",
          critical: "Same as a success, and take 2 physical damage",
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
    anchor: "fire-genie",
    description:
      "Fire genies are powerful nobles of the fire realm that command lesser elementals and resemble humanoids with noble attire.",
    tactics: (
      <span>
        Fire genies like to fight far from heroes by using flaming orb or
        incinerating blast if available.
      </span>
    ),
    primary: {
      id: "monster.fire-genie",
      kind: "monster",
      name: "Fire Genie",
      hp: 44,
      guard: 12,
      spirit: 14,
      speeds: "fly 1",
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Major",
      role: "Artillery",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 6, damageType: "fire" },
      ranged: { id: "strike.ranged", amount: 6, damageType: "fire", zones: 3 },
      traits: [majorMonster],
      actions: [
        {
          id: "action.flaming-orb",
          name: "Flaming Orb",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "6 fire damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
        {
          id: "action.incinerating-blast",
          name: "Incinerating Blast",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "6 fire damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.intensify-burning",
          name: "Intensify Burning",
          keywords: "magical, range",
          trigger:
            "Fire genie sees a creature within 2 zones take ongoing fire damage",
          effect: "The triggering damage is doubled",
        },
      ],
    },
  },
  {
    anchor: "ice-genie",
    description:
      "Ice genies are powerful nobles of the ice realm that command lesser elementals and resemble humanoids with noble attire.",
    tactics: (
      <span>
        Ice genies like to fight near heroes by using frozen flail and use ice
        shield on itself or nearby allies.
      </span>
    ),
    primary: {
      id: "monster.ice-genie",
      kind: "monster",
      name: "Ice Genie",
      hp: 60,
      guard: 15,
      spirit: 13,
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Major",
      role: "Tank",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "cold" },
      ranged: { id: "strike.ranged", amount: 4, damageType: "cold", zones: 3 },
      traits: [majorMonster],
      actions: [
        {
          id: "action.frozen-flail",
          name: "Frozen Flail",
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
          damage: "6 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.freezing-ray",
          name: "Freezing Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.ice-shield",
          name: "Ice Shield",
          keywords: "magical, range",
          trigger: "Ice genie sees a creature within 1 zone take damage",
          effect: (
            <span>
              Creature gains 4{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              that can be used to reduce the triggering damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "water-genie",
    description:
      "Water genies are powerful nobles of the water realm that command lesser elementals and resemble humanoids with noble attire.",
    tactics: (
      <span>
        Water genies like to fight far from heroes by using aqua orb to heal
        others or great wave if available, and otherwise always use healing
        wave.
      </span>
    ),
    primary: {
      id: "monster.water-genie",
      kind: "monster",
      name: "Water Genie",
      hp: 52,
      guard: 12,
      spirit: 14,
      speeds: "swim 1",
      pb: 4,
      size: "Large",
      types: ["Elemental"],
      tier: 2,
      threat: "Major",
      role: "Support",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "Elemental can breathe underwater",
        },
        majorMonster,
      ],
      actions: [
        {
          id: "action.aqua-orb",
          name: "Aqua Orb",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              1 creature within 1 zone of the genie can{" "}
              <ToolTip preset="heal" /> 2
            </span>
          ),
        },
        {
          id: "action.great-wave",
          name: "Great Wave",
          keywords: "magical, range, recharge",
          target: <span>All enemies in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "6 physical damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.healing-wave",
          name: "Healing Wave",
          keywords: "magical, range",
          target: "1 willing creature within 2 zones",
          effect: (
            <span>
              Target is shoved up to 1 zone away and{" "}
              <ToolTip preset="heals" /> 2
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "fire-primordial",
    description:
      "The fire primordial is the ruler of the fire realm with only one such primordial existing at a time. If the current primordial dies, another primordial is eventually created by the realm to seize control. The current fire primordial is a colossal phoenix whose mere presence can create sweltering heat for miles.",
    tactics: (
      <span>
        The fire primordial likes to fight from afar by using scorching orb or
        inferno burst if available. When near death, the fire primordial will
        fly near the heroes to trigger explosive death.
      </span>
    ),
    primary: {
      id: "monster.fire-primordial",
      kind: "monster",
      name: "Fire Primordial",
      hp: 252,
      guard: 16,
      spirit: 14,
      speeds: "fly 2",
      pb: 6,
      size: "Colossal",
      types: ["Elemental"],
      tier: 3,
      threat: "Boss",
      role: "Artillery",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 15, damageType: "fire" },
      ranged: { id: "strike.ranged", amount: 15, damageType: "fire", zones: 3 },
      traits: [
        bossMonster,
        {
          id: "trait.explosive-death",
          attackRoll: true,
          name: "Explosive Death",
          description: (
            <span>
              When the fire primordial is reduced to 0 hit points, it explodes
              in flames. Make an attack roll against the Guard of each creature
              within 1 zone of the fire primordial, dealing 18 fire damage.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.scorching-orb",
          name: "Scorching Orb",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "15 fire damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
        {
          id: "action.inferno-burst",
          name: "Inferno Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "18 fire damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 fire damage) for the scene
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.rebirth",
          name: "Rebirth",
          keywords: "magical",
          trigger:
            "Fire primordial reduced to 0 hit points and explosive death happens",
          requirement:
            "The fire primordial hasn't used this ability in this scene",
          effect: (
            <span>
              Fire primordial <ToolTip preset="heals" /> 50
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.summon-elementals",
          name: "Summon Elementals",
          round: "1",
          keywords: "magical, range",
          effect:
            "Fire primordial conjures 6 greater elemental minions (fire) within 2 zones",
        },
        {
          id: "boss-action.set-the-world-ablaze",
          name: "Set the World Ablaze",
          round: "3",
          keywords: "magical, range",
          target: <span>All zones</span>,
          duration: "Scene ends",
          effect: (
            <span>
              All zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (6 fire damage)
            </span>
          ),
        },
        {
          id: "boss-action.consuming-flames",
          name: "Consuming Flames",
          round: "5",
          keywords: "magical",
          target: <span>All enemies</span>,
          duration: "Scene ends",
          effect: (
            <span>
              When an enemy takes fire damage from ongoing damage or a dangerous
              zone, the damage doubles.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "air-primordial",
    description:
      "The air primordial is the ruler of the air realm with only one such primordial existing at a time. If the current primordial dies, another primordial is eventually created by the realm to seize control. The current air primordial is a colossal dragon like creature comprised of swirling air whose mere presence can create terrible thunderstorms.",
    tactics: (
      <span>
        The air primordial likes to fight near the heroes to use entrapping rend
        to get heroes within range of the primordial's living tempest. The
        primordial will use tempest's pull when possible to pull all heroes into
        its zone and always uses cyclone as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.air-primordial",
      kind: "monster",
      name: "Air Primordial",
      hp: 288,
      guard: 16,
      spirit: 14,
      speeds: "fly 2",
      pb: 6,
      size: "Colossal",
      types: ["Elemental"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      resistances: "lightning",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 12,
        damageType: "lightning",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.living-tempest",
          name: "Living Tempest",
          description: (
            <span>
              Wind swirls around the air primordial's zone making it a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 physical damage). The primordial is immune to the effects of
              difficult and dangerous zones created by its own abilities.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.entrapping-rend",
          name: "Entrapping Rend",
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
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends), and pulled into the primordial's zone if they
              aren't already in that zone
            </span>
          ),
        },
        {
          id: "action.paralyzing-lightning",
          name: "Paralyzing Lightning",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "12 lightning damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.tempests-pull",
          name: "Tempest's Pull",
          keywords: "magical, range, recharge",
          target: <span>All enemies within 3 zones</span>,
          defense: "Guard",
          critical: (
            <span>
              Same as a success, and{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          success: <span>Target pulled into the primordial's zone</span>,
          partial: "Target pulled 1 zone closer to the primordial",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.cyclone",
          name: "Cyclone",
          keywords: "magical, range",
          target: "1 zone within 3 zones",
          duration: "Until the end of the primordial's next turn",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 physical damage)
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.storm-breath",
          name: "Storm Breath",
          round: "1",
          keywords: "magical, range",
          target: <span>All creatures in 3 connected zones</span>,
          defense: "Guard",
          damage: "15 lightning damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "boss-action.summon-elementals",
          name: "Summon Elementals",
          round: "3",
          keywords: "magical, range",
          effect:
            "Air primordial conjures 6 greater elemental minions (air) within 2 zones",
        },
        {
          id: "boss-action.greater-tempest",
          name: "Greater Tempest",
          round: "5",
          keywords: "magical",
          effect: (
            <span>
              The primordial's living tempest extends to affect all zones within
              2 zones of the primordial, and the primordial regains a use of
              tempest's pull.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "earth-primordial",
    description:
      "The earth primordial is the ruler of the earth realm with only one such primordial existing at a time. If the current primordial dies, another primordial is eventually created by the realm to seize control. The current earth primordial is a gigantic turtle-like creature made of stone whose footsteps can cause powerful earthquakes.",
    tactics: (
      <span>
        The earth primordial likes to fight near the heroes to use quaking slam
        but always uses swallowed by the earth against the most powerful hero if
        available.
      </span>
    ),
    primary: {
      id: "monster.earth-primordial",
      kind: "monster",
      name: "Earth Primordial",
      hp: 324,
      guard: 18,
      spirit: 14,
      speeds: "burrow 1",
      pb: 6,
      size: "Colossal",
      types: ["Elemental"],
      tier: 3,
      threat: "Boss",
      role: "Tank",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 12,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.broken-shell",
          name: "Broken Shell",
          description: (
            <span>
              The first time a creature deals damage to the earth primordial
              with a critical success or the earth primordial becomes{" "}
              <ToolTip preset="shaken" />, its shell cracks. The primordial
              loses its physical resistance and its Guard decreases by 2.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.quaking-slam",
          name: "Quaking Slam",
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
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              , and all other creatures huge or smaller within the target's zone
              must succeed on an overcome roll or fall prone.
            </span>
          ),
        },
        {
          id: "action.swallowed-by-the-earth",
          name: "Swallowed by the Earth",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "18 physical damage",
          success: (
            <span>
              Target swallowed by the earth. While swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage. If a swallowed creature deals 12 or more damage
              on a single turn, they break through the earth and escape. All
              swallowed creatures are freed when the primordial is reduced to 0
              hit points.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.stomping-tail",
          attackRoll: true,
          name: "Stomping Tail",
          trigger: (
            <span>
              1 creature within 1 zone of the primordial uses{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
          effect: (
            <span>
              Primordial uses quaking slam against the triggering creature
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.earthquake",
          name: "Earthquake",
          round: "1",
          keywords: "magical, range",
          target: <span>All huge or smaller creatures</span>,
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.summon-elementals",
          name: "Summon Elementals",
          round: "3",
          keywords: "magical, range",
          effect:
            "Earth primordial conjures 6 greater elemental minions (earth) within 2 zones",
        },
        {
          id: "boss-action.rageful-thrash",
          attackRoll: true,
          name: "Rageful Thrash",
          round: "5",
          effect: (
            <span>
              The primordial uses quaking slam against each creature within 1
              zone.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "water-primordial",
    description:
      "The water primordial is the ruler of the water realm with only one such primordial existing at a time. If the current primordial dies, another primordial is eventually created by the realm to seize control. The current water primordial is a colossal sea serpent comprised of water whose mere presence can create terrible tsunamis.",
    tactics: (
      <span>
        The water primordial likes to get close to heroes with tsunami surge and
        use consuming slam to swallow its most powerful foes. It uses hydraulic
        cyclone when available to control groups of heroes, and send wave
        against distant foes.
      </span>
    ),
    primary: {
      id: "monster.water-primordial",
      kind: "monster",
      name: "Water Primordial",
      hp: 324,
      guard: 16,
      spirit: 14,
      speeds: "swim 2",
      pb: 6,
      size: "Colossal",
      types: ["Elemental"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 12,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "Elemental can breathe underwater",
        },
        bossMonster,
      ],
      actions: [
        {
          id: "action.consuming-slam",
          name: "Consuming Slam",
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
          damage: "18 physical damage",
          success: (
            <span>
              If huge or smaller, the target gets swallowed by the water
              primordial. While swallowed, the target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , takes 6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage, and begins drowning if it can't breathe
              underwater. If a swallowed creature deals 12 or more damage on a
              single turn, the primordial throws up the target. All swallowed
              creatures are freed when the primordial is reduced to 0 hit
              points.
            </span>
          ),
        },
        {
          id: "action.send-wave",
          name: "Send Wave",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "12 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.hydraulic-cyclone",
          attackRoll: true,
          name: "Hydraulic Cyclone",
          keywords: "magical, range, recharge",
          target: <span>1 zone within 3 zones</span>,
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 physical damage). When a creature takes this damage, make an
              attack roll against their Guard, and on a success, they are{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends). As a maneuver, the primordial can move the
              cyclone one zone, moving the difficult and dangerous zone with it
              and carrying along any creatures seized by the cyclone.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.tsunami-surge",
          attackRoll: true,
          name: "Tsunami Surge",
          effect: (
            <span>
              Primordial can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
              , and makes attack rolls against the Guard of each creature in the
              zones it passes through. On a success, the creature is dragged
              along with the primordial and knocked{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.summon-elementals",
          name: "Summon Elementals",
          round: "1",
          keywords: "magical, range",
          effect:
            "Water primordial conjures 6 greater elemental minions (water) within 2 zones",
        },
        {
          id: "boss-action.steam-breath",
          name: "Steam Breath",
          round: "3",
          keywords: "magical, range",
          target: (
            <span>
              2d4+2 enemies within the primordial's zone and adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "15 fire damage",
        },
        {
          id: "boss-action.pulling-waves",
          name: "Pulling Waves",
          round: "5",
          keywords: "magical, range",
          target: <span>All enemies</span>,
          defense: "Guard",
          damage: "12 physical damage",
          success: "Target pulled into the primordial's zone",
        },
      ],
    },
  },
  {
    anchor: "ice-primordial",
    description:
      "The ice primordial is the ruler of the ice realm with only one such primordial existing at a time. If the current primordial dies, another primordial is eventually created by the realm to seize control. The current ice primordial is a colossal polar bear comprised of ice whose mere presence can create freezing temperatures.",
    tactics: (
      <span>
        The ice primordial likes to fight near the heroes by getting close to
        use freezing rend or primordial blizzards if available. On each turn,
        the primordial uses encase in ice to keep heroes from escaping.
      </span>
    ),
    primary: {
      id: "monster.ice-primordial",
      kind: "monster",
      name: "Ice Primordial",
      hp: 324,
      guard: 16,
      spirit: 14,
      speeds: "land 2",
      pb: 6,
      size: "Colossal",
      types: ["Elemental"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 18, damageType: "cold" },
      ranged: { id: "strike.ranged", amount: 12, damageType: "cold", zones: 3 },
      traits: [
        bossMonster,
        {
          id: "trait.winters-presence",
          name: "Winter's Presence",
          description: (
            <span>
              The ice primordial's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 cold damage) to enemies. The ice primordial is also immune to
              the penalties caused by its own difficult zones.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.freezing-rend",
          name: "Freezing Rend",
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
          damage: "18 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.primordial-blizzards",
          attackRoll: true,
          name: "Primordial Blizzards",
          keywords: "magical, range, recharge",
          target: <span>3 zones within 3 zones</span>,
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 cold damage). When a creature takes this damage, make an attack
              roll against their Guard, and on a success, they are{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.encase-in-ice",
          name: "Encase in Ice",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          critical: "seized (overcome ends)",
        },
      ],
      bossActions: [
        {
          id: "boss-action.winters-armor",
          name: "Winter's Armor",
          round: "1",
          keywords: "magical",
          effect: (
            <span>
              Ice primordial gains 30{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              (scene ends). When a creature damages the primordial while it has
              these temporary hit points, the creature takes 9 cold damage.
            </span>
          ),
        },
        {
          id: "boss-action.summon-elementals",
          name: "Summon Elementals",
          round: "3",
          keywords: "magical, range",
          effect:
            "Ice primordial conjures 6 greater elemental minions (ice) within 2 zones",
        },
        {
          id: "boss-action.roar-of-defiance",
          name: "Roar of Defiance",
          round: "5",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the primordial
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and the primordial <ToolTip preset="heals" /> 6
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default elementals;
