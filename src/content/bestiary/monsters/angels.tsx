import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const angels = [
  {
    anchor: "lantern-angel",
    description:
      "Lantern angels are the most basic of celestials and appear as small balls of warm light. When provoked, they glow angrily before shooting beams of holy light. Lantern angels serve as watchers and caretakers of mortals, and often act as a guide to the devout.",
    tactics: (
      <span>
        Lantern angels prefer to fight at range from the heroes to use revealing
        beam.
      </span>
    ),
    primary: {
      id: "monster.lantern-angel",
      kind: "monster",
      name: "Lantern Angel",
      hp: 4,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Small",
      types: ["Angel"],
      tier: 1,
      threat: "Minor",
      role: "Artillery",
      speeds: "fly 1",
      resistances: "holy",
      weaknesses: "unholy",
      melee: { id: "strike.melee", amount: 2, damageType: "holy" },
      actions: [
        {
          id: "action.revealing-beam",
          name: "Revealing Beam",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 holy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "unicorn",
    description:
      "Unicorns are majestic angelic white horses with pearl horns. These mythical beasts are seen as a good omen, and their touch can save someone from the brink of death. Unicorns have been known to let others ride them, but only if they have a true heart of goodness.",
    tactics: (
      <span>
        Unicorns prefer to fight near the heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . They use healing touch when an injured ally is nearby and eligible.
      </span>
    ),
    primary: {
      id: "monster.unicorn",
      kind: "monster",
      name: "Unicorn",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Large",
      types: ["Angel", "Beast"],
      tier: 1,
      threat: "Standard",
      role: "Support",
      resistances: "holy",
      weaknesses: "unholy",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      maneuvers: [
        {
          id: "maneuver.healing-touch",
          name: "Healing Touch",
          keywords: "magical, melee, recharge",
          target:
            "1 ally the unicorn can touch that hasn't benefited from this ability today",
          effect: (
            <span>
              Targeted ally <ToolTip preset="heals" /> 4
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "pegasus",
    description:
      "Pegasi are majestic angelic horses with angel wings. These mythical beasts are seen as a good omen, and often serve as mounts for good hearted heroes, such as mighty paladins or clerics of goodly gods.",
    tactics: (
      <span>
        Pegasi prefer to fight near the heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . They use their superior flying speed to reposition as needed.
      </span>
    ),
    primary: {
      id: "monster.pegasus",
      kind: "monster",
      name: "Pegasus",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Large",
      types: ["Angel", "Beast"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      resistances: "holy",
      weaknesses: "unholy",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
    },
  },
  {
    anchor: "young-celestial-dragon",
    description:
      "The goodly celestial dragons flourish in the heavenly upper realms among the angels and blessed souls. Celestial dragons sometimes serve good deities and archangels, while ancient celestial dragons justly rule domains of their own. Celestial dragons sometimes appear in the mortal realm to help guide mortals on a path of goodness or help prevent a great evil.",
    tactics: (
      <span>
        Young celestial dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or holyfire breath if available, as well as{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.young-celestial-dragon",
      kind: "monster",
      name: "Young Celestial Dragon",
      hp: 24,
      guard: 13,
      spirit: 11,
      pb: 2,
      size: "Large",
      types: ["Angel", "Dragon"],
      tier: 1,
      threat: "Major",
      role: "Tank",
      vision: "night",
      resistances: "fire, holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.blessed-aura",
          name: "Blessed Aura",
          description: (
            <span>
              When the dragon or an ally within the dragon's zone{" "}
              <ToolTip preset="heals" /> or gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>
              , the amount increases by 2.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.holyfire-breath",
          name: "Holyfire Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Spirit",
          damage: "2 holy damage",
          effect: (
            <span>
              The dragon and 1d4+1 allies within the dragon's zone{" "}
              <ToolTip preset="heal" /> 2.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-celestial-dragon",
    description:
      "The goodly celestial dragons flourish in the heavenly upper realms among the angels and blessed souls. Celestial dragons sometimes serve good deities and archangels, while ancient celestial dragons justly rule domains of their own. Celestial dragons sometimes appear in the mortal realm to help guide mortals on a path of goodness or help prevent a great evil.",
    tactics: (
      <span>
        Adult celestial dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or holyfire breath if available, as well as{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.adult-celestial-dragon",
      kind: "monster",
      name: "Adult Celestial Dragon",
      hp: 180,
      guard: 15,
      spirit: 13,
      pb: 4,
      size: "Huge",
      types: ["Angel", "Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Tank",
      vision: "night",
      resistances: "fire, holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.blessed-aura",
          name: "Blessed Aura",
          description: (
            <span>
              When the dragon or an ally within the dragon's zone{" "}
              <ToolTip preset="heals" /> or gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>
              , the amount increases by 4.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.holyfire-breath",
          name: "Holyfire Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "8 holy damage",
          effect: (
            <span>
              The dragon and 1d4+1 allies within the targeted zones{" "}
              <ToolTip preset="heal" /> 12.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.angelic-martyr",
          name: "Angelic Martyr",
          trigger: "The dragon sees another creature take damage within 1 zone",
          keywords: "magical, range",
          effect:
            "The triggering damage is halved, and the dragon takes direct damage equal to half the original damage.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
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
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.condemning-flames",
          name: "Condemning Flames",
          round: "3",
          keywords: "magical, range",
          target: "All creatures in 1 zone within 3 zones",
          damage: "10 holy damage",
          defense: "Spirit",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.heavenly-blessing",
          name: "Heavenly Blessing",
          round: "5",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon gains <ToolTip preset="regen" /> 4 and{" "}
              <Modifier type="f" count="1" /> to all attack rolls
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-celestial-dragon",
    description:
      "The goodly celestial dragons flourish in the heavenly upper realms among the angels and blessed souls. Celestial dragons sometimes serve good deities and archangels, while ancient celestial dragons justly rule domains of their own. Celestial dragons sometimes appear in the mortal realm to help guide mortals on a path of goodness or help prevent a great evil.",
    tactics: (
      <span>
        Ancient celestial dragons will rush the heroes to use revealing rend or
        holyfire breath if available, as well as{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.ancient-celestial-dragon",
      kind: "monster",
      name: "Ancient Celestial Dragon",
      hp: 324,
      guard: 17,
      spirit: 15,
      pb: 6,
      size: "Colossal",
      types: ["Angel", "Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Tank",
      vision: "night",
      resistances: "fire, holy",
      weaknesses: "unholy",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.blessed-aura",
          name: "Blessed Aura",
          description: (
            <span>
              When the dragon or an ally within the dragon's zone{" "}
              <ToolTip preset="heals" /> or gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>
              , the amount increases by 6.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.revealing-rend",
          name: "Revealing Rend",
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
              {" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.holyfire-breath",
          name: "Holyfire Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "12 holy damage",
          effect: (
            <span>
              The dragon and 2d4+2 allies within the targeted zones{" "}
              <ToolTip preset="heal" /> 18.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.angelic-martyr",
          name: "Angelic Martyr",
          trigger: "The dragon sees another creature take damage within 1 zone",
          keywords: "magical, range",
          effect:
            "The triggering damage is halved, and the dragon takes direct damage equal to half the original damage.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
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
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to fire and holy damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.condemning-flames",
          name: "Condemning Flames",
          round: "3",
          keywords: "magical, range",
          target: "All creatures in 1 zone within 3 zones",
          defense: "Spirit",
          damage: "16 holy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.heavenly-blessing",
          name: "Heavenly Blessing",
          round: "5",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon gains <ToolTip preset="regen" /> 6 and{" "}
              <Modifier type="f" count="1" /> to all attack rolls
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "angel-guardian",
    description:
      "Angel guardians are the defenders of the upper realms, and lead the frontlines of heaven's army against the foul demons. Standing over 10 feet tall, angel guardians have majestic white feathered wings and are clad in beautiful plate armor covering their humanoid form.",
    tactics: (
      <span>
        Angel guardians prefer to fight near the heroes to use holy blade and
        protect an ally with guardian's ward.
      </span>
    ),
    primary: {
      id: "monster.angel-guardian",
      kind: "monster",
      name: "Angel Guardian",
      hp: 30,
      guard: 15,
      spirit: 13,
      pb: 4,
      vision: "night",
      size: "Large",
      types: ["Angel"],
      tier: 2,
      threat: "Standard",
      role: "Tank",
      resistances: "holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 6, damageType: "holy" },
      actions: [
        {
          id: "action.holy-blade",
          name: "Holy Blade",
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
          damage: "6 holy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by the angel (overcome ends)
            </span>
          ),
        },
        {
          id: "action.sacred-blast",
          name: "Sacred Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 holy damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.guardians-ward",
          name: "Guardian's Ward",
          target: "1 ally within 1 zone",
          duration:
            "Scene ends or until the angel guardian uses this ability on another creature",
          effect: <span>Target gains resistance to all damage</span>,
        },
      ],
    },
  },
  {
    anchor: "angel-avenger",
    description:
      "Angel avengers are the swords of the upper realms, and specialize in slaying demons and other evils. Standing over 10 feet tall, angel avengers have majestic white feathered wings and are clad in lighter metal armor covering their humanoid form.",
    tactics: (
      <span>
        Angel avengers prefer to fight near the heroes to use vengeful blade and
        mark an enemy with avenger's mark.
      </span>
    ),
    primary: {
      id: "monster.angel-avenger",
      kind: "monster",
      name: "Angel Avenger",
      hp: 30,
      guard: 13,
      spirit: 13,
      pb: 4,
      vision: "night",
      size: "Large",
      types: ["Angel"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      resistances: "holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 8, damageType: "holy" },
      actions: [
        {
          id: "action.vengeful-blade",
          name: "Vengeful Blade",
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
          damage: "8 holy damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              holy damage
            </span>
          ),
        },
        {
          id: "action.sacred-blast",
          name: "Sacred Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 holy damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.avengers-mark",
          name: "Avenger's Mark",
          target: "1 creature within 1 zone",
          duration:
            "Scene ends or until the angel avenger uses this ability on another creature",
          effect: (
            <span>
              Angel avenger{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              to the target, and gains <Modifier type="f" count="1" /> on attack
              rolls against the target.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "angel-invoker",
    description:
      "Angel invokers are the mages of the upper realms, and specialize in using holy magic to debilitate and imprison evil. Standing over 10 feet tall, angel invokers have majestic white feathered wings and are clad in light armor covering their humanoid form.",
    tactics: (
      <span>
        Angel invokers prefer to fight at range from the heroes to use holy
        chains and mark an enemy with sigil of punishment.
      </span>
    ),
    primary: {
      id: "monster.angel-invoker",
      kind: "monster",
      name: "Angel Invoker",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      vision: "night",
      size: "Large",
      types: ["Angel"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      resistances: "holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 6, damageType: "holy" },
      actions: [
        {
          id: "action.disrupting-mace",
          name: "Disrupting Mace",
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
          damage: "6 holy damage",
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
          id: "action.holy-chains",
          name: "Holy Chains",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 holy damage",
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
          id: "maneuver.sigil-of-punishment",
          name: "Sigil of Punishment",
          keywords: "magical, range",
          target: "1 creature within 1 zone",
          duration:
            "Scene ends or until the angel invoker uses this ability on another creature",
          effect: (
            <span>
              Target is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              and whenever they use an ability that deals damage, they take 2
              holy damage, regardless of the number of targets damaged.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "angel-high-guard",
    description:
      "Angel high guards are powerful warriors of the heavens that typically protect archangels and other important members of the heavenly courts.  Standing over 10 feet tall, angel high guards have majestic white feathered wings and are clad in beautiful plate armor covering their humanoid form.",
    tactics: (
      <span>
        Angel high guards prefer to fight near the heroes to strike and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as maneuvers to keep foes away from the angel's protectee. They use
        sacred blast against distant foes.
      </span>
    ),
    primary: {
      id: "monster.angel-high-guard",
      kind: "monster",
      name: "Angel High Guard",
      hp: 6,
      guard: 16,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Large",
      types: ["Angel"],
      tier: 3,
      threat: "Minion",
      resistances: "holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "holy" },
      traits: [
        {
          id: "trait.angelic-mark",
          name: "Angelic Mark",
          description: (
            <span>
              On a successful strike, the target is taunted (overcome ends) by
              all angel high guards participating in the strike.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.sacred-blast",
          name: "Sacred Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "3 holy damage",
        },
      ],
    },
  },
  {
    anchor: "archangel",
    description:
      "Archangels are the most powerful angels of the upper realms and lead lesser angels. Only seven archangels exist, and they rule as a unified body against the evils of the multiverse. When an archangel appears on the mortal realm, usually its a sign of mythical favor or great evil has befallen the world that threatens to destroy all of creation. Each archangel looks different, but generally they are over 20 feet tall humanoids clad in immaculate plate armor with large feathered wings and eyes that glow gold.",
    tactics: (
      <span>
        Archangels will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or banishing smite if available. If foes flee, then the archangel will
        use celestial pull to bring them back. Each turn the archangel will use
        angelic step,{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.archangel",
      kind: "monster",
      name: "Archangel",
      hp: 324,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Huge",
      types: ["Angel"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, holy",
      weaknesses: "unholy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 18, damageType: "holy" },
      traits: [
        bossMonster,
        {
          id: "trait.archangel-aura",
          name: "Archangel Aura",
          description: (
            <span>
              Allies within the archangel's zone gain{" "}
              <Modifier type="f" count="1" /> to all rolls, and enemies within
              the archangel's zone instead take{" "}
              <Modifier type="mf" count="1" /> to all rolls.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.celestial-pull",
          name: "Celestial Pull",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "12 holy damage",
          success: (
            <span>
              Target{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              to become engaged to the archangel
            </span>
          ),
        },
        {
          id: "action.banishing-smite",
          attackRoll: true,
          name: "Banishing Smite",
          keywords: "magical, recharge",
          effect: (
            <span>
              Archangel uses strike, but deals 9 additional damage, and on a
              success, the target is banished to their home realm (next turn
              ends), or banished (overcome ends) on a critical success.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.angelic-step",
          name: "Angelic Step",
          keywords: "magical, range",
          target: "up to 1 zone",
          effect: (
            <span>
              Archangel{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              up to anywhere within the targeted zone
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.high-guards-to-me",
          name: "High Guards to Me!",
          round: "1",
          keywords: "magical, range",
          effect: "Archangel summons 6 angel high guards within 2 zones",
        },
        {
          id: "boss-action.cleansing-flames",
          name: "Cleansing Flames",
          round: "3",
          keywords: "magical",
          defense: "Spirit",
          target: "All enemies in the archangel's zone",
          damage: "16 holy damage",
          effect: (
            <span>
              Archangel ends all negative effects on them and{" "}
              <ToolTip preset="heals" /> 18
            </span>
          ),
        },
        {
          id: "boss-action.seals-of-condemnation",
          name: "Seals of Condemnation",
          round: "5",
          keywords: "magical, range",
          target: "All creatures in 3 zones within 5 zones",
          defense: "Spirit",
          damage: "16 holy damage",
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default angels;
