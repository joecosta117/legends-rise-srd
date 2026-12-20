import { expandedTraining } from "./shared";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const warrior = {
  id: "class.warrior",
  name: "Warrior",
  description: (
    <p>
      Soldiers, gladiators, mercenaries, noble knights, and more can all be
      Warriors. You rely on martial prowess to eliminate any dangers while
      weathering incoming violence. Play a warrior if you want to be a tough
      fighter that is skilled with weapons.
    </p>
  ),
  core: (
    <>
      <h2>Core Features</h2>
      <ul style={{ marginTop: "10px" }}>
        <li>
          <span>
            <b>Theme:</b> Martial
          </span>
        </li>
        <li>
          <span>
            <b>Defense Bonus:</b> +1 to Guard
          </span>
        </li>
        <li>
          <span>
            <b>Starting Hit Points:</b> 14
          </span>
        </li>
        <li>
          <span>
            <b>Recoveries:</b> 8
          </span>
        </li>
        <li>
          <span>
            <b>Training:</b> Light armor, heavy armor, shields, and all weapons
          </span>
        </li>
        <li>
          <span>
            <b>Starting Equipment:</b> You gain one armor, one weapon, and
            either a shield or weapon.
          </span>
          <ul className="secondary-list">
            <li>
              <span>
                <i>Suggestion:</i> You gain heavy armor, a standard melee blade,
                and a shield.
              </span>
            </li>
          </ul>
        </li>
      </ul>
    </>
  ),
  features: [
    {
      id: "class.warrior.fighting-style",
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
                <Link className="internal-link" to="/fighting-styles#bastion">
                  bastion
                </Link>{" "}
                fighting style and guard attack technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.warrior.precision-attack",
      level: 1,
      card: {
        name: "Precision Attack",
        actType: "Action",
        descriptor:
          "You attack with unerring accuracy from countless hours of practice.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with <Modifier type="f" count="1" />
          </span>
        ),
      },
    },
    {
      id: "class.warrior.comeback-attack",
      level: 1,
      card: {
        name: "Comeback Attack",
        actType: "Action",
        descriptor: "You pull yourself together as you attack.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            Spend a recovery then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
          </span>
        ),
      },
    },
    {
      id: "class.warrior.interrupt-attack",
      level: 1,
      card: {
        name: "Interrupt Attack",
        actType: "Reaction",
        descriptor:
          "As you see your foe distracted, you strike with your weapon.",
        frequency: "At-will",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            , or use a range or magical ability
          </span>
        ),
        keywords: "Melee",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            the triggering creature
          </span>
        ),
      },
    },
    {
      id: "class.warrior.indomitable",
      level: 3,
      name: "Indomitable",
      body: (
        <>
          <p>
            You shrug off harmful effects more easily than most. You make{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome rolls
            </Link>{" "}
            against effects at the start of your turn, instead of at the end.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the slayer subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.warrior.slayer",
      name: "Slayer",
      subtitle: "Relentless Destroyer",
      description: (
        <p>
          You focus your fighting tactics on pure offense, hoping to finish off
          foes as quickly as possible.
        </p>
      ),
      features: [
        {
          id: "subclass.warrior.slayer.super-critical",
          level: 1,
          name: "Super Critical",
          body: (
            <>
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                , and you roll a 20 or your{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                total is 10 or more over the target’s defense, you achieve a
                super critical. This is a critical success, but instead of
                adding your proficiency bonus to the damage, you add double your
                proficiency bonus.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.warrior.juggernaut",
      name: "Juggernaut",
      subtitle: "Unstoppable Force",
      description: <p>You are a nearly invincible force on the battlefield.</p>,
      features: [
        {
          id: "subclass.warrior.juggernaut.unstoppable",
          level: 1,
          name: "Unstoppable",
          body: (
            <>
              <p>
                You gain <Modifier type="f" count="1" /> to{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome rolls
                </Link>
                , and your Guard and Spirit both increase by +1.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.warrior.weapon-master",
      name: "Weapon Master",
      subtitle: "Peerless Combatant",
      description: (
        <p>You use well practiced maneuvers to throw off your foes.</p>
      ),
      features: [
        {
          id: "subclass.warrior.weapon-master.extraordinary-technique",
          level: 1,
          name: "Extraordinary Technique",
          body: (
            <>
              <p>
                When you get a success on a{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                , you can apply the critical effect of your weapon’s weapon
                group.
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.warrior.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.warrior.greater-interrupt",
      tier: 1,
      name: "Greater Interrupt",
      body: (
        <>
          <p>
            When you get a critical success on interrupt attack, you negate the
            triggering ability.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.tough",
      tier: 1,
      name: "Tough",
      body: (
        <>
          <p>
            Your maximum hit points increase by your proficiency bonus and your
            recoveries increase by +1.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.unmatched-precision",
      tier: 1,
      name: "Unmatched Precision",
      body: (
        <>
          <p>
            When you roll a <Modifier type="f" /> on an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            , you can reroll the <Modifier type="f" /> and take the highest
            result.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.warriors-charge",
      tier: 1,
      name: "Warrior's Charge",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#charge">
              charge
            </Link>
            , instead of a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            you can use comeback attack, precision attack, or a technique from
            your fighting styles that takes an action, but doesn’t include the
            charge action.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.comeback-technique",
      tier: 2,
      name: "Comeback Technique",
      body: (
        <>
          <p>
            When you use comeback attack, you can use a technique that takes an
            action instead of a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.expanded-techniques",
      tier: 2,
      prerequisite: "Requirement: weapon master subclass",
      requiresSubclass: "subclass.warrior.weapon-master",
      training: { choose: 2, from: ["style", "technique"] },
      name: "Expanded Techniques",
      body: (
        <>
          <p>
            Learn two{" "}
            <Link className="internal-link" to="/fighting-styles">
              fighting styles
            </Link>{" "}
            or techniques, in any combination.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.undying",
      tier: 2,
      prerequisite: "Requirement: juggernaut subclass",
      requiresSubclass: "subclass.warrior.juggernaut",
      name: "Undying",
      body: (
        <>
          <p>
            When you are <ToolTip preset="shaken" />, but not unconscious, you
            gain <ToolTip preset="regen" /> equal to your tier.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.unerring-accuracy",
      tier: 2,
      prerequisite: "Requirement: slayer subclass",
      requiresSubclass: "subclass.warrior.slayer",
      name: "Unerring Accuracy",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with <Modifier type="f" />, increase the number of{" "}
            <Modifier type="f" /> by +1.{" "}
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.unyielding",
      tier: 2,
      name: "Unyielding",
      body: (
        <>
          <p>
            When you make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            to end an effect on yourself, add your proficiency bonus to the
            roll.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.greater-technique",
      tier: 3,
      name: "Greater Technique",
      body: (
        <>
          <p>
            When you use a technique ability that has an effect on a success,
            you still get the effect on a failure.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.juggernauts-comeback",
      tier: 3,
      prerequisite: "Requirement: juggernaut subclass",
      requiresSubclass: "subclass.warrior.juggernaut",
      name: "Juggernaut's Comeback",
      body: (
        <>
          <p>
            When you use comeback attack, you end all negative conditions on
            yourself.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.mega-critical",
      tier: 3,
      prerequisite: "Requirement: slayer subclass",
      requiresSubclass: "subclass.warrior.slayer",
      name: "Mega Critical",
      body: (
        <>
          <p>
            Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , you can change the result of a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            into a super critical.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.swift-interrupt",
      tier: 3,
      name: "Swift Interrupt",
      body: (
        <>
          <p>
            You gain a second reaction that you can only use to interrupt
            attack.
          </p>
        </>
      ),
    },
    {
      id: "class.warrior.weapon-flexibility",
      tier: 3,
      prerequisite: "Requirement: weapon master subclass",
      requiresSubclass: "subclass.warrior.weapon-master",
      name: "Weapon Flexibility",
      body: (
        <>
          <p>
            Choose a critical effect from a weapon group. When you apply a
            critical effect on a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , you can choose the weapon’s normal weapon group critical effect or
            the chosen critical effect.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
