import { expandedTraining } from "./shared";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const seeker = {
  id: "class.seeker",
  name: "Seeker",
  description: (
    <p>
      Seekers are mystical warriors who draw upon spirit and discipline to fight
      with supernatural precision. Ever striving for harmony within themselves
      and the world, they blur the line between the physical and the spiritual
      as they unleash strikes beyond mortal limits. Play a seeker if you want to
      channel inner power like a Jedi or wuxia hero, striking with afterimages,
      psychic energy, and essence-infused blows.
    </p>
  ),
  stats: {
    themes: ["theme.martial"],
    defenses: ["Guard", "Spirit"],
    hp: 14,
    recoveries: 8,
    armor: ["Light armor"],
    weapons: ["All weapons"],
  },
  equipment: (
    <li>
      <span>
        <b>Starting Equipment:</b> You gain one armor and two weapons.
      </span>
      <ul className="secondary-list">
        <li>
          <span>
            <i>Suggestion:</i> You gain light armor, a standard melee blade, and
            a long ranged bow.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.seeker.fighting-style",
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
                <Link className="internal-link" to="/fighting-styles#brawling">
                  brawling
                </Link>{" "}
                fighting style and shoving kick technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.seeker.spirit-strike",
      level: 1,
      attackRoll: true,
      card: {
        name: "Spirit Strike",
        actType: "Action",
        descriptor:
          "You cut not the body but the soul, your weapon passing into the foe’s spirit.",
        frequency: "At-will",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , dealing psychic damage instead of your weapon's normal damage
            type. Make your attack roll against the target's Spirit instead of
            Guard.
          </span>
        ),
      },
    },
    {
      id: "class.seeker.shatter-essence",
      level: 1,
      attackRoll: true,
      card: {
        name: "Shatter Essence",
        actType: "Action",
        descriptor:
          "You strike at the very essence of a foe, throwing their spirit into turmoil.",
        frequency: "Encounter",
        keywords: "Escalation, Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , dealing psychic damage instead of your weapon's normal damage
            type. Make your attack roll against the target's Spirit instead of
            Guard. On a success, the target is also{" "}
            <Link className="internal-link" to="/conditions#dazed">
              dazed
            </Link>{" "}
            (scene ends).
          </span>
        ),
      },
    },
    {
      id: "class.seeker.mystic-deflection",
      level: 1,
      card: {
        name: "Mystic Deflection",
        actType: "Reaction",
        descriptor:
          "You turn aside the strike with focused will, sending a lash of psychic force back at your attacker.",
        frequency: "At-will",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            made against you
          </span>
        ),
        keywords: "Magical",
        effect: (
          <span>
            Triggering attack roll against only you takes{" "}
            <Modifier type="mf" count="1" />. If the attack roll is a failure,
            then the triggering attacker takes psychic damage equal to your
            proficiency bonus.
          </span>
        ),
      },
    },
    {
      id: "class.seeker.seeker-speed",
      benefit: { speed: 1 },
      level: 3,
      name: "Seeker Speed",
      body: (
        <>
          <p>
            You can draw upon your inner essence to move incredibly fast. Your
            speeds increase by +1.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the sentinel subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.seeker.sentinel",
      name: "Sentinel",
      subtitle: "Guardian of the Balance",
      description: (
        <p>
          You protect the balance between your world and other realms, and
          harness your inner essence to defend others.
        </p>
      ),
      features: [
        {
          id: "subclass.seeker.sentinel.ally-deflection",
          upgradesAbilityIds: ["class.seeker.mystic-deflection"],
          level: 1,
          name: "Ally Deflection",
          body: (
            <>
              <p>
                Your mystic deflection ability gains the following trigger: "You
                see an attack roll made against an ally within 1 zone." When
                used in this way, apply the ability's <Modifier type="mf" /> on
                the attack roll against your ally.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.seeker.sage",
      name: "Sage",
      subtitle: "Master of Inner Essence",
      description: (
        <p>
          You have dedicated your life to mastering the spiritual arts, and have
          unlocked esoteric methods of channeling your essence.
        </p>
      ),
      features: [
        {
          id: "subclass.seeker.sage.manipulate-essence",
          level: 1,
          card: {
            name: "Manipulate Essence",
            actType: "Maneuver",
            descriptor:
              "You focus your inner essence on a target, aiding or disrupting their spiritual balance.",
            frequency: "At-will",
            target: "1 creature within 1 zone",
            keywords: "Magical, Range",
            duration: "Focus until scene ends",
            effect: (
              <span>
                If the target is an ally, they gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your proficiency bonus at the start of their turns. If
                the target is an enemy, then once per turn when they take
                damage, they take additional damage equal to your tier.
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.seeker.echo-warrior",
      name: "Echo Warrior",
      subtitle: "Warrior of Many Selves",
      description: (
        <p>
          You have learned to harness your essence to manifest spiritual echoes
          of yourself.
        </p>
      ),
      features: [
        {
          id: "subclass.seeker.echo-warrior.spirit-echo",
          level: 1,
          card: {
            name: "Spirit Echo",
            actType: "Action",
            descriptor:
              "You leave behind an afterimage of yourself that you lashes out at your enemies.",
            frequency: "At-will",
            keywords: "Magical, Range",
            target: "1 creature within 1 zone",
            duration: "Focus until scene ends",
            defense: "Spirit",
            damage: "2 psychic damage per your tier",
            effect: (
              <span>
                <span>
                  When you focus on this ability, you can move your echo up to 1
                  zone to become{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  to a creature and then make this ability's{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against that creature. Your echo has defenses equal to yours.
                  When your echo takes damage, you instead take the damage as
                  direct damage. If you and your echo take damage from the same
                  effect, only you take the damage.
                </span>
              </span>
            ),
          },
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.seeker.essence-blast",
      tier: 1,
      card: {
        name: "Essence Blast",
        actType: "Action",
        descriptor:
          "You release a concentrated blast of your inner essence at a foe that scrambles their mind.",
        frequency: "At-will",
        target: "1 creature within 3 zones",
        defense: "Spirit",
        keywords: "Magical, Range",
        damage: "3 psychic damage per your tier",
        critical: (
          <span>
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "class.seeker.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.seeker.force-shift",
      tier: 1,
      card: {
        name: "Force Shift",
        actType: "Action",
        descriptor:
          "You have mastered minor telekinesis to reposition your foes.",
        frequency: "At-will",
        target: "1d4+1 enemies within your zone",
        defense: "Guard",
        keywords: "Magical",
        critical: (
          <span>
            Same as a success, and target falls{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
        success:
          "Target is pulled to become engaged with you or shoved within their zone",
      },
    },
    {
      id: "class.seeker.greater-shatter",
      upgradesAbilityIds: ["class.seeker.shatter-essence"],
      tier: 1,
      name: "Greater Shatter",
      body: (
        <>
          <p>
            When you get a success on your shatter essence ability, the target
            is also{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            while dazed.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.phase-rush",
      tier: 1,
      card: {
        name: "Phase Rush",
        actType: "Maneuver",
        descriptor:
          "You step into the spirit realm as you dart across the battlefield.",
        frequency: "At-will",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            and you have{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              phasing
            </Link>{" "}
            during this movement
          </span>
        ),
      },
    },
    {
      id: "class.seeker.dimensional-echo",
      upgradesAbilityIds: ["subclass.seeker.echo-warrior.spirit-echo"],
      tier: 2,
      prerequisite: "Requirement: echo warrior subclass",
      requiresSubclass: "subclass.seeker.echo-warrior",
      name: "Dimensional Echo",
      body: (
        <>
          <p>
            When you focus on your spirit echo ability, you can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            to swap places with your echo.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.effortless-manipulations",
      upgradesAbilityIds: ["subclass.seeker.sage.manipulate-essence"],
      tier: 2,
      prerequisite: "Requirement: sage subclass",
      requiresSubclass: "subclass.seeker.sage",
      name: "Effortless Manipulations",
      body: (
        <>
          <p>
            If the target of your manipulate essence ability is within 1 zone of
            you, then you don't need to focus on this ability.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.expanded-telekinesis",
      tier: 2,
      name: "Expanded Telekinesis",
      body: (
        <>
          <p>
            You can{" "}
            <Link className="internal-link" to="/combat-abilities#overpower">
              overpower
            </Link>{" "}
            with a range of 1 zone, and it gains the magical and range keywords
            for you.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.purge-essence",
      tier: 2,
      card: {
        name: "Purge Essence",
        actType: "Maneuver",
        descriptor: "You harmonize your spirit to cleanse your body and mind.",
        frequency: "At-will",
        keywords: "Magical",
        effect: <span>End one condition affecting you.</span>,
      },
    },
    {
      id: "class.seeker.spirit-jaunt",
      tier: 2,
      prerequisite: "Requirement: sentinel subclass",
      requiresSubclass: "subclass.seeker.sentinel",
      attackRoll: true,
      card: {
        name: "Spirit Jaunt",
        actType: "Action",
        descriptor:
          "Your spirit dashes forward, and as you rematerialize, your attack demands your foe's attention.",
        frequency: "At-will",
        keywords: "Magical, Range",
        effect: (
          <span>
            <Link className="internal-link" to="/rules/combat#special-movement">
              Teleport
            </Link>{" "}
            up to 1 zone away, then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            . On a success or higher, the target is{" "}
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "class.seeker.dual-manipulations",
      upgradesAbilityIds: ["subclass.seeker.sage.manipulate-essence"],
      tier: 3,
      prerequisite: "Requirement: sage subclass",
      requiresSubclass: "subclass.seeker.sage",
      name: "Dual Manipulations",
      body: (
        <>
          <p>
            When you use your manipulate essence ability, you can target two
            creatures.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.sacrifice-echo",
      tier: 3,
      prerequisite: "Requirement: echo warrior subclass",
      requiresSubclass: "subclass.seeker.echo-warrior",
      card: {
        name: "Sacrifice Echo",
        actType: "Reaction",
        descriptor:
          "You sacrifice your spirit echo to absorb the harm dealt to you.",
        frequency: "At-will",
        trigger: "You take damage while your spirit echo is active",
        keywords: "Magical",
        effect:
          "Your spirit echo disappears, and you negate the triggering damage.",
      },
    },
    {
      id: "class.seeker.spirit-sight",
      tier: 3,
      name: "Spirit Sight",
      body: (
        <>
          <p>
            You can see the inner essence of all creatures. You have{" "}
            <ToolTip preset="blind" /> within 1 zone.
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.total-harmony",
      benefit: { defenses: ["Guard", "Spirit"] },
      tier: 3,
      name: "Total Harmony",
      body: (
        <>
          <p>
            You have achieved mastery of your body and mind. Your Guard and
            Spirit both increase by +1, and you have{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              phasing
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      id: "class.seeker.vigilant-sentinel",
      upgradesAbilityIds: ["class.seeker.mystic-deflection"],
      requiresFeature: "class.seeker.mystic-deflection",
      tier: 3,
      prerequisite: "Requirement: sentinel subclass",
      requiresSubclass: "subclass.seeker.sentinel",
      name: "Vigilant Sentinel",
      body: (
        <>
          <p>
            You get a second reaction that you can only use for mystic
            deflection.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
