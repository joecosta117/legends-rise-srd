import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const giants = [
  {
    anchor: "ogre-warrior",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre warriors are usually led by a cruel warlord. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre warriors rush to fight the heroes close up to use their forceful
        greatclub. On each turn, an ogre will also use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.ogre-warrior",
      kind: "monster",
      name: "Ogre Warrior",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.forceful-greatclub",
          name: "Forceful Greatclub",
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
    anchor: "ogre-thrower",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre throwers heft giant spears that they throw at foes to impale them, and are usually led by a cruel warlord. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre throwers tend to stay far from heroes to use thrown spear.
      </span>
    ),
    primary: {
      id: "monster.ogre-thrower",
      kind: "monster",
      name: "Ogre Thrower",
      hp: 8,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.thrown-spear",
          name: "Thrown Spear",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              until the target uses a maneuver to remove the spear
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ogre-warlord",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre warlords lead groups of ogre marauders to pillage and incite violence against others. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre warlords prefer to fight near heroes and near their ogre allies so
        they can use brutish command.
      </span>
    ),
    primary: {
      id: "monster.ogre-warlord",
      kind: "monster",
      name: "Ogre Warlord",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Major",
      role: "Support",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [majorMonster],
      actions: [
        {
          id: "action.jagged-axe",
          name: "Jagged Axe",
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
              1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage
            </span>
          ),
        },
        {
          id: "action.spear",
          name: "Spear",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              until the target uses a maneuver to remove the spear
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.brutish-command",
          name: "Brutish Command",
          target: "All allies within 1 zone",
          keywords: "range",
          effect: (
            <span>Targets gain an extra maneuver on their next turn</span>
          ),
        },
      ],
    },
  },
  {
    anchor: "troll",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire.",
    tactics: (
      <span>
        Trolls prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.troll",
      kind: "monster",
      name: "Troll",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      weaknesses: "fire, toxic",
      traits: [
        majorMonster,
        {
          id: "trait.troll-regeneration",
          name: "Troll Regeneration",
          description: (
            <span>
              The troll has <ToolTip preset="regen" /> 2, even while unconscious
              from Undying Troll. When the troll takes fire or toxic damage, its
              regeneration doesn't work on its next turn.
            </span>
          ),
        },
        {
          id: "trait.undying-troll",
          name: "Undying Troll",
          description: (
            <span>
              If the troll is reduced to 0 hit points by damage other than fire
              or toxic, it instead falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              and unconscious until it regenerates hit points. While unconscious
              this way, the troll can still be targeted by abilities that deal
              fire or toxic damage. If it takes either damage type while at 0
              hit points, it dies.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      reactions: [
        {
          id: "reaction.angry-thrashing",
          attackRoll: true,
          name: "Angry Thrashing",
          trigger: "The troll takes fire or toxic damage",
          effect: <span>Troll can strike</span>,
        },
      ],
    },
  },
  {
    anchor: "cyclops-warrior",
    description:
      "Cyclops once had a great civilization where they discovered the magic of fate and prophecy, but their civilization collapsed long ago. The remaining cyclopes are sad remnants with many having forgotten the great magic they once possessed. Cyclopes stand around 12 feet tall and have only one eye.",
    tactics: (
      <span>
        Cyclops warriors prefer to fight near heroes and use sweep against
        multiple heroes whenever possible along with{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.cyclops-warrior",
      kind: "monster",
      name: "Cyclops Warrior",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      traits: [majorMonster],
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.sweep",
          name: "Sweep",
          keywords: "melee, weapon",
          target: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
        },
      ],
      reactions: [
        {
          id: "reaction.flash-of-divination",
          name: "Flash of Divination",
          keywords: "magical, recharge",
          trigger: "The cyclops sees the result of their roll",
          effect: <span>Cyclops can reroll and take the higher result</span>,
        },
      ],
    },
  },
  {
    anchor: "oni",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Oni are ogres with demonic blood either through a demonic parent, fell experimentations, or ogres that have made pacts with demons. Like ogres, onis stand tall but possess cunning and magic that their simple kin lack. Onis are rare, but either prefer to strike out on their own to cause mischief while other onis lead ogres.",
    tactics: (
      <span>
        Oni like to rush the heroes to use demonic chill. On each turn, the oni
        uses one of its actions and prefers to use shadows embrace to keep the
        heroes guessing its location.
      </span>
    ),
    primary: {
      id: "monster.oni",
      kind: "monster",
      name: "Oni",
      hp: 60,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Large",
      types: ["Giant"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "unholy",
      melee: { id: "strike.melee", amount: 5, damageType: "physical" },
      weaknesses: "holy",
      traits: [bossMonster],
      actions: [
        {
          id: "action.cursed-falchion",
          name: "Cursed Falchion",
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
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.dark-curse",
          name: "Dark Curse",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 unholy damage",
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
          id: "action.demonic-chill",
          name: "Demonic Chill",
          keywords: "magical, recharge",
          target: <span>1d4+1 enemies within the oni's zone</span>,
          defense: "Guard",
          damage: "5 cold damage",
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
      maneuvers: [
        {
          id: "maneuver.shadows-embrace",
          name: "Shadows Embrace",
          keywords: "magical",
          effect: (
            <span>
              Oni becomes{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                invisible
              </Link>{" "}
              (next turn ends), but this invisibility ends early if the oni uses
              a hostile ability
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.fear-my-power",
          name: "Fear My Power",
          round: "1",
          keywords: "magical, range",
          target: <span>All enemies within 1 zone</span>,
          defense: "Spirit",
          critical: "hindered (overcome ends)",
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
          id: "boss-action.demonic-control",
          name: "Demonic Control",
          round: "3",
          keywords: "magical, range",
          target: <span>1 creature within 2 zones</span>,
          defense: "Spirit",
          critical: (
            <span>Oni controls the target's turns (overcome ends)</span>
          ),
          success: <span>Oni controls the target's next turn</span>,
          partial: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.hellfire-blade",
          name: "Hellfire Blade",
          round: "5",
          keywords: "magical",
          duration: "Scene ends",
          effect:
            "The oni's cursed falchion lights with hellfire. Cursed Falchion and the oni's basic melee strike now deal 7 unholy damage.",
        },
      ],
    },
  },
  {
    anchor: "troll-minion",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire.",
    tactics: (
      <span>
        Troll minions prefer to fight near heroes, using a maneuver to get close
        or a{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        when in reach.
      </span>
    ),
    primary: {
      id: "monster.troll-minion",
      kind: "monster",
      name: "Troll Minion",
      hp: 4,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Large",
      types: ["Giant"],
      tier: 2,
      threat: "Minion",
      vision: "night",
      weaknesses: "fire, toxic",
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      traits: [
        {
          id: "trait.troll-regeneration",
          name: "Troll Regeneration",
          description: (
            <span>
              The troll has <ToolTip preset="regen" /> 4, even while unconscious
              from Undying Troll. When the troll takes fire or toxic damage, its
              regeneration doesn't work on its next turn.
            </span>
          ),
        },
        {
          id: "trait.undying-troll",
          name: "Undying Troll",
          description: (
            <span>
              If the troll is reduced to 0 hit points by damage other than fire
              or toxic, it instead falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              and unconscious until it regenerates hit points. While unconscious
              this way, the troll can still be targeted by abilities that deal
              fire or toxic damage. If it takes either damage type while at 0
              hit points, it dies.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "dire-troll",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire. Dire trolls are rare further mutations of trolls as they are twice as large and have a gruesome habit of eating their prey whole.",
    tactics: (
      <span>
        Dire trolls prefer to fight near heroes to use bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.dire-troll",
      kind: "monster",
      name: "Dire Troll",
      hp: 60,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      weaknesses: "fire, toxic",
      traits: [
        majorMonster,
        {
          id: "trait.troll-regeneration",
          name: "Troll Regeneration",
          description: (
            <span>
              The troll has <ToolTip preset="regen" /> 4, even while unconscious
              from Undying Troll. When the troll takes fire or toxic damage, its
              regeneration doesn't work on its next turn.
            </span>
          ),
        },
        {
          id: "trait.undying-troll",
          name: "Undying Troll",
          description: (
            <span>
              If the troll is reduced to 0 hit points by damage other than fire
              or toxic, it instead falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              and unconscious until it regenerates hit points. While unconscious
              this way, the troll can still be targeted by abilities that deal
              fire or toxic damage. If it takes either damage type while at 0
              hit points, it dies.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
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
          damage: "8 physical damage",
          success: (
            <span>
              If Large or smaller, the target gets swallowed by the troll. While
              swallowed, the target is{" "}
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
              toxic damage. If a swallowed creature deals 8 or more damage to
              the troll on a single turn, the troll throws up the target. All
              swallowed creatures are freed when the troll is reduced to 0 hit
              points.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.angry-thrashing",
          attackRoll: true,
          name: "Angry Thrashing",
          trigger: "The troll takes fire or toxic damage",
          effect: <span>Troll can strike</span>,
        },
      ],
    },
  },
  {
    anchor: "troll-warchief",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire. Troll Warchiefs are brutish leaders that organize trolls to become a force of terror for smaller settlements.",
    tactics: (
      <span>
        Troll Warchiefs prefer to fight near heroes to use a melee strike and
        intimidating roar as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.troll-warchief",
      kind: "monster",
      name: "Troll Warchief",
      hp: 52,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Major",
      role: "Support",
      vision: "night",
      weaknesses: "fire, toxic",
      traits: [
        majorMonster,
        {
          id: "trait.troll-regeneration",
          name: "Troll Regeneration",
          description: (
            <span>
              The troll has <ToolTip preset="regen" /> 4, even while unconscious
              from Undying Troll. When the troll takes fire or toxic damage, its
              regeneration doesn't work on its next turn.
            </span>
          ),
        },
        {
          id: "trait.undying-troll",
          name: "Undying Troll",
          description: (
            <span>
              If the troll is reduced to 0 hit points by damage other than fire
              or toxic, it instead falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              and unconscious until it regenerates hit points. While unconscious
              this way, the troll can still be targeted by abilities that deal
              fire or toxic damage. If it takes either damage type while at 0
              hit points, it dies.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.intimidating-roar",
          name: "Intimidating Roar",
          target: "All enemies within the troll warchief's zone",
          defense: "Spirit",
          critical: "hindered (overcome ends)",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          effect: (
            <span>
              All allies within the warchief's zone gain an extra maneuver on
              their next turn
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.angry-thrashing",
          attackRoll: true,
          name: "Angry Thrashing",
          trigger: "The troll takes fire or toxic damage",
          effect: <span>Troll can strike</span>,
        },
      ],
    },
  },
  {
    anchor: "fire-giant",
    description:
      "Fire giants are true giants that live near volcanoes and elemental rifts to the fire realm. Fire giants focus on forging great weapons with their innate fire magic as well as training to become great warriors. A fire giant stands nearly 20 feet tall with well forged armor and giant swords.",
    tactics: (
      <span>
        Fire giants prefer to fight near heroes to inflame weapon then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or cleave against multiple heroes.
      </span>
    ),
    primary: {
      id: "monster.fire-giant",
      kind: "monster",
      name: "Fire Giant",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: { id: "strike.ranged", amount: 4, damageType: "fire", zones: 3 },
      actions: [
        {
          id: "action.cleave",
          name: "Cleave",
          keywords: "melee, weapon",
          target: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures
            </span>
          ),
          defense: "Guard",
          damage: "8 physical damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.inflame-weapon",
          name: "Inflame Weapon",
          keywords: "magical",
          duration: "Until the fire giant's current turn ends",
          effect: (
            <span>
              The fire giant's melee strike and cleave now deal 10 fire damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "fire-giant-pyromancer",
    description:
      "Fire giants are true giants that live near volcanoes and elemental rifts to the fire realm. Fire giants focus on forging great weapons with their innate fire magic as well as training to become great warriors. A fire giant pyromancer stands nearly 20 feet tall with well forged armor and channels fire magic.",
    tactics: (
      <span>
        Fire giant pyromancers prefer to fight far from heroes and always start
        a fight with volcanic burst against multiple heroes.
      </span>
    ),
    primary: {
      id: "monster.fire-giant-pyromancer",
      kind: "monster",
      name: "Fire Giant Pyromancer",
      hp: 22,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Artillery",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: { id: "strike.ranged", amount: 6, damageType: "fire", zones: 3 },
      actions: [
        {
          id: "action.throw-flame",
          name: "Throw Flame",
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
          id: "action.volcanic-burst",
          name: "Volcanic Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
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
    anchor: "frost-giant",
    description:
      "Frost giants are true giants that live in the coldest regions of the world. Frost giants fight for survival from other apex predators that thrive in the tundras. A Frost giant stands nearly 20 feet tall with makeshift armor and giant axes.",
    tactics: (
      <span>
        Frost giants prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then use ice breath if available. On other turns, frost giants use a
        melee strike or cleave against multiple heroes.
      </span>
    ),
    primary: {
      id: "monster.frost-giant",
      kind: "monster",
      name: "Frost Giant",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: { id: "strike.ranged", amount: 4, damageType: "cold", zones: 3 },
      actions: [
        {
          id: "action.cleave",
          name: "Cleave",
          keywords: "melee, weapon",
          target: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures
            </span>
          ),
          defense: "Guard",
          damage: "8 physical damage",
        },
        {
          id: "action.ice-breath",
          name: "Ice Breath",
          keywords: "magical, recharge",
          target: <span>1d4+1 enemies within the giant's zone</span>,
          defense: "Guard",
          damage: "6 cold damage",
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
    anchor: "frost-giant-cryomancer",
    description:
      "Frost giants are true giants that live in the coldest regions of the world. Frost giants fight for survival from other apex predators that thrive in the tundras. A frost giant cryomancer stands nearly 20 feet tall with mystic robes and commands powerful ice magic.",
    tactics: (
      <span>
        Frost giant cryomancers prefer to fight from afar to use ice spike or
        winter's chill if available.
      </span>
    ),
    primary: {
      id: "monster.frost-giant-cryomancer",
      kind: "monster",
      name: "Frost Giant Cryomancer",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: { id: "strike.ranged", amount: 4, damageType: "cold", zones: 3 },
      actions: [
        {
          id: "action.freezing-mace",
          name: "Freezing Mace",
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
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.ice-spike",
          name: "Ice Spike",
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
        {
          id: "action.winters-chill",
          name: "Winter's Chill",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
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
          effect: (
            <span>
              The zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              for the scene that doesn't affect frost giants.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.freeze-feet",
          name: "Freeze Feet",
          keywords: "magical, range",
          trigger: (
            <span>
              The frost giant cryomancer sees a creature use{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              within 1 zone
            </span>
          ),
          defense: "Guard",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends), and the triggering movement ends.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "mountain-giant",
    description:
      "Mountain giants are true giants that live in the highest reaches of the world within beautifully made stone fortresses created by their geomancers. Mountain giants rarely interact with other mortals but sometimes demand fealty from lesser settlements that live near their mountain. A mountain giant stands nearly 25 feet tall with iron armor and giant hammer.",
    tactics: (
      <span>
        Mountain giants prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then use maul or sweep against multiple heroes.
      </span>
    ),
    primary: {
      id: "monster.mountain-giant",
      kind: "monster",
      name: "Mountain Giant",
      hp: 30,
      guard: 16,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Tank",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.maul",
          name: "Maul",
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
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            </span>
          ),
        },
        {
          id: "action.sweep",
          name: "Sweep",
          keywords: "melee, weapon",
          target: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures
            </span>
          ),
          defense: "Guard",
          damage: "6 physical damage",
          success: (
            <span>
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "mountain-giant-geomancer",
    description:
      "Mountain giants are true giants that live in the highest reaches of the world within beautifully made stone fortresses created by their geomancers. Mountain giants rarely interact with other mortals but sometimes demand fealty from lesser settlements that live near their mountain. A mountain giant geomancer stands nearly 25 feet tall with ceremonial robes and commands powerful earth magic.",
    tactics: (
      <span>
        Mountain giant geomancers prefer to fight far from heroes to use ranged
        strike and toughness of the mountains. They stay near allies to trigger
        stone shield.
      </span>
    ),
    primary: {
      id: "monster.mountain-giant-geomancer",
      kind: "monster",
      name: "Mountain Giant Geomancer",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Huge",
      types: ["Giant"],
      tier: 2,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.toughness-of-the-mountains",
          name: "Toughness of the Mountains",
          target: "1 creature within 1 zone",
          keywords: "magical, range",
          effect: (
            <span>
              Target gains 4{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              (scene ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.stone-shield",
          name: "Stone Shield",
          trigger:
            "Mountain giant geomancer sees an attack roll made against a creature within 1 zone",
          keywords: "magical, range",
          effect: (
            <span>
              The triggering attack roll takes{" "}
              <Modifier type="mf" count="1" /> against the protected creature
              only, and then the stone shield shatters. If the attacker is
              engaged to the protected creature, they take 4 physical damage.
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default giants;
