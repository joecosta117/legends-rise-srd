import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { bossMonster, majorMonster } from "../traits";

const constructs = [
  {
    anchor: "animated-weapon",
    description:
      "Animated weapons are normal weapons come to life from some magical means. Usually animated weapons serve as mindless guardians to mages or a place of great treasure.",
    tactics: (
      <span>
        Animated weapons usually fight in groups and swarm the heroes. Each
        turn, an animated weapon will use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.animated-weapon",
      kind: "monster",
      name: "Animated Weapon",
      hp: 2,
      guard: 12,
      spirit: 10,
      speeds: "land 0, fly 1",
      pb: 2,
      size: "Small",
      types: ["Construct"],
      tier: 1,
      threat: "Minion",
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
    anchor: "animated-armor",
    description:
      "Animated armor are normal armor come to life from some magical means. Usually animated armor wield weapons and serve as mindless guardians to mages or a place of great treasure.",
    tactics: (
      <span>
        Animated armor prefer to fight near heroes by using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        then{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.animated-armor",
      kind: "monster",
      name: "Animated Armor",
      hp: 6,
      guard: 14,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Construct"],
      tier: 1,
      threat: "Minor",
      role: "Tank",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      traits: [
        {
          id: "trait.broken-armor",
          name: "Broken Armor",
          description: (
            <span>
              The first time the construct becomes <ToolTip preset="shaken" />
              , their armor breaks. The construct's physical resistance is gone
              and their Guard decreases by 2.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "iron-hound",
    description:
      "Iron hounds are hound-shaped constructs built to hunt down and retrieve prisoners. More magical cities often have magesmiths create iron hounds to chase fugitives or escaped prisoners.",
    tactics: (
      <span>
        Iron hounds chase after their designated target and use bite to capture
        them along with{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.iron-hound",
      kind: "monster",
      name: "Iron Hound",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Construct"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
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
    anchor: "clockwork-defender",
    description:
      "Clockworks are constructed soldiers, but unlike forgeborn, have limited thinking capabilities and are created with basic directions. Clockwork defenders are created to guard others or their clockwork brethren, and stand tall with a shield and flail.",
    tactics: (
      <span>
        Clockwork defenders prefer to fight near heroes by using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        then{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.clockwork-defender",
      kind: "monster",
      name: "Clockwork Defender",
      hp: 12,
      guard: 14,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Construct"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.broken-armor",
          name: "Broken Armor",
          description: (
            <span>
              The first time the construct becomes <ToolTip preset="shaken" />
              , their armor breaks. The construct's physical resistance is gone
              and their Guard decreases by 2.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "clockwork-juggernaut",
    description:
      "Clockworks are constructed soldiers, but unlike forgeborn, have limited thinking capabilities and are created with basic directions. Clockwork juggernauts are created as terrifying brutish warriors that terrify normal soldiers.",
    tactics: (
      <span>
        Clockwork juggernauts prefer to fight near heroes by using juggernaut's
        charge, then{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.clockwork-juggernaut",
      kind: "monster",
      name: "Clockwork Juggernaut",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Construct"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.juggernauts-charge",
          attackRoll: true,
          name: "Juggernaut's Charge",
          effect: (
            <span>
              Clockwork juggernaut uses{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>{" "}
              and gains <Modifier type="f" count="1" /> to their attack roll
              from charge.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "clockwork-drone",
    description:
      "Clockworks are constructed soldiers, but unlike forgeborn, have limited thinking capabilities and are created with basic directions. Clockwork drones are different from other clockworks in that they resemble large birds to serve as scouts and spotters.",
    tactics: (
      <span>
        Clockwork drones prefer to fight near heroes by using flyby rend to get
        close or attack then fly away, and use their maneuver to fly around the
        heroes.
      </span>
    ),
    primary: {
      id: "monster.clockwork-drone",
      kind: "monster",
      name: "Clockwork Drone",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Construct"],
      tier: 1,
      speeds: "fly 1",
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.flyby-rend",
          name: "Flyby Rend",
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
          effect: (
            <span>
              The clockwork drone can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              before or after their attack roll
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "flesh-golem",
    description:
      "Flesh golems are constructs made of flesh and stitched-together limbs. Flesh golems are grotesque looking creatures that follow their master's commands, but when deeply hurt, these golems can go berserk.",
    tactics: (
      <span>
        Flesh golems prefer to fight near heroes by using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , then{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.flesh-golem",
      kind: "monster",
      name: "Flesh Golem",
      hp: 72,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Construct"],
      tier: 1,
      threat: "Boss",
      role: "Bruiser",
      resistances: "arcane, lightning",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.berserk",
          attackRoll: true,
          name: "Berserk",
          description: (
            <span>
              When <ToolTip preset="shaken" />, the flesh golem goes berserk. It
              gains <Modifier type="f" count="1" /> to attack rolls and on its
              turn, the golem uses strike against the nearest creature.
            </span>
          ),
        },
        {
          id: "trait.electric-haste",
          name: "Electric Haste",
          description: (
            <span>
              When the flesh golem takes lightning damage, it gains an extra
              maneuver on its next turn.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.charge-and-smash",
          attackRoll: true,
          name: "Charge and Smash",
          round: "1",
          target: <span>1 creature within 3 zones</span>,
          effect: (
            <span>
              The flesh golem rushes into engagement with the target, then uses
              strike against the target. On a success or higher, the target is
              knocked{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          ),
        },
        {
          id: "boss-action.detach-limb",
          name: "Detach Limb",
          round: "3",
          keywords: "range",
          effect:
            "The flesh golem rips off one of its limbs and throws it within 1 zone. The detached limb acts on its own turn (see below statblock).",
        },
        {
          id: "boss-action.thrash",
          attackRoll: true,
          name: "Thrash",
          round: "5",
          effect: (
            <span>
              The flesh golem uses strike against each engaged creature and
              knocks a target{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              on a success or higher.
            </span>
          ),
        },
      ],
    },
    additional: [
      {
        id: "monster.flesh-golem.detached-limb",
        kind: "monster",
        name: "Detached Limb",
        hp: 6,
        guard: 12,
        spirit: 10,
        pb: 2,
        size: "Small",
        types: ["Construct"],
        tier: 1,
        threat: "Minor",
        role: "Bruiser",
        melee: { id: "strike.melee", amount: 3, damageType: "physical" },
        actions: [
          {
            id: "action.grab",
            name: "Grab",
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
    ],
  },
  {
    anchor: "stone-golem",
    description:
      "Stone golems are magical constructs made out of stone and marble. These powerful guardians are used to protect sites of great value and reverence.",
    tactics: (
      <span>
        Stone Golems prefer to fight near heroes to use slam and binding stone
        if available. For maneuvers, stone golems often use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.stone-golem",
      kind: "monster",
      name: "Stone Golem",
      hp: 60,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Large",
      types: ["Construct"],
      tier: 2,
      threat: "Major",
      role: "Bruiser",
      resistances: "arcane, physical",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [majorMonster],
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
          id: "action.binding-stone",
          name: "Binding Stone",
          keywords: "magical, recharge",
          target: <span>1d4+1 enemies within the golem's zone</span>,
          defense: "Guard",
          critical: (
            <span>
              Same as a success, and 2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage while seized
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "seized (next turn ends)",
        },
      ],
    },
  },
  {
    anchor: "clockwork-minion",
    description:
      "Clockworks are constructed soldiers, but unlike forgeborn, have limited thinking capabilities and are created with basic directions. Clockwork minions are durable soldiers that often serve a powerful mage or anyone rich enough to own clockworks.",
    tactics: (
      <span>
        Clockwork minions prefer to fight together against heroes either at
        range or nearby depending on their weapons.
      </span>
    ),
    primary: {
      id: "monster.clockwork-minion",
      kind: "monster",
      name: "Clockwork Minion",
      hp: 4,
      guard: 13,
      spirit: 11,
      pb: 4,
      size: "Medium",
      types: ["Construct"],
      tier: 2,
      threat: "Minion",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
    },
  },
  {
    anchor: "arcane-guardian",
    description:
      "Arcane guardians are created to protect their owners or others from harm. Arcane guardians are usually assigned as bodyguards to serve a single person, such as a noble or powerful mage.",
    tactics: (
      <span>
        Arcane guardians prioritize defending their charge through guardian's
        transfer and using taunt pulse to keep attention on them.
      </span>
    ),
    primary: {
      id: "monster.arcane-guardian",
      kind: "monster",
      name: "Arcane Guardian",
      hp: 30,
      guard: 15,
      spirit: 11,
      pb: 4,
      size: "Large",
      types: ["Construct"],
      tier: 2,
      threat: "Standard",
      role: "Tank",
      resistances: "arcane",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      maneuvers: [
        {
          id: "maneuver.taunt-pulse",
          name: "Taunt Pulse",
          target: "1d4+1 enemies within the arcane guardian's zone",
          keywords: "magical",
          effect: (
            <span>
              Target becomes{" "}
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by the arcane guardian (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.guardians-transfer",
          name: "Guardian's Transfer",
          trigger: "Arcane guardian sees an ally take damage within 1 zone",
          keywords: "magical, range",
          effect:
            "The triggering damage is halved, and the arcane guardian takes direct damage equal to half the original damage.",
        },
      ],
    },
  },
  {
    anchor: "iron-golem",
    description:
      "Iron golems are among the most powerful and rare of golems. Created out of iron, these golems feel little from the fire of forges and are enchanted with toxic fumes that can emanate from their core.",
    tactics: (
      <span>
        Iron Golems prefer to fight near heroes to use iron blade and poison
        breath if available. For maneuvers, Iron golems often use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.iron-golem",
      kind: "monster",
      name: "Iron Golem",
      hp: 108,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Large",
      types: ["Construct"],
      tier: 3,
      threat: "Major",
      role: "Tank",
      resistances: "arcane, fire, physical",
      weaknesses: "lightning",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.broken-armor",
          name: "Broken Armor",
          description: (
            <span>
              The first time the construct becomes <ToolTip preset="shaken" />
              , their armor breaks. The construct's physical resistance is gone
              and their Guard decreases by 2.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.iron-blade",
          name: "Iron Blade",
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
          damage: "9 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.poison-breath",
          name: "Poison Breath",
          keywords: "magical, recharge",
          target: <span>1d4+1 enemies within the golem's zone</span>,
          defense: "Guard",
          damage: "9 toxic damage",
          critical: <span>dazed (overcome ends)</span>,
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
          id: "reaction.toxic-death",
          name: "Toxic Death",
          keywords: "magical",
          trigger: "Iron golem reduced to 0 hit points",
          target: "Each creature within the iron golem's zone",
          defense: "Guard",
          damage: "9 toxic damage",
          success: (
            <span>
              3{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "golem",
    description:
      "Golems are magical constructs that are tougher and more capable than lesser constructs such as clockworks. Golems typically serve a master, who is usually their creator. Golems can be created out of various materials such as wood, flesh, stone, or clay.",
    tactics: (
      <span>
        Golems prefer to fight together against nearby heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.golem",
      kind: "monster",
      name: "Golem",
      hp: 6,
      guard: 15,
      spirit: 13,
      pb: 6,
      size: "Large",
      types: ["Construct"],
      tier: 3,
      threat: "Minion",
      resistances: "physical",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.overpowering-strength",
          name: "Overpowering Strength",
          description: (
            <span>
              On a successful strike, the target is knocked{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "clockwork-colossus",
    description:
      "Clockwork colossi are towering titanic constructs that were created long ago with powerful magic long forgotten. Clockwork colossi have rarely been seen as any surviving ones are buried under crumbled ruins of once great empires. However, if a clockwork colossus was awoken, it could be used to level cities.",
    tactics: (
      <span>
        Clockwork colossi prefer to fight near heroes by using slam or hyper
        beam if available, and always use stomp ground if near heroes.
      </span>
    ),
    primary: {
      id: "monster.clockwork-colossus",
      kind: "monster",
      name: "Clockwork Colossus",
      hp: 324,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Construct"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      resistances: "arcane, physical",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.broken-armor",
          name: "Broken Armor",
          description: (
            <span>
              The first time the construct becomes <ToolTip preset="shaken" />
              , their armor breaks. The construct's physical resistance is gone
              and their Guard decreases by 2.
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
          damage: "18 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.energy-beam",
          name: "Energy Beam",
          keywords: "magical, range",
          target: <span>1 creature within 5 zones</span>,
          defense: "Spirit",
          damage: "12 arcane damage",
        },
        {
          id: "action.hyper-beam",
          name: "Hyper Beam",
          keywords: "magical, range, recharge",
          target: (
            <span>
              2d4+2 enemies within the clockwork colossus's zone and an adjacent
              zone
            </span>
          ),
          defense: "Spirit",
          damage: "15 arcane damage",
          effect: (
            <span>
              If a <ToolTip preset="shaken" /> target takes this damage, then
              they are instead reduced to 0 hit points.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.stomp-ground",
          name: "Stomp Ground",
          target:
            "All huge or smaller creatures within the clockwork colossus's zone",
          defense: "Guard",
          critical: "Same as success, and takes 3 physical damage",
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
          id: "boss-action.dimensional-capture",
          name: "Dimensional Capture",
          round: "1",
          target: <span>All enemies</span>,
          defense: "Spirit",
          keywords: "magical, range",
          damage: "15 arcane damage",
          success: (
            <span>
              Target{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleported
              </Link>{" "}
              to the clockwork colossus's zone
            </span>
          ),
        },
        {
          id: "boss-action.create-golems",
          name: "Create Golems",
          round: "3",
          keywords: "range",
          effect: "The clockwork colossus creates 6 golems within 2 zones",
        },
        {
          id: "boss-action.energy-pulse",
          name: "Energy Pulse",
          round: "5",
          target: <span>All other creatures</span>,
          defense: "Spirit",
          keywords: "magical, range",
          damage: "15 arcane damage",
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
] as const satisfies readonly MonsterEntry[];
export default constructs;
