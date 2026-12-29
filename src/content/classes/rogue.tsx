import { GrantReference } from "../../components/ClassHeader/GrantReference";
import { expandedTraining } from "./shared";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const rogue = {
  id: "class.rogue",
  name: "Rogue",
  description: (
    <p>
      Assassins, thieves, diplomats, scouts, explorers, and other talented and
      cunning heroes can all be Rogues. You rely on your wits, skills, and guile
      to help your allies. Play a rogue if you want to play a nimble combatant
      with plenty of talents outside of combat.
    </p>
  ),
  stats: {
    themes: ["theme.martial"],
    defenses: ["Guard"],
    hp: 12,
    recoveries: 7,
    armor: ["Light armor"],
    weapons: ["Standard melee weapons", "All ranged weapons"],
  },
  equipment: (
    <li>
      <span>
        <b>Starting Equipment:</b> You gain light armor and two weapons.
      </span>
      <ul className="secondary-list">
        <li>
          <span>
            <i>Suggestion:</i> You gain light armor, a long ranged bow, and a
            standard melee blade.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.rogue.fighting-style",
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
                <Link className="internal-link" to="/fighting-styles#lurking">
                  lurking
                </Link>{" "}
                fighting style and unseen attack technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.rogue.cloak-and-dagger",
      level: 1,
      attackRoll: true,
      card: {
        name: "Cloak and Dagger",
        actType: "Action",
        descriptor: "After you attack, you safely dart to a better position.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            , and your move doesn't trigger reactions.
          </span>
        ),
      },
    },
    {
      id: "class.rogue.cunning-strike",
      level: 1,
      name: "Cunning Strike",
      body: (
        <>
          <p>
            You know how to best hurt an off-guard foe. When you{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with at least one <Modifier type="f" />, you deal additional damage
            equal to your tier. You don’t gain this additional damage when using
            a heavy melee weapon or wearing heavy armor.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.cheap-shot",
      level: 1,
      attackRoll: true,
      card: {
        name: "Cheap Shot",
        actType: "Reaction",
        descriptor:
          "You seize the opening your ally creates, striking from the flank before your foe can recover.",
        frequency: "At-will",
        trigger: (
          <span>
            You see an ally make an attack roll against a{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            creature
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            the same target if they are within your weapon's range
          </span>
        ),
      },
    },
    {
      id: "class.rogue.expertise",
      level: 1,
      themeTalentChoice: "theme.cunning",
      name: "Expertise",
      body: (
        <>
          <p>You gain a theme talent from the cunning theme.</p>
        </>
      ),
    },
    {
      id: "class.rogue.slippery",
      level: 3,
      name: "Slippery",
      body: (
        <>
          <p>
            When a creature gets a failure on an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you, you can{" "}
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
      Choose the shadow subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.rogue.shadow",
      name: "Shadow",
      subtitle: "Walker in Darkness",
      description: <p>You have a magical affinity with darkness.</p>,
      features: [
        {
          id: "subclass.rogue.shadow.umbral-techniques",
          benefit: { nightVision: true },
          level: 1,
          name: "Umbral Techniques",
          body: (
            <>
              <p>
                You gain <ToolTip preset="night" />, and you gain{" "}
                <GrantReference>the following ability:</GrantReference>
              </p>
            </>
          ),
        },
        {
          id: "subclass.rogue.shadow.shadow-leap",
          level: 1,
          grantedBy: "subclass.rogue.shadow.umbral-techniques",
          card: {
            name: "Shadow Leap",
            actType: "Maneuver",
            descriptor: "You teleport through the darkness.",
            target:
              "area in darkness within 1 zone, including another creature’s shadow",
            frequency: "At-will",
            effect: (
              <span>
                You{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#special-movement"
                >
                  teleport
                </Link>{" "}
                to the targeted area, and you gain{" "}
                <Modifier type="f" count="1" /> to your next{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.rogue.investigator",
      name: "Investigator",
      subtitle: "Master of Deduction",
      description: (
        <p>
          You intently study your environment and foes, and can use any minor
          detail to your advantage.
        </p>
      ),
      features: [
        {
          id: "subclass.rogue.investigator.eye-for-detail",
          level: 1,
          name: "Eye for Detail",
          body: (
            <>
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#study">
                  study
                </Link>{" "}
                a creature, you gain <Modifier type="f" count="1" /> on your
                next{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                against them (next turn ends). At the start of combat, you can
                study as a free action.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.rogue.swashbuckler",
      name: "Swashbuckler",
      subtitle: "Daring Duelist",
      description: <p>You fight with bravado and panache.</p>,
      features: [
        {
          id: "subclass.rogue.swashbuckler.panache",
          level: 1,
          name: "Panache",
          body: (
            <>
              <p>
                Your stylish moves build your confidence. When you{" "}
                <Link
                  className="internal-link"
                  to="/combat-abilities#overpower"
                >
                  overpower
                </Link>
                ,{" "}
                <Link className="internal-link" to="/combat-abilities#help">
                  help
                </Link>
                ,{" "}
                <Link className="internal-link" to="/combat-abilities#disrupt">
                  disrupt
                </Link>
                , or use another ability of significant style (GM’s discretion),
                you gain panache (next turn ends). When you have panache, you
                can benefit from cunning strike even without{" "}
                <Modifier type="f" /> on your{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>
                .
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.rogue.cull-the-weak",
      tier: 1,
      name: "Cull the Weak",
      body: (
        <>
          <p>
            A{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            creature is also{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            to you.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.rogue.feint-attack",
      tier: 1,
      attackRoll: true,
      card: {
        name: "Feint Attack",
        actType: "Action",
        descriptor:
          "With a clever trick, you open your foe up for a deadly attack.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , but make your{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target's Spirit
          </span>
        ),
      },
    },
    {
      id: "class.rogue.finish-the-wounded",
      tier: 1,
      name: "Finish the Wounded",
      body: (
        <>
          <p>
            You gain <Modifier type="f" count="1" /> to strike{" "}
            <ToolTip preset="shaken" /> targets.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.poisonous-attack",
      tier: 1,
      attackRoll: true,
      card: {
        name: "Poisonous Attack",
        actType: "Action",
        descriptor:
          "You quickly coat your weapon in debilitating poison as you strike.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , but you deal toxic damage instead of your weapon's normal damage
            type. On a success, the target is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "class.rogue.insightful-movement",
      tier: 2,
      prerequisite: "Requirement: investigator subclass",
      requiresSubclass: "subclass.rogue.investigator",
      card: {
        name: "Insightful Movement",
        actType: "Maneuver",
        descriptor:
          "As you dart around the battlefield, you carefully examine your surroundings.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
            , then{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>
          </span>
        ),
      },
    },
    {
      id: "class.rogue.low-blow",
      upgradesAbilityIds: ["class.rogue.cheap-shot"],
      requiresFeature: "class.rogue.cheap-shot",
      tier: 2,
      name: "Low Blow",
      body: (
        <>
          <p>
            When you get a success or higher on your strike from cheap shot, the
            target is{" "}
            <Link className="internal-link" to="/conditions#dazed">
              dazed
            </Link>{" "}
            (next turn ends).
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.meld-the-shadows",
      upgradesAbilityIds: ["subclass.rogue.shadow.shadow-leap"],
      tier: 2,
      prerequisite: "Requirement: shadow subclass",
      requiresSubclass: "subclass.rogue.shadow",
      name: "Meld the Shadows",
      body: (
        <>
          <p>
            When you use shadow leap, you become{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              invisible
            </Link>{" "}
            (next turn ends) or until you use a hostile ability.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.start-with-style",
      upgradesAbilityIds: ["subclass.rogue.swashbuckler.panache"],
      tier: 2,
      prerequisite: "Requirement: swashbuckler subclass",
      requiresSubclass: "subclass.rogue.swashbuckler",
      name: "Start with Style",
      body: (
        <>
          <p>
            You gain panache at the start of each combat encounter (next turn
            ends).
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.vanish",
      upgradesAbilityIds: ["class.rogue.slippery"],
      requiresFeature: "class.rogue.slippery",
      tier: 2,
      name: "Vanish",
      body: (
        <>
          <p>
            For your slippery feature, you can{" "}
            <Link className="internal-link" to="/combat-abilities#hide">
              hide
            </Link>{" "}
            after you move as part of the same free action.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.cunning-precision",
      tier: 3,
      card: {
        name: "Cunning Precision",
        actType: "Reaction",
        descriptor:
          "With near supernatural skill, you turn a fumble into a deadly strike.",
        frequency: "At-will",
        trigger: "You get a failure on a strike with cunning strike",
        effect: (
          <span>
            Reroll your{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            's{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            , and take your highest result
          </span>
        ),
      },
    },
    {
      id: "class.rogue.investigators-sight",
      tier: 3,
      prerequisite: "Requirement: investigator subclass",
      requiresSubclass: "subclass.rogue.investigator",
      name: "Investigator's Sight",
      body: (
        <>
          <p>
            You are always aware of your surroundings. You gain{" "}
            <ToolTip preset="blind" /> within 1 zone.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.mobile-panache",
      upgradesAbilityIds: ["subclass.rogue.swashbuckler.panache"],
      tier: 3,
      prerequisite: "Requirement: swashbuckler subclass",
      requiresSubclass: "subclass.rogue.swashbuckler",
      name: "Mobile Panache",
      body: (
        <>
          <p>
            While you have panache, you gain an extra maneuver on your turn.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.shadow-afterimage",
      upgradesAbilityIds: ["subclass.rogue.shadow.shadow-leap"],
      tier: 3,
      prerequisite: "Requirement: shadow subclass",
      requiresSubclass: "subclass.rogue.shadow",
      name: "Shadow Afterimage",
      body: (
        <>
          <p>
            When you shadow leap, you leave behind a shadowy duplicate of
            yourself (next turn ends). The duplicate has the same defenses as
            you, but disappears if it takes any damage. While the duplicate
            exists, creatures take <Modifier type="mf" count="1" /> to{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            against you.
          </p>
        </>
      ),
    },
    {
      id: "class.rogue.vicious-rhythm",
      upgradesAbilityIds: ["class.rogue.cheap-shot"],
      requiresFeature: "class.rogue.cheap-shot",
      tier: 3,
      name: "Vicious Rhythm",
      body: (
        <>
          <p>
            You gain a second reaction that you can only use for cheap shot.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
