import { expandedTraining } from "./shared";
import Monster from "../../components/Monster";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const ranger = {
  id: "class.ranger",
  name: "Ranger",
  description: (
    <p>
      Rangers are hunters that thrive at the edges of civilization where
      dangerous monsters roam. Rangers typically serve as monster hunters,
      survivalists, scouts, and guardians of nature. Play a ranger if you want
      to be an expert at tracking monsters and surviving the wilds.
    </p>
  ),
  stats: {
    themes: ["theme.nature"],
    defenses: ["Guard"],
    hp: 12,
    recoveries: 7,
    armor: ["Light armor"],
    weapons: ["All weapons"],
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
      id: "class.ranger.fighting-style",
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
                <Link className="internal-link" to="/fighting-styles#archery">
                  archery
                </Link>{" "}
                fighting style and pinning shot technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.ranger.studied-attack",
      level: 1,
      attackRoll: true,
      card: {
        name: "Studied Attack",
        actType: "Action",
        descriptor: "You observe your foe's weaknesses as you attack.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#study">
              Study
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            the same target
          </span>
        ),
      },
    },
    {
      id: "class.ranger.mark-prey",
      level: 1,
      card: {
        name: "Mark Prey",
        actType: "Maneuver",
        descriptor: "You designate an enemy to become the target of your hunt.",
        frequency: "At-will",
        target: "1 creature within 2 zones or whose tracks you discover",
        duration: <span>Until you use this ability on another creature</span>,
        effect: (
          <span>
            Target becomes your prey. When you{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            your prey, you deal additional damage equal to your tier. You also
            gain <Modifier type="f" count="1" /> on{" "}
            <Link className="internal-link" to="/rules/skills">
              skill rolls
            </Link>{" "}
            to learn about, find, or track your prey.
          </span>
        ),
      },
    },
    {
      id: "class.ranger.monster-bestiary",
      level: 1,
      bestiary: {
        picks: { 1: 2, 5: 1, 8: 1 },
        types: [
          "aberration",
          "angel",
          "beast",
          "construct",
          "dragon",
          "elemental",
          "faerie",
          "fiend",
          "giant",
          "humanoid",
          "monstrosity",
          "ooze",
          "plant",
          "undead",
        ],
      },
      name: "Monster Bestiary",
      body: (
        <>
          <p>
            You have studied certain monsters and added your notes in a growing
            bestiary. Choose two from aberration, angel, beast, construct,
            dragon, elemental, faerie, fiend, giant, humanoid, monstrosity,
            ooze, plant, or undead. You gain the following benefits against
            creatures of your chosen creature types:
          </p>
          <ul className="no-spacing">
            <li>
              <span>
                You can use mark prey as a free action against creature types in
                your bestiary.
              </span>
            </li>
            <li>
              <span>
                You gain <Modifier type="f" count="1" /> on{" "}
                <Link className="internal-link" to="/rules/skills">
                  skill rolls
                </Link>{" "}
                about creature types in your bestiary such as recalling
                knowledge, finding, or tracking.
              </span>
            </li>
            <li>
              <span>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#study">
                  study
                </Link>{" "}
                creature types in your bestiary, you learn another significant
                statistic of your choice.
              </span>
            </li>
          </ul>
          <p>
            At higher levels, you can pick an additional creature type at 5th
            and 8th level.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.survivalist",
      level: 1,
      themeTalentChoice: "theme.nature",
      name: "Survivalist",
      body: (
        <>
          <p>You gain a theme talent from the nature theme.</p>
        </>
      ),
    },
    {
      id: "class.ranger.favored-environment",
      level: 3,
      environments: [
        "arctic",
        "coastal",
        "desert",
        "forest",
        "mountain",
        "subterranean",
        "swamp",
      ],
      name: "Favored Environment",
      choiceBenefits: {
        arctic: { resistance: "Cold" },
        coastal: { movement: { type: "Swim", speed: 1 } },
        desert: { resistance: "Fire" },
        forest: {
          movementNote: "Ignore movement penalties from difficult zones",
        },
        mountain: { movement: { type: "Climb", speed: 1 } },
        subterranean: { nightOrBlindVision: true },
        swamp: { resistance: "Toxic" },
      },
      body: (
        <>
          <p>
            You have learned how to adapt to certain environments. Choose one of
            the following as your favored environment. You gain{" "}
            <Modifier type="f" count="1" /> on{" "}
            <Link className="internal-link" to="/rules/skills">
              skill rolls
            </Link>{" "}
            in your favored environment and another benefit depending on your
            chosen environment.
          </p>
          <ul className="no-spacing">
            <li>
              <span>
                <b>Arctic:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to cold damage.
              </span>
            </li>
            <li>
              <span>
                <b>Coastal:</b> You gain a swim speed of 1.
              </span>
            </li>
            <li>
              <span>
                <b>Desert:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to fire damage.
              </span>
            </li>
            <li>
              <span>
                <b>Forest:</b> You ignore the movement penalties from difficult
                zones.
              </span>
            </li>
            <li>
              <span>
                <b>Mountain:</b> You gain a climb speed of 1.
              </span>
            </li>
            <li>
              <span>
                <b>Subterranean:</b> You gain <ToolTip preset="night" />, or{" "}
                <ToolTip preset="blind" /> within 1 zone if you already have
                night vision.
              </span>
            </li>
            <li>
              <span>
                <b>Swamp:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to toxic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the hunter subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.ranger.hunter",
      name: "Hunter",
      subtitle: "Monster Slayer",
      description: (
        <p>You are a stalker of the wilds, the one that even monsters fear.</p>
      ),
      features: [
        {
          id: "subclass.ranger.hunter.stalkers-fury",
          level: 1,
          name: "Stalker’s Fury",
          body: (
            <>
              <p>
                You gain <Modifier type="f" count="1" /> to{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                the target of your mark prey.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.ranger.beastheart",
      name: "Beastheart",
      subtitle: "Animal Friend",
      description: (
        <p>
          You call upon a primordial beast spirit to assist you in your hunt.
        </p>
      ),
      features: [
        {
          id: "subclass.ranger.beastheart.primal-beast",
          level: 1,
          creature: (
            <Monster
              name="Primal Beast"
              type="Medium Animal"
              hp="8 per your tier"
              evn="10 + PB"
              // mgt="12 + PB"
              res="8 + PB"
              pb="PB"
              basicMelee="PB physical"
              speeds="fly 1 (Air only), swim 1 (Water only)"
              traits={[
                {
                  name: "Aquatic (Water only)",
                  description: "The primal beast can breathe only underwater.",
                },
                {
                  name: "Pounce (Land only)",
                  description:
                    "When the primal beast gets a success on a melee strike, the target is knocked prone.",
                },
              ]}
              summons
            />
          ),
          companionTypes: ["air", "water", "land"],
          name: "Primal Beast",
          body: (
            <>
              <p>
                You have formed a connection with a single primal spirit (air,
                water, or land based animal) in the shape of a beast that
                accompanies you as your ally.
              </p>
              <p>
                In combat, once per turn, you can use a maneuver to command your
                primal beast to use an action or maneuver, and it uses your
                reaction. The primal beast <ToolTip preset="heals" /> equal to
                its <ToolTip preset="shakenVal" /> when you heal by spending a
                recovery. When the primal beast is reduced to 0 hit points, it
                dies, but you can resummon it at full hit points during a short
                rest by spending a recovery. After a{" "}
                <Link className="internal-link" to="/rules/adventuring#resting">
                  safe rest
                </Link>
                , you can freely resummon the primal beast and change the type
                of primal beast.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.ranger.warden",
      name: "Warden",
      subtitle: "Protector of the Wilds",
      description: (
        <p>
          Unlike other rangers that stalk their prey, you focus on protecting
          others from wilderness threats.
        </p>
      ),
      features: [
        {
          id: "subclass.ranger.warden.warden-training",
          benefit: { hp: 14, recoveries: 8, armor: ["Heavy armor", "Shields"] },
          level: 1,
          name: "Warden Training",
          body: (
            <>
              <p>You gain the following benefits:</p>
              <ul>
                <li>
                  <span>
                    Your starting hit points increase to 14, and your recoveries
                    increase to 8.
                  </span>
                </li>
                <li>
                  <span>You gain training in heavy armor and shields.</span>
                </li>
                <li>
                  <span>
                    The target of your mark prey is also{" "}
                    <Link className="internal-link" to="/conditions#taunted">
                      taunted
                    </Link>{" "}
                    by you.
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.ranger.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.ranger.natures-magic",
      tier: 1,
      traditionChoice: ["nature"],
      name: "Nature's Magic",
      body: (
        <>
          <p>
            You learn the{" "}
            <Link className="internal-link" to="/battle-spells#nature">
              nature
            </Link>{" "}
            tradition.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.relentless-hunter",
      tier: 1,
      name: "Relentless Hunter",
      body: (
        <>
          <p>
            When you see the target of your mark prey die or surrender, you can
            use mark prey as a free action.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.spring-the-trap",
      tier: 1,
      attackRoll: true,
      card: {
        name: "Spring the Trap",
        actType: "Reaction",
        descriptor: "When your prey is distracted, you bring them down.",
        trigger: (
          <span>
            You see your prey{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            , or use a ranged or magical ability within 1 zone
          </span>
        ),
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            your prey if they are within your weapon's range
          </span>
        ),
      },
    },
    {
      id: "class.ranger.study-prey",
      tier: 1,
      card: {
        name: "Study Prey",
        actType: "Maneuver",
        descriptor:
          "As you find your prey, you quickly recall any information to help best defeat them.",
        frequency: "At-will",
        effect: (
          <span>
            Mark prey, then{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>{" "}
            your prey
          </span>
        ),
      },
    },
    {
      id: "class.ranger.diverse-pathfinder",
      tier: 2,
      repeatable: true,
      additionalChoices: { environments: 1, creatureTypes: 2 },
      name: "Diverse Pathfinder",
      body: (
        <>
          <p>
            Choose another environment for favored environment or two creature
            types for monster bestiary. You can take this class talent multiple
            times.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.dual-predators",
      tier: 2,
      prerequisite: "Requirement: beastheart subclass",
      requiresSubclass: "subclass.ranger.beastheart",
      name: "Dual Predators",
      body: (
        <>
          <p>
            When you use mark prey, you can command your primal beast. Your
            primal beast also gains the mark prey damage bonus to{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            your prey.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.hunters-defenses",
      tier: 2,
      prerequisite: "Requirement: hunter subclass",
      requiresSubclass: "subclass.ranger.hunter",
      name: "Hunter’s Defenses",
      body: (
        <>
          <p>
            You gain <Modifier type="f" count="1" /> to{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome rolls
            </Link>{" "}
            against effects caused by the target of your mark prey. Your marked
            prey also takes <Modifier type="mf" count="1" /> to{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            against you.
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.studious-slayer",
      tier: 2,
      name: "Studious Slayer",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>{" "}
            a creature, you gain <Modifier type="f" count="1" /> to your next{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the creature (next turn ends).{" "}
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.wardens-grasp",
      tier: 2,
      prerequisite: "Requirement: warden subclass",
      requiresSubclass: "subclass.ranger.warden",
      card: {
        name: "Warden’s Grasp",
        actType: "Reaction",
        descriptor:
          "As your prey escapes or harms your friend, you use the powers of nature to pull them back.",
        frequency: "At-will",
        keywords: "Magical, Range",
        trigger: (
          <span>
            You see the target of your mark prey within 1 zone{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            or damage an ally
          </span>
        ),
        effect: (
          <span>
            Target is pulled to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            with you
          </span>
        ),
      },
    },
    {
      id: "class.ranger.double-prey",
      tier: 3,
      name: "Double Prey",
      body: (
        <>
          <p>When you mark prey, choose two creatures.</p>
        </>
      ),
    },
    {
      id: "class.ranger.predator-sight",
      tier: 3,
      name: "Predator Sight",
      body: (
        <>
          <p>
            You are supernaturally aware of the target of your mark prey. You
            always know their location, even if they’re{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              hidden, invisible, or have cover.
            </Link>
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.undying-companion",
      tier: 3,
      prerequisite: "Requirement: beastheart subclass",
      requiresSubclass: "subclass.ranger.beastheart",
      card: {
        name: "Undying Companion",
        actType: "Free",
        descriptor: "You call upon your spirit ally to stay in the fight.",
        frequency: "Encounter",
        keywords: "Magical",
        trigger: "Your primal beast is reduced to 0 hit points",
        effect: (
          <span>
            Your primal beast <ToolTip preset="heals" /> equal to their{" "}
            <ToolTip preset="shakenVal" />
          </span>
        ),
      },
    },
    {
      id: "class.ranger.predators-camouflage",
      tier: 3,
      prerequisite: "Requirement: hunter subclass",
      requiresSubclass: "subclass.ranger.hunter",
      name: "Predator's Camouflage",
      body: (
        <>
          <p>
            When you use mark prey, you become{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              invisible
            </Link>{" "}
            (next turn ends).
          </p>
        </>
      ),
    },
    {
      id: "class.ranger.wardens-vigor",
      tier: 3,
      prerequisite: "Requirement: warden subclass",
      requiresSubclass: "subclass.ranger.warden",
      name: "Warden's Vigor",
      body: (
        <>
          <p>
            When you use mark prey you gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your tier. While you have a prey, you regain these same
            temporary hit points at the start of each turn.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
