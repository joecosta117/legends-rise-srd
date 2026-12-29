import { GrantReference } from "../../components/ClassHeader/GrantReference";
import { expandedTraining } from "./shared";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { PublishedClass } from "./types";

export const commander = {
  id: "class.commander",
  name: "Commander",
  description: (
    <p>
      At home on the battlefield, Commanders use cunning strategy and
      encouraging words to best support their allies. Play a Commander if you
      want to fight with a weapon while helping your allies do the best they can
      in battle.
    </p>
  ),
  stats: {
    themes: ["theme.martial"],
    defenses: ["Guard"],
    hp: 12,
    recoveries: 7,
    armor: ["All armor"],
    weapons: ["Weapons"],
    linkTheme: true,
  },
  equipment: (
    <li>
      <span>
        <b>Starting Equipment:</b> You gain one armor, one weapon, and either a
        shield or weapon.
      </span>
      <ul className="secondary-list">
        <li>
          <span>
            <i>Suggestion:</i> You gain heavy armor, a standard melee blade, and
            a long ranged bow.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.commander.fighting-style",
      level: 1,
      training: { choose: 1, from: ["style"] },
      name: "Fighting Style",
      body: (
        <>
          <p>
            You have mastered a certain way of fighting. Learn a{" "}
            <Link className="internal-link" to="/fighting-styles">
              fighting style
            </Link>
            .
          </p>
          <ul>
            <li>
              <span>
                <i>Suggestion:</i> You learn the{" "}
                <Link className="internal-link" to="/fighting-styles#medic">
                  medic
                </Link>{" "}
                fighting style and doctor's visit technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.commander.commanding-attack",
      level: 1,
      attackRoll: true,
      card: {
        name: "Commanding Attack",
        actType: "Action",
        descriptor: "As you attack, you urge your ally to seize the moment.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , and choose an ally within 1 zone. The chosen ally can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or cast a tier 0 Battle spell as a reaction.
          </span>
        ),
      },
    },
    {
      id: "class.commander.inspiring-attack",
      level: 1,
      attackRoll: true,
      card: {
        name: "Inspiring Attack",
        actType: "Action",
        descriptor:
          "With a rallying strike, you inspire your comrade’s resolve and encourage them to regain their stamina.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , and choose an ally within 1 zone. The chosen ally can spend a
            recovery, and they <ToolTip preset="heal" /> additional hit points
            equal to your proficiency bonus.
          </span>
        ),
      },
    },
    {
      id: "class.commander.tactical-assistance",
      level: 1,
      name: "Tactical Assistance",
      body: (
        <>
          <p>
            When you use{" "}
            <Link className="internal-link" to="/combat-abilities#help">
              help
            </Link>
            , you can target an ally within 1 zone. You also gain{" "}
            <GrantReference>the following ability.</GrantReference>
          </p>
        </>
      ),
    },
    {
      id: "class.commander.quick-aid",
      level: 1,
      grantedBy: "class.commander.tactical-assistance",
      card: {
        name: "Quick Aid",
        actType: "Reaction",
        descriptor:
          "Your encouraging words inspire an ally in their moment of need.",
        frequency: "At-will",
        keywords: "Range",
        trigger: (
          <span>
            You see an ally within 1 zone make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            or{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>
            .
          </span>
        ),
        effect: (
          <span>
            You{" "}
            <Link className="internal-link" to="/combat-abilities#help">
              help
            </Link>{" "}
            the ally, applying the bonus to the triggering roll instead.
          </span>
        ),
      },
    },
    {
      id: "class.commander.commanding-presence",
      upgradesAbilityIds: ["theme.martial.natural-leader"],
      level: 1,
      themeGrant: "theme.martial.natural-leader",
      name: "Commanding Presence",
      body: (
        <>
          <p>
            You gain the natural leader martial theme talent, but your bonus
            from the talent increases to <Modifier type="f" count="3" />.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.strategic-start",
      level: 3,
      name: "Strategic Start",
      body: (
        <>
          <p>
            At the start of a combat encounter, you and all allies can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            as a free action.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the inspirer subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.commander.inspirer",
      name: "Inspirer",
      subtitle: "Beacon of Courage",
      description: <p>You motivate your allies to victory.</p>,
      features: [
        {
          id: "subclass.commander.inspirer.uplifting-presence",
          level: 1,
          name: "Uplifting Presence",
          body: (
            <>
              <p>
                You and allies within your zone that make a roll with{" "}
                <Modifier type="f" />
                increase the number of <Modifier type="f" /> by 1.{" "}
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.commander.tactician",
      name: "Tactician",
      subtitle: "Battlefield Mastermind",
      description: (
        <p>
          You focus on clever tactics and battle stratagems to befuddle your
          foes.
        </p>
      ),
      features: [
        {
          id: "subclass.commander.tactician.tactical-attack",
          level: 1,
          name: "Tactical Attack",
          body: (
            <>
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                or use an ability that requires you to strike, you can choose an
                ally within 1 zone to strike instead.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.commander.warlord",
      name: "Warlord",
      subtitle: "Harbinger of Dread",
      description: <p>Your presence causes dread among your foes.</p>,
      features: [
        {
          id: "subclass.commander.warlord.fearful-presence",
          level: 1,
          name: "Fearful Presence",
          body: (
            <>
              <p>
                Enemies that make a roll with <Modifier type="mf" /> in your
                zone increase the number of <Modifier type="mf" /> by 1.{" "}
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.commander.debilitate-command",
      tier: 1,
      attackRoll: true,
      card: {
        name: "Debilitate Command",
        actType: "Action",
        descriptor: "As you attack, you urge your ally to debilitate a foe.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , and choose an ally within 1 zone. The chosen ally can{" "}
            <Link className="internal-link" to="/combat-abilities#disrupt">
              disrupt
            </Link>{" "}
            or{" "}
            <Link className="internal-link" to="/combat-abilities#overpower">
              overpower
            </Link>{" "}
            as a reaction.
          </span>
        ),
      },
    },
    {
      id: "class.commander.inspiring-command",
      tier: 1,
      name: "Inspiring Command",
      body: (
        <>
          <p>
            When you target an ally with an ability, they gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your tier (scene ends).
          </p>
        </>
      ),
    },
    {
      id: "class.commander.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.commander.expert-helper",
      upgradesAbilityIds: ["class.commander.quick-aid"],
      tier: 1,
      name: "Expert Helper",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#help">
              help
            </Link>{" "}
            an ally, the bonus increases to{" "}
            <Modifier type="f" count="2" />
            .
          </p>
        </>
      ),
    },
    {
      id: "class.commander.greater-inspiration",
      upgradesAbilityIds: ["class.commander.inspiring-attack"],
      tier: 1,
      name: "Greater Inspiration",
      body: (
        <>
          <p>
            When you use inspiring attack, the chosen ally can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or cast a tier 0 Battle spell as a free action.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.dread-presence",
      tier: 2,
      prerequisite: "Requirement: warlord subclass",
      requiresSubclass: "subclass.commander.warlord",
      name: "Dread Presence",
      body: (
        <>
          <p>
            At the start of a combat encounter, choose a number of enemies that
            you can see up to your proficiency bonus. Targeted enemies become{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            until the end of their first turn.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.final-gambit",
      tier: 2,
      card: {
        name: "Final Gambit",
        actType: "Action",
        descriptor:
          "With a rallying cry, you urge your allies to take a heroic stand.",
        frequency: "Encounter",
        target: "You and allies within 1 zone",
        effect: (
          <span>
            Targets can spend a recovery and use their reaction to{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or cast a tier 0 Battle spell.
          </span>
        ),
      },
    },
    {
      id: "class.commander.inspiring-presence",
      tier: 2,
      prerequisite: "Requirement: inspirer subclass",
      requiresSubclass: "subclass.commander.inspirer",
      name: "Inspiring Presence",
      body: (
        <>
          <p>
            At the start of a combat encounter, you and all allies gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus (scene ends).
          </p>
        </>
      ),
    },
    {
      id: "class.commander.tactical-presence",
      tier: 2,
      prerequisite: "Requirement: tactician subclass",
      requiresSubclass: "subclass.commander.tactician",
      name: "Tactical Presence",
      body: (
        <>
          <p>
            At the start of a combat encounter, choose an ally to{" "}
            <Link className="internal-link" to="/combat-abilities#charge">
              charge
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or cast a tier 0 Battle spell as a free action.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.uplifting-aid",
      upgradesAbilityIds: ["class.commander.quick-aid"],
      tier: 2,
      name: "Uplifting Aid",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#help">
              help
            </Link>{" "}
            an ally, they can make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            against an effect or end an effect with a duration of (next turn
            ends).
          </p>
        </>
      ),
    },
    {
      id: "class.commander.constant-helper",
      upgradesAbilityIds: ["class.commander.quick-aid"],
      requiresFeature: "class.commander.quick-aid",
      tier: 3,
      name: "Constant Helper",
      body: (
        <>
          <p>You get a second reaction that you can only use for quick aid.</p>
        </>
      ),
    },
    {
      id: "class.commander.tactical-stratagem",
      upgradesAbilityIds: ["class.commander.inspiring-attack"],
      tier: 3,
      prerequisite: "Requirement: tactician subclass",
      requiresSubclass: "subclass.commander.tactician",
      name: "Tactical Stratagem",
      body: (
        <>
          <p>
            When you use inspiring attack, you and all allies within 1 zone can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            as a free action.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.terrifying-attack",
      upgradesAbilityIds: ["class.commander.inspiring-attack"],
      tier: 3,
      prerequisite: "Requirement: warlord subclass",
      requiresSubclass: "subclass.commander.warlord",
      name: "Terrifying Attack",
      attackRoll: true,
      body: (
        <>
          <p>
            When you use inspiring attack, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the Spirit of each enemy within 1 zone. On a success, a
            target is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends), or for the scene (scene ends) on a critical
            success.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.twin-command",
      tier: 3,
      name: "Twin Command",
      body: (
        <>
          <p>
            When you use an action ability from this class that lets you target
            a single ally, such as commanding attack, you can choose a second
            ally to gain the same benefits.
          </p>
        </>
      ),
    },
    {
      id: "class.commander.uplifting-attack",
      upgradesAbilityIds: ["class.commander.inspiring-attack"],
      tier: 3,
      prerequisite: "Requirement: inspirer subclass",
      requiresSubclass: "subclass.commander.inspirer",
      name: "Uplifting Attack",
      body: (
        <>
          <p>
            When you use inspiring attack, you and all allies within 1 zone gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus (scene ends).
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
