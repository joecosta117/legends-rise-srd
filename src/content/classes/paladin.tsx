import { expandedTraining } from "./shared";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const paladin = {
  id: "class.paladin",
  name: "Paladin",
  description: (
    <p>
      Paladins are warriors empowered by the divine to serve as militant
      champions of a specific god or oath. Devoted to their cause, paladins
      almost zealously carry out their mission, which can be rooting out evil or
      protecting the innocent. Play a paladin if you want to be a divine fighter
      that smites their foes and heals their allies.
    </p>
  ),
  stats: {
    themes: ["theme.divine"],
    defenses: ["Guard", "Spirit"],
    hp: 14,
    recoveries: 8,
    armor: ["Light armor", "Heavy armor", "Shields"],
    weapons: ["All weapons"],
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
            a shield.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.paladin.fighting-style",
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
                <Link
                  className="internal-link"
                  to="/fighting-styles#protective"
                >
                  protective
                </Link>{" "}
                fighting style and challenging attack technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.paladin.protective-smite",
      level: 1,
      attackRoll: true,
      card: {
        name: "Protective Smite",
        actType: "Action",
        descriptor: "As you attack your foe, you shield an ally with grace.",
        frequency: "At-will",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , dealing holy or unholy damage (your choice) instead of your
            weapon's normal damage type. On a success, choose a creature within
            your zone to gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your tier (scene ends).
          </span>
        ),
      },
    },
    {
      id: "class.paladin.divine-smite",
      level: 1,
      attackRoll: true,
      card: {
        name: "Divine Smite",
        actType: "Action",
        descriptor: "You channel the powers of the divine into your attack.",
        frequency: "Encounter",
        keywords: "Escalation, Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , dealing holy or unholy damage (your choice) instead of your
            weapon's normal damage type, and you deal 3 additional damage per
            your tier.
          </span>
        ),
      },
    },
    {
      id: "class.paladin.restorative-touch",
      level: 1,
      card: {
        name: "Restorative Touch",
        actType: "Maneuver",
        descriptor:
          "With a touch, you sacrifice some of your energy to soothe a friend.",
        frequency: "At-will",
        target: "1 creature you can touch",
        keywords: "Magical, Melee",
        effect: (
          <span>
            Expend a recovery for the target to <ToolTip preset="heal" /> equal
            to your <ToolTip preset="shakenVal" />, and they can make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            against an effect or end an effect with a duration of (next turn
            ends).
          </span>
        ),
      },
    },
    {
      id: "class.paladin.blessed-aura",
      level: 3,
      name: "Blessed Aura",
      body: (
        <>
          <p>
            You radiate divine power that shields all. You and allies within
            your zone gain <Modifier type="f" count="1" /> to{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome rolls
            </Link>
            .
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the guardian subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.paladin.guardian",
      name: "Guardian",
      subtitle: "Divine Protector",
      description: <p>You have sworn to protect others from harm.</p>,
      features: [
        {
          id: "subclass.paladin.guardian.divine-shield",
          level: 1,
          card: {
            name: "Divine Shield",
            actType: "Reaction",
            descriptor: "You ward an ally with your divine powers.",
            frequency: "At-will",
            keywords: "Magical",
            trigger: "You see an ally within your zone take damage",
            effect: (
              <span>
                You reduce the triggering damage by your proficiency bonus
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.paladin.avenger",
      name: "Avenger",
      subtitle: "Zealous Hunter",
      description: (
        <p>
          You are empowered by an oath to destroy your sworn enemies or foes of
          your god.
        </p>
      ),
      features: [
        {
          id: "subclass.paladin.avenger.oath-of-vengeance",
          level: 1,
          card: {
            name: "Oath of Vengeance",
            actType: "Maneuver",
            descriptor: "You declare a foe the target of your divine wrath.",
            frequency: "At-will",
            target: "1 creature within 1 zone",
            keywords: "Magical",
            duration:
              "Until the creature is killed, surrenders, or you use this ability again",
            effect: (
              <span>
                You gain <Modifier type="f" count="1" /> on{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack rolls
                </Link>{" "}
                against the target
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.paladin.censor",
      name: "Censor",
      subtitle: "Judge of the Unworthy",
      description: (
        <p>You have sworn to carry out judgement against the unworthy.</p>
      ),
      features: [
        {
          id: "subclass.paladin.censor.gaze-of-judgement",
          level: 1,
          card: {
            name: "Gaze of Judgement",
            actType: "Reaction",
            descriptor: "Your eyes radiate divine condemnation.",
            frequency: "At-will",
            keywords: "Magical",
            trigger: "A creature within your zone makes a roll",
            effect: (
              <span>
                Triggering roll takes <Modifier type="mf" count="1" />{" "}
              </span>
            ),
          },
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.paladin.burning-smite",
      upgradesAbilityIds: ["class.paladin.divine-smite"],
      tier: 1,
      name: "Burning Smite",
      body: (
        <>
          <p>
            Divine smite sets your foe ablaze. On a success, the target takes{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            damage equal to your tier. The damage type matches the one chosen
            for divine smite.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.communal-restoration",
      upgradesAbilityIds: ["class.paladin.restorative-touch"],
      requiresFeature: "class.paladin.restorative-touch",
      tier: 1,
      name: "Communal Restoration",
      body: (
        <>
          <p>
            When you use restorative touch on an ally, you also{" "}
            <ToolTip preset="heal" /> equal to half your{" "}
            <ToolTip preset="shakenVal" />
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.divine-magic",
      tier: 1,
      traditionChoice: ["holy", "unholy"],
      name: "Divine Magic",
      body: (
        <>
          <p>
            You learn the{" "}
            <Link className="internal-link" to="/battle-spells#holy">
              holy
            </Link>{" "}
            or{" "}
            <Link className="internal-link" to="/battle-spells#unholy">
              unholy
            </Link>{" "}
            tradition.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.paladin.punishing-smite",
      tier: 1,
      attackRoll: true,
      card: {
        name: "Punishing Smite",
        actType: "Action",
        descriptor:
          "With your attack, you summon a heavenly spirit to punish your foe if they harm others.",
        frequency: "At-will",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , dealing holy or unholy damage (your choice) instead of your
            weapon's normal damage type, and the target is marked (next turn
            ends). If the marked target makes an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against a creature other than you, they take holy or unholy (your
            choice) damage equal to your proficiency bonus.
          </span>
        ),
      },
    },
    {
      id: "class.paladin.blinding-smite",
      upgradesAbilityIds: ["class.paladin.divine-smite"],
      tier: 2,
      prerequisite: "Requirement: censor subclass",
      requiresSubclass: "subclass.paladin.censor",
      name: "Blinding Smite",
      body: (
        <>
          <p>
            Your smite punishes a foe's vision. On a success of divine smite,
            the target is{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              blinded
            </Link>{" "}
            (next turn ends), or blinded (scene ends) on a critical success.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.divine-martyr",
      upgradesAbilityIds: ["subclass.paladin.guardian.divine-shield"],
      tier: 2,
      prerequisite: "Requirement: guardian subclass",
      requiresSubclass: "subclass.paladin.guardian",
      name: "Divine Martyr",
      body: (
        <>
          <p>
            When you use divine shield, you can take all the remaining damage as
            direct damage instead of your ally.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.purifying-touch",
      upgradesAbilityIds: ["class.paladin.restorative-touch"],
      requiresFeature: "class.paladin.restorative-touch",
      tier: 2,
      anchor: "talents/purifying-touch",
      name: "Cleansing Touch",
      body: (
        <>
          <p>
            When you use restorative touch, you can immediately end one
            condition on the target.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.triumphant-blessing",
      tier: 2,
      name: "Triumphant Blessing",
      body: (
        <>
          <p>
            When you or an ally within your zone gets a success on an overcome
            roll, they gain{" "}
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
      id: "class.paladin.vengeful-reprisal",
      tier: 2,
      prerequisite: "Requirement: avenger subclass",
      requiresSubclass: "subclass.paladin.avenger",
      attackRoll: true,
      card: {
        name: "Vengeful Reprisal",
        actType: "Reaction",
        descriptor:
          "You punish your sworn enemy for escaping or attacking your friend.",
        frequency: "At-will",
        keywords: "Magical",
        trigger: (
          <span>
            You see the target of your oath of vengeance{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            ,{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>
            , or make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against an ally
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            your oath of vengeance target. If the creature is within 1 zone, you
            can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to them before you strike.
          </span>
        ),
      },
    },
    {
      id: "class.paladin.avengers-aura",
      tier: 3,
      prerequisite: "Requirement: avenger subclass",
      requiresSubclass: "subclass.paladin.avenger",
      name: "Avenger's Aura",
      body: (
        <>
          <p>
            Your zone is a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zone
            </Link>{" "}
            (holy or unholy damage [your choice] equal to your tier) for
            enemies.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.banishing-smite",
      upgradesAbilityIds: ["class.paladin.divine-smite"],
      tier: 3,
      name: "Banishing Smite",
      body: (
        <>
          <p>
            When you use divine smite on a target not from this realm, you can
            choose to banish your foe. On a success, the target returns to their
            home realm (next turn ends), or for the scene on a critical success.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.omnipresent-shield",
      upgradesAbilityIds: ["subclass.paladin.guardian.divine-shield"],
      tier: 3,
      prerequisite: "Requirement: guardian subclass",
      requiresSubclass: "subclass.paladin.guardian",
      name: "Omnipresent Shield",
      body: (
        <>
          <p>
            You get a second reaction that you can only use for divine shield.
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.rejuvenating-touch",
      upgradesAbilityIds: ["class.paladin.restorative-touch"],
      requiresFeature: "class.paladin.restorative-touch",
      tier: 3,
      name: "Rejuvenating Touch",
      body: (
        <>
          <p>
            When you use restorative touch, the target gains temporary hit
            points equal to your tier at the start of each of their turns (scene
            ends).
          </p>
        </>
      ),
    },
    {
      id: "class.paladin.relentless-judgement",
      upgradesAbilityIds: ["subclass.paladin.censor.gaze-of-judgement"],
      tier: 3,
      prerequisite: "Requirement: censor subclass",
      requiresSubclass: "subclass.paladin.censor",
      name: "Relentless Judgement",
      body: (
        <>
          <p>
            You get a second reaction that you can only use for gaze of
            judgement.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
