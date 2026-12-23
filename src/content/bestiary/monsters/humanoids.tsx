import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import {} from "../traits";

const humanoids = [
  {
    anchor: "dark-priest",
    description:
      "Dark priests worship dark deities and other sinister entities, and use their divine power to desecrate their foes and support their allies.",
    tactics: (
      <span>
        Dark priests prefer to fight from afar. On each turn, a dark priest uses
        unholy blast and dark blessing on an ally.
      </span>
    ),
    primary: {
      id: "monster.dark-priest",
      kind: "monster",
      name: "Dark Priest",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.unholy-blast",
          name: "Unholy Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 unholy damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.dark-blessing",
          name: "Dark Blessing",
          keywords: "magical, range",
          target: "1 ally within 1 zone",
          effect: (
            <span>
              Target gains 2{" "}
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
    },
  },
  {
    anchor: "chanter",
    description:
      "Chanters use the magic of song to uplift their allies while causing woe to their foes.",
    tactics: (
      <span>
        Chanters prefer to fight from afar while staying in the same zone as
        their allies. On each turn, a chanter uses hymn of discord and uplifting
        song.
      </span>
    ),
    primary: {
      id: "monster.chanter",
      kind: "monster",
      name: "Chanter",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.hymn-of-discord",
          name: "Hymn of Discord",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 psychic damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.uplifting-song",
          name: "Uplifting Song",
          keywords: "magical",
          target: "All allies within the chanter's zone",
          effect: (
            <span>
              Targets gain <Modifier type="f" count="1" /> to their next attack
              roll (next turn ends).
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "fiend-cultist",
    description:
      "Fiend cultists channel demonic magic and often serve a fell master in order to learn more magic.",
    tactics: (
      <span>
        Fiend cultists prefer to fight from afar. On each turn, a fiend cultist
        uses diabolical curse and then uses profane ray on the same target.
      </span>
    ),
    primary: {
      id: "monster.fiend-cultist",
      kind: "monster",
      name: "Fiend Cultist",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.profane-ray",
          name: "Profane Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 unholy damage",
          success: (
            <span>
              If the target is hindered, then they become{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              while hindered
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.diabolical-curse",
          name: "Diabolical Curse",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          effect: (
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
    anchor: "berserker",
    description:
      "Berserkers channel their rage and aggression in battle to be fearsome foes.",
    tactics: (
      <span>
        Berserkers prefer to get close to the heroes. On each turn, a berserker
        uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.berserker",
      kind: "monster",
      name: "Berserker",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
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
      traits: [
        {
          id: "trait.rage",
          name: "Rage",
          description: (
            <span>
              When the berserker is <ToolTip preset="shaken" />, they gain{" "}
              <Modifier type="f" count="1" /> to attack rolls
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "knight",
    description:
      "Knights are tough combatants that defend others from harm. Knights usually serve as elite guards of rulers.",
    tactics: (
      <span>
        Knights prefer to stay near their allies so they can use knightly
        punishment. On each turn, a knight uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver, then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.knight",
      kind: "monster",
      name: "Knight",
      hp: 12,
      guard: 14,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      reactions: [
        {
          id: "reaction.knightly-punishment",
          attackRoll: true,
          name: "Knightly Punishment",
          trigger:
            "The knight sees a creature within its zone make an attack roll against a knight's ally",
          effect: (
            <span>
              The knight can{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>{" "}
              or{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              the triggering creature
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "mage",
    description:
      "Mages have learned the basics of arcane magic to use against their foes.",
    tactics: (
      <span>
        Mages prefer to fight from afar. On each turn, a mage uses arcane bolt
        or arcane burst if available.
      </span>
    ),
    primary: {
      id: "monster.mage",
      kind: "monster",
      name: "Mage",
      hp: 8,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.arcane-bolt",
          name: "Arcane Bolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "3 arcane damage",
        },
        {
          id: "action.arcane-burst",
          name: "Arcane Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "4 arcane damage",
        },
      ],
    },
  },
  {
    anchor: "assassin",
    description:
      "Assassins are deadly and nimble warriors that prefer to strike from the shadows.",
    tactics: (
      <span>
        On each turn, at range, an assassin uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        then cunning movement to find{" "}
        <Link className="internal-link" to="/rules/combat#stealth">
          cover
        </Link>{" "}
        then{" "}
        <Link className="internal-link" to="/combat-abilities#hide">
          hide
        </Link>
        . If near the heroes, an assassin instead uses cunning movement to get
        close, uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , then{" "}
        <Link className="internal-link" to="/combat-abilities#move">
          move
        </Link>{" "}
        to escape.
      </span>
    ),
    primary: {
      id: "monster.assassin",
      kind: "monster",
      name: "Assassin",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.cunning-movement",
          name: "Cunning Movement",
          description: (
            <span>
              When the assassin uses strike, it can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              before or after the attack roll.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "hunter",
    description:
      "Hunters stalk their foes from afar, focusing one prey at a time.",
    tactics: (
      <span>
        Hunters prefer to fight from afar. On each turn, at range, a hunter uses
        mark foe then attacks with{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.hunter",
      kind: "monster",
      name: "Hunter",
      hp: 8,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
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
      maneuvers: [
        {
          id: "maneuver.mark-foe",
          name: "Mark Foe",
          keywords: "range",
          target: "1 creature within 2 zones",
          duration: "Scene ends",
          effect:
            "The hunter gains +1 fortune on attack rolls against the target. The hunter can only mark one creature at a time. Marking another creature ends the previous mark.",
        },
      ],
    },
  },
  {
    anchor: "templar",
    description:
      "Templars are fighters divinely empowered by their gods to hunt down their faith's foes.",
    tactics: (
      <span>
        Templars prefer to fight near heroes. On each turn, a templar uses
        smite, then uses{" "}
        <Link className="internal-link" to="/combat-abilities#charge">
          charge
        </Link>{" "}
        to get close or if already close, then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.templar",
      kind: "monster",
      name: "Templar",
      hp: 12,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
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
      maneuvers: [
        {
          id: "maneuver.smite",
          name: "Smite",
          keywords: "magical",
          duration: "Current turn ends",
          effect:
            "The templar's weapons deal an extra 1 holy or unholy damage (your choice).",
        },
      ],
    },
  },
  {
    anchor: "naturalist",
    description:
      "Naturalists are people magically attuned to nature, and turn nature's wrath against others.",
    tactics: (
      <span>
        Naturalists prefer to fight from afar. On each turn, a naturalist uses
        grasping vine and difficult terrain.
      </span>
    ),
    primary: {
      id: "monster.naturalist",
      kind: "monster",
      name: "Naturalist",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.grasping-vine",
          name: "Grasping Vine",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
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
      maneuvers: [
        {
          id: "maneuver.difficult-terrain",
          name: "Difficult Terrain",
          keywords: "magical, range",
          target: "1 zone within 2 zones",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              until the start of the naturalist's next turn.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "thug",
    description:
      "Thugs are ruffians, pirates, gang members that prefer violence as the best solution to any problem.",
    tactics: (
      <span>
        Thugs prefer to get close to the heroes. On each turn, a thug uses{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        or{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver, then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.thug",
      kind: "monster",
      name: "Thug",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      traits: [
        {
          id: "trait.hit-them-when-theyre-down",
          name: "Hit Them When They're Down",
          description: (
            <span>
              The thug gains <Modifier type="f" count="1" /> to attack rolls
              against <ToolTip preset="shaken" /> creatures.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
    },
  },
  {
    anchor: "spellsword",
    description:
      "Spellswords mix magic with weapons to be fearsome combatants.",
    tactics: (
      <span>
        Spellswords can fight from range or nearby. If they fight near the
        heroes, they{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and then dimensional leap to get out of danger.
      </span>
    ),
    primary: {
      id: "monster.spellsword",
      kind: "monster",
      name: "Spellsword",
      hp: 10,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.arcane-jolt",
          name: "Arcane Jolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "3 arcane damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.dimensional-leap",
          name: "Dimensional Leap",
          keywords: "magical, range",
          target: "1 zone within 1 zone",
          effect: (
            <span>
              The spellsword{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              anywhere within the target zone
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "captain",
    description:
      "Captains serve as military leaders, either a leader of bandits, a pirate captain, or guard captain.",
    tactics: (
      <span>
        Captains prefer to fight near their allies so they can give their allies
        extra attacks. On each turn, a captain uses{" "}
        <Link className="internal-link" to="/combat-abilities#help">
          help
        </Link>{" "}
        on an ally, then uses guiding sword or guiding crossbow.
      </span>
    ),
    primary: {
      id: "monster.captain",
      kind: "monster",
      name: "Captain",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.guiding-sword",
          name: "Guiding Sword",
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
              An ally within the captain's zone can use their reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
            </span>
          ),
        },
        {
          id: "action.guiding-crossbow",
          name: "Guiding Crossbow",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
          success: (
            <span>
              An ally within the captain's zone can use their reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "grunt",
    description:
      "Grunts serve as common foot soldiers for an organization, whether pirates, gang members, soldiers, or guards.",
    tactics: (
      <span>
        Grunts work together to take down one or two foes and follow orders from
        whoever is in charge.
      </span>
    ),
    primary: {
      id: "monster.grunt",
      kind: "monster",
      name: "Grunt",
      hp: 2,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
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
    anchor: "scout",
    description:
      "Scouts are highly mobile combatants that often scout ahead for a large force.",
    tactics: (
      <span>
        Scouts prefer to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        from range, and use double time to stay out of trouble.
      </span>
    ),
    primary: {
      id: "monster.scout",
      kind: "monster",
      name: "Scout",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.double-time",
          name: "Double Time",
          effect: (
            <span>
              The scout can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              twice
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "bounty-hunter",
    description:
      "Bounty hunters chase their marks across the land to either capture or kill.",
    tactics: (
      <span>
        Bounty hunters use entrapping crossbow to slow down their marks before
        getting close enough to use net to capture them.
      </span>
    ),
    primary: {
      id: "monster.bounty-hunter",
      kind: "monster",
      name: "Bounty Hunter",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.entrapping-crossbow",
          name: "Entrapping Crossbow",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
          success: (
            <span>
              speed is halved until the target removes the bolt as a maneuver
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.net",
          name: "Net",
          keywords: "range, weapon",
          target: <span>1 creature within the bounty hunter's zone</span>,
          defense: "Guard",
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
    anchor: "elementalist",
    description:
      "Elementalists have learned the magic of a single element and use it to destructive effect.",
    tactics: (
      <span>
        Elementalists prefer to fight from afar. On each turn, an elementalist
        uses elemental ray or elemental burst if available.
      </span>
    ),
    primary: {
      id: "monster.elementalist",
      kind: "monster",
      name: "Elementalist",
      hp: 8,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      resistances: "chosen element (except physical)",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.chosen-element",
          name: "Chosen Element",
          description:
            "Each elementalist specializes in one of the following damage types: cold, fire, lightning, or physical. The elementalist has resistance to the chosen damage type unless it is physical.",
        },
      ],
      actions: [
        {
          id: "action.elemental-ray",
          name: "Elemental Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 damage of the chosen element damage type",
        },
        {
          id: "action.elemental-burst",
          name: "Elemental Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "3 damage of the chosen element damage type",
          effect: (
            <span>
              Targeted zone becomes a dangerous zone (1 damage of the same
              damage type) for the scene
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "tough",
    description: "Toughs are durable fighters that are hard to take down.",
    tactics: (
      <span>
        Toughs prefer to fight near heroes. On each turn, a tough uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , then uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        or shake it off.
      </span>
    ),
    primary: {
      id: "monster.tough",
      kind: "monster",
      name: "Tough",
      hp: 12,
      guard: 14,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.shake-it-off",
          name: "Shake It Off",
          effect: (
            <span>
              Tough can make an overcome roll against an effect and gains 1{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit point
              </Link>{" "}
              (scene ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "illusionist",
    description:
      "Illusionists are mages that specialize in magic that tricks the mind.",
    tactics: (
      <span>
        Illusionists prefer to fight from afar. On each turn, an illusionist
        uses confusing thought and dancing illusions.
      </span>
    ),
    primary: {
      id: "monster.illusionist",
      kind: "monster",
      name: "Illusionist",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.confusing-thought",
          name: "Confusing Thought",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 psychic damage",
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
      maneuvers: [
        {
          id: "maneuver.dancing-illusions",
          name: "Dancing Illusions",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          effect: (
            <span>
              Illusions dance around the target until the end of their next
              turn. On their next attack roll, they must succeed on an overcome
              roll, or their attack has no effect. The illusions disappear after
              that attack roll, regardless of the result of the overcome roll.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "necromancer",
    description:
      "Necromancers are mages that specialize in death magic that animate the dead.",
    tactics: (
      <span>
        Necromancers prefer to fight from afar. On each turn, a necromancer uses
        weakening ray and animate skeleton.
      </span>
    ),
    primary: {
      id: "monster.necromancer",
      kind: "monster",
      name: "Necromancer",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.weakening-ray",
          name: "Weakening Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 necrotic damage",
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
      maneuvers: [
        {
          id: "maneuver.animate-skeleton",
          name: "Animate Skeleton",
          keywords: "magical, range",
          duration: "Scene ends",
          effect: (
            <span>
              The necromancer animates up to two skeleton minions within 1 zone.
              The necromancer can have no more than four active skeleton minions
              animated by this ability at a time.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "aberrant-cultist",
    description:
      "Aberrant cultists channel the eldritch magic of the void realm to cause confusion and discord.",
    tactics: (
      <span>
        Aberrant cultists prefer to fight from afar. On each turn, an aberrant
        cultist uses maddening thought and summon tentacle.
      </span>
    ),
    primary: {
      id: "monster.aberrant-cultist",
      kind: "monster",
      name: "Aberrant Cultist",
      hp: 10,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.maddening-thought",
          name: "Maddening Thought",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "2 psychic damage",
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
      maneuvers: [
        {
          id: "maneuver.summon-tentacle",
          name: "Summon Tentacle",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          defense: "Guard",
          critical: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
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
    anchor: "archer",
    description: "Archers use bows or crossbows to pick off targets from afar.",
    tactics: (
      <span>
        Archers prefer to fight from afar. On each turn, an archer uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or burst of arrows if there are multiple heroes grouped up.
      </span>
    ),
    primary: {
      id: "monster.archer",
      kind: "monster",
      name: "Archer",
      hp: 8,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Humanoid"],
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
          id: "action.burst-of-arrows",
          name: "Burst of Arrows",
          keywords: "range, weapon",
          target: <span>1d4 creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
        },
      ],
    },
  },
  {
    anchor: "master-mage",
    description: "Master mages are advanced spellcasters of the arcane arts.",
    tactics: (
      <span>
        Master mages prefer to fight from afar. On each turn, a master mage uses
        arcane bolt or arcane burst if available. They prefer to use magic wall
        to protect themselves from harm or split heroes up.
      </span>
    ),
    primary: {
      id: "monster.master-mage",
      kind: "monster",
      name: "Master Mage",
      hp: 22,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Artillery",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.arcane-bolt",
          name: "Arcane Bolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 arcane damage",
        },
        {
          id: "action.arcane-burst",
          name: "Arcane Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "8 arcane damage",
        },
        {
          id: "action.magic-wall",
          name: "Magic Wall",
          keywords: "magical, range",
          duration: "Until the start of the master mage's next turn",
          target: <span>2 connected zone borders within 2 zones</span>,
          effect:
            "Translucent magical walls form at the targeted zone borders. They block movement and attacks passing through them, but do not block sight. Each wall section has defenses of 12 and 10 hit points.",
        },
      ],
    },
  },
  {
    anchor: "dark-archpriest",
    description:
      "Dark archpriests lead worship of dark deities and other sinister entities, and use their divine power to desecrate their foes and support their allies.",
    tactics: (
      <span>
        Dark archpriests prefer to fight from afar. On each turn, a dark
        archpriest uses unholy blast or profane flames if available, and dark
        blessing on an ally.
      </span>
    ),
    primary: {
      id: "monster.dark-archpriest",
      kind: "monster",
      name: "Dark Archpriest",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.unholy-blast",
          name: "Unholy Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 unholy damage",
        },
        {
          id: "action.profane-flames",
          name: "Profane Flames",
          keywords: "magical, range, recharge",
          target: <span>All enemies in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "6 unholy damage",
          effect: (
            <span>
              Allies in the targeted zone gain 4{" "}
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
      maneuvers: [
        {
          id: "maneuver.dark-blessing",
          name: "Dark Blessing",
          keywords: "magical, range",
          target: "1 ally within 1 zone",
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
    },
  },
  {
    anchor: "weapon-master",
    description:
      "Weapon masters are tough and deadly fighters that are beyond most mortals.",
    tactics: (
      <span>
        Weapon masters prefer to fight nearby. On each turn, a weapon master
        uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , and then uses swift attack.
      </span>
    ),
    primary: {
      id: "monster.weapon-master",
      kind: "monster",
      name: "Weapon Master",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      traits: [
        {
          id: "trait.hard-to-stop",
          name: "Hard to Stop",
          description:
            "At the end of their turn, the weapon master can make one overcome roll to end one effect on themselves, even if that effect does not normally allow an overcome roll.",
        },
      ],
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.swift-attack",
          attackRoll: true,
          name: "Swift Attack",
          effect: (
            <span>
              Weapon master can{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , but the attack roll's roll result is treated as one result
              lower.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "warlord",
    description:
      "Warlords serve as military generals either of a mercenary company, fearsome horde, or a nation's army.",
    tactics: (
      <span>
        Warlords prefer to fight near their allies so they can give their allies
        extra attacks. On each turn, a warlord uses guiding sword or guiding
        crossbow, then uses get in here.
      </span>
    ),
    primary: {
      id: "monster.warlord",
      kind: "monster",
      name: "Warlord",
      hp: 26,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.guiding-sword",
          name: "Guiding Sword",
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
              An ally within the warlord's zone can use their reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
            </span>
          ),
        },
        {
          id: "action.guiding-crossbow",
          name: "Guiding Crossbow",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              An ally within the warlord's zone can use their reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.get-in-here",
          name: "Get in Here",
          effect:
            "Up to four elite grunts join the combat within 2 zones of the warlord. The warlord can have no more than five active elite grunts brought into combat by this ability at a time.",
        },
      ],
    },
  },
  {
    anchor: "elite-grunt",
    description:
      "Elite grunts serve as highly trained soldiers for an organization, whether pirates, gang members, soldiers, or guards.",
    tactics: (
      <span>
        Elite grunts work together to take down one or two foes and follow
        orders from whoever is in charge. On each turn, they can strike or use a
        maneuver to move or overpower.
      </span>
    ),
    primary: {
      id: "monster.elite-grunt",
      kind: "monster",
      name: "Elite Grunt",
      hp: 4,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Minion",
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.work-together",
          name: "Work Together",
          description: (
            <span>
              The bonus on attack rolls against{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              creatures increases to <Modifier type="f" count="2" />
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "master-assassin",
    description:
      "Master assassins are deadly and nimble warriors that prefer to strike from the shadows.",
    tactics: (
      <span>
        On each turn, at range, a master assassin uses poison weapon then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and cunning movement to find{" "}
        <Link className="internal-link" to="/rules/combat#stealth">
          cover
        </Link>
        . If near the heroes, an assassin instead uses poison weapon then
        cunning movement to get close, and then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.master-assassin",
      kind: "monster",
      name: "Master Assassin",
      hp: 26,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.cunning-movement",
          name: "Cunning Movement",
          description: (
            <span>
              When the master assassin uses{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , it can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              before or after the attack roll.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.poison-weapon",
          name: "Poison Weapon",
          duration: "Current turn ends",
          effect: "The master assassin's weapons deal an extra 2 toxic damage.",
        },
      ],
    },
  },
  {
    anchor: "high-templar",
    description:
      "High templars are expert fighters divinely empowered by their gods to hunt down their faith's foes.",
    tactics: (
      <span>
        High templars prefer to fight near heroes. On each turn, a high templar
        uses smite, then uses{" "}
        <Link className="internal-link" to="/combat-abilities#charge">
          charge
        </Link>{" "}
        to get close or if already close, then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . When they are weak or an ally is weak, the high templar uses healing
        touch.
      </span>
    ),
    primary: {
      id: "monster.high-templar",
      kind: "monster",
      name: "High Templar",
      hp: 30,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.smite",
          name: "Smite",
          keywords: "magical",
          duration: "Current turn ends",
          effect:
            "The high templar's weapons deal an extra 2 holy or unholy damage (your choice).",
        },
        {
          id: "maneuver.healing-touch",
          name: "Healing Touch",
          keywords: "magical, melee, recharge",
          target: "1 creature the high templar can touch",
          effect: (
            <span>
              Target <ToolTip preset="heals" /> 10 hit points and can make an
              overcome roll to end an effect on a success.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "greater-necromancer",
    description:
      "Greater necromancers are powerful mages that specialize in death magic that animate the dead.",
    tactics: (
      <span>
        Greater necromancers prefer to fight from afar. On each turn, a greater
        necromancer uses weakening ray or withering blast if available, and
        animate zombies.
      </span>
    ),
    primary: {
      id: "monster.greater-necromancer",
      kind: "monster",
      name: "Greater Necromancer",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.weakening-ray",
          name: "Weakening Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 necrotic damage",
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
          id: "action.withering-blast",
          name: "Withering Blast",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "6 necrotic damage",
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
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (2 necrotic damage) for the scene
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.animate-zombies",
          name: "Animate Zombies",
          keywords: "magical, range",
          duration: "Scene ends",
          effect: (
            <span>
              The greater necromancer animates up to four zombie minions within
              1 zone. The greater necromancer can have no more than five active
              zombie minions animated by this ability at a time.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "master-naturalist",
    description:
      "Master naturalists are well trained in the magic of nature, and turn nature's wrath against others.",
    tactics: (
      <span>
        Master naturalists prefer to fight from afar. On each turn, a master
        naturalist uses grasping vine and difficult terrain.
      </span>
    ),
    primary: {
      id: "monster.master-naturalist",
      kind: "monster",
      name: "Master Naturalist",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.grasping-vine",
          name: "Grasping Vine",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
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
      maneuvers: [
        {
          id: "maneuver.difficult-terrain",
          name: "Difficult Terrain",
          keywords: "magical, range",
          target: "1 zone within 2 zones",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              until the start of the naturalist's next turn.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.natures-grasp",
          name: "Nature's Grasp",
          keywords: "magical, range",
          trigger: (
            <span>
              Master naturalist sees a creature within 1 zone{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
          defense: "Guard",
          success: (
            <span>
              The triggering creature becomes{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends), and their triggering movement ends.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "grand-knight",
    description:
      "Grand knights are exceptional combatants that defend others from harm. Grand knights lead other knights in serving the most powerful of rulers.",
    tactics: (
      <span>
        Grand knights prefer to stay near their allies so they can use knightly
        punishment. On each turn, a grand knight uses knightly challenge or{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver, then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.grand-knight",
      kind: "monster",
      name: "Grand Knight",
      hp: 30,
      guard: 16,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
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
      maneuvers: [
        {
          id: "maneuver.knightly-challenge",
          name: "Knightly Challenge",
          target: "All enemies within the knight's zone",
          effect: (
            <span>
              Targets are{" "}
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by the knight (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.knightly-punishment",
          attackRoll: true,
          name: "Knightly Punishment",
          trigger:
            "The knight sees a creature within its zone make an attack roll against a knight's ally",
          effect: (
            <span>
              The knight can{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>{" "}
              or{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              the triggering creature
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "undying-berserker",
    description:
      "Undying berserkers channel their rage and aggression in battle to be fearsome foes.",
    tactics: (
      <span>
        Undying berserkers prefer to get close to the heroes. On each turn, an
        undying berserker uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.undying-berserker",
      kind: "monster",
      name: "Undying Berserker",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.rage",
          name: "Rage",
          description: (
            <span>
              When the berserker is <ToolTip preset="shaken" />, they gain{" "}
              <Modifier type="f" count="1" /> to attack rolls
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.i-refuse-death",
          attackRoll: true,
          name: "I Refuse Death",
          trigger: "Undying berserker is reduced to 0 hit points",
          requirement:
            "The undying berserker hasn't used this ability yet in this scene",
          effect: (
            <span>
              Undying berserker is instead reduced to 1 hit point and can{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              or{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              .
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "sharpshooter",
    description:
      "Sharpshooters are expert marksmen that are deadly with a bow or crossbow.",
    tactics: (
      <span>
        Sharpshooters prefer to fight from afar. On each turn, a sharpshooter
        uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or burst of arrows if there are multiple heroes grouped up.
      </span>
    ),
    primary: {
      id: "monster.sharpshooter",
      kind: "monster",
      name: "Sharpshooter",
      hp: 22,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Artillery",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.burst-of-arrows",
          name: "Burst of Arrows",
          keywords: "range, weapon",
          target: <span>1d4 creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.snipers-aim",
          name: "Sniper's Aim",
          effect: (
            <span>
              Sharpshooter gains <Modifier type="f" count="1" /> on their next{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with a ranged weapon this turn.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "master-spellsword",
    description:
      "Master spellswords are experts at using magic alongside weapons to become deadly combatants.",
    tactics: (
      <span>
        Master spellswords can fight from range or nearby. If they fight near
        the heroes, they{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and then dimensional leap to get out of danger. A master spellsword
        always uses weapon storm when possible.
      </span>
    ),
    primary: {
      id: "monster.master-spellsword",
      kind: "monster",
      name: "Master Spellsword",
      hp: 26,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 2,
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      actions: [
        {
          id: "action.arcane-jolt",
          name: "Arcane Jolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 arcane damage",
        },
        {
          id: "action.weapon-storm",
          name: "Weapon Storm",
          keywords: "magical, recharge",
          target: "All enemies within the master spellsword's zone",
          defense: "Guard",
          damage: "6 physical damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.dimensional-leap",
          name: "Dimensional Leap",
          keywords: "magical, range",
          target: "1 zone within 1 zone",
          effect: (
            <span>
              The spellsword{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              anywhere within the target zone
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "legendary-mage",
    description:
      "Legendary mages are the most powerful spellcasters of the arcane arts.",
    tactics: (
      <span>
        Legendary mages prefer to fight from afar. On each turn, a legendary
        mage uses arcane bolt or arcane burst if available. They prefer to use
        magic wall to protect themselves from harm or split heroes up. If heroes
        get too close, the legendary mage will use dimensional jaunt.
      </span>
    ),
    primary: {
      id: "monster.legendary-mage",
      kind: "monster",
      name: "Legendary Mage",
      hp: 42,
      guard: 14,
      spirit: 16,
      pb: 6,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 3,
      threat: "Standard",
      role: "Artillery",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      actions: [
        {
          id: "action.arcane-bolt",
          name: "Arcane Bolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "9 arcane damage",
        },
        {
          id: "action.arcane-burst",
          name: "Arcane Burst",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "12 arcane damage",
        },
        {
          id: "action.magic-wall",
          name: "Magic Wall",
          keywords: "magical, range",
          duration: "Until the start of the legendary mage's next turn",
          target: <span>3 connected zone borders within 2 zones</span>,
          effect:
            "Translucent magical walls form at the targeted zone borders. They block movement and attacks passing through them, but do not block sight. Each wall section has defenses of 12 and 10 hit points.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.dimensional-jaunt",
          name: "Dimensional Jaunt",
          keywords: "magical, range",
          target: "1 zone within 1 zone",
          effect:
            "The legendary mage teleports anywhere within the targeted zone.",
        },
      ],
    },
  },
  {
    anchor: "legendary-priest",
    description:
      "Legendary priests are the most powerful worshippers of dark deities, and often personally chosen by their patron.",
    tactics: (
      <span>
        Legendary priests prefer to fight from afar. On each turn, a legendary
        priest uses unholy blast or profane flames if available, and dark
        blessing on an ally.
      </span>
    ),
    primary: {
      id: "monster.legendary-priest",
      kind: "monster",
      name: "Legendary Priest",
      hp: 48,
      guard: 14,
      spirit: 16,
      pb: 6,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 3,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      actions: [
        {
          id: "action.unholy-blast",
          name: "Unholy Blast",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 unholy damage",
          success: <span>weakness to all damage (next turn ends)</span>,
        },
        {
          id: "action.profane-flames",
          name: "Profane Flames",
          keywords: "magical, range, recharge",
          target: <span>All enemies in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "9 unholy damage",
          effect: (
            <span>
              Allies in the targeted zone gain 6{" "}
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
      maneuvers: [
        {
          id: "maneuver.dark-blessing",
          name: "Dark Blessing",
          keywords: "magical, range",
          target: "1 ally within 1 zone",
          effect: (
            <span>
              Target gains 6{" "}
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
    },
  },
  {
    anchor: "legendary-fighter",
    description:
      "Legendary fighters are the best and most deadly warriors of the land.",
    tactics: (
      <span>
        Legendary fighters prefer to fight nearby. On each turn, a legendary
        fighter uses strike, and then uses swift attack. When weak or under
        conditions, the legendary fighter will use recovery strike.
      </span>
    ),
    primary: {
      id: "monster.legendary-fighter",
      kind: "monster",
      name: "Legendary Fighter",
      hp: 54,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 3,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 6,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        {
          id: "trait.hard-to-stop",
          name: "Hard to Stop",
          description:
            "At the end of their turn, the legendary fighter can make one overcome roll to end one effect on themselves, even if that effect does not normally allow an overcome roll.",
        },
      ],
      actions: [
        {
          id: "action.recovery-strike",
          attackRoll: true,
          name: "Recovery Strike",
          requirement:
            "The legendary fighter hasn't used this ability this scene",
          effect: (
            <span>
              Legendary fighter regains 18 hit points, ends all negative effects
              on themselves, and can melee{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              .
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.swift-attack",
          attackRoll: true,
          name: "Swift Attack",
          effect: (
            <span>
              Legendary fighter can{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , but the attack roll's roll result is treated as one result
              lower.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "legendary-assassin",
    description:
      "Legendary assassins are the most dangerous and deadly of their kind, and are feared throughout the land.",
    tactics: (
      <span>
        On each turn, at range, a legendary assassin uses poison weapon then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and cunning movement to find{" "}
        <Link className="internal-link" to="/rules/combat#stealth">
          cover
        </Link>
        . If near the heroes, an assassin instead uses poison weapon then
        cunning movement to get close, and then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.legendary-assassin",
      kind: "monster",
      name: "Legendary Assassin",
      hp: 48,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 3,
      threat: "Standard",
      role: "Skirmisher",
      traits: [
        {
          id: "trait.cunning-movement",
          name: "Cunning Movement",
          description: (
            <span>
              When the legendary assassin uses{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , it can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              before or after the attack roll.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 9,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.poison-weapon",
          name: "Poison Weapon",
          duration: "Current turn ends",
          effect:
            "The legendary assassin's weapons deal an extra 3 toxic damage.",
        },
      ],
      reactions: [
        {
          id: "reaction.now-you-see-me-now-you-dont",
          name: "Now You See Me, Now You Don't",
          trigger: "Legendary assassin takes damage",
          effect: (
            <span>
              Legendary assassin can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              without triggering reactions, and if they have{" "}
              <Link className="internal-link" to="/rules/combat#cover">
                cover
              </Link>
              , then they can{" "}
              <Link className="internal-link" to="/combat-abilities#hide">
                hide
              </Link>
              .
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "legendary-necromancer",
    description:
      "Legendary necromancers are the most powerful of mages that specialize in death magic that animate the dead.",
    tactics: (
      <span>
        Legendary necromancers prefer to fight from afar. On each turn, a
        legendary necromancer uses weakening ray or withering blast if
        available, and animate wraiths.
      </span>
    ),
    primary: {
      id: "monster.legendary-necromancer",
      kind: "monster",
      name: "Legendary Necromancer",
      hp: 48,
      guard: 14,
      spirit: 16,
      pb: 6,
      size: "Small or Medium",
      types: ["Humanoid"],
      tier: 3,
      threat: "Standard",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      actions: [
        {
          id: "action.weakening-ray",
          name: "Weakening Ray",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 necrotic damage",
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
          id: "action.withering-blast",
          name: "Withering Blast",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "9 necrotic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (3 necrotic damage) for the scene
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.animate-wraiths",
          name: "Animate Wraiths",
          keywords: "magical, range",
          duration: "Scene ends",
          effect: (
            <span>
              The legendary necromancer animates up to six wraith minions within
              1 zone. The legendary necromancer can have no more than six active
              wraith minions animated by this ability at a time.
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default humanoids;
