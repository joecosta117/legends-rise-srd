import { ClassReferenceLink } from "../../components/ClassHeader/ClassReferenceLink";
import fortune from "../../assets/fortune-icon-v2.png";
import misfortune from "../../assets/misfortune-icon-v2.png";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { PublishedClass } from "./types";

export const bard = {
  id: "class.bard",
  name: "Bard",
  description: (
    <p>
      Bards are performers who weave magic through words, music, and art to
      inspire allies, bewitch foes, and shape the battlefield. A bard might be a
      traveling artist, a charismatic swashbuckler, or a wandering scholar who
      has uncovered the ancient magic of song and storytelling. Bards complement
      their magical performances with spellcasting and martial prowess. Play a
      bard if you want to empower your allies and confound your enemies through
      magical performances.
    </p>
  ),
  core: (
    <>
      <h2>Core Features</h2>
      <ul style={{ marginTop: "10px" }}>
        <li>
          <span>
            <b>Theme:</b>{" "}
            <Link className="internal-link" to="/theme-talents">
              Arcane and Cunning
            </Link>
          </span>
        </li>
        <li>
          <span>
            <b>Defense Bonus:</b> +1 to Spirit
          </span>
        </li>
        <li>
          <span>
            <b>Starting Hit Points:</b> 12
          </span>
        </li>
        <li>
          <span>
            <b>Recoveries:</b> 7
          </span>
        </li>
        <li>
          <span>
            <b>Training:</b> Mystic robes, light armor, shields, and all weapons
          </span>
        </li>
        <li>
          <span>
            <b>Starting Equipment:</b> You gain one armor, one weapon, and an
            implement.
          </span>
          <ul className="secondary-list">
            <li>
              <span>
                <i>Suggestion:</i> You gain light armor, a standard melee blade,
                and a musical instrument as your implement.
              </span>
            </li>
          </ul>
        </li>
      </ul>
    </>
  ),
  features: [
    {
      id: "class.bard.bardic-magic",
      level: 1,
      magic: {
        mana: { "1": 1, "5": 3, "8": 5 },
        traditions: ["arcane", "enchantment", "illusion", "life", "protection"],
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [3, 6, 9],
      },
      name: "Bardic Magic",
      body: (
        <>
          <p>You weave magic through words, dance, or music.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 1, increasing to 3 at 5th level, and 5 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn one magic tradition from the
                following list:{" "}
                <Link className="internal-link" to="/battle-spells#arcane">
                  arcane
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#enchantment">
                  enchantment
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#illusion">
                  illusion
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#life">
                  life
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#protection">
                  protection
                </Link>
                . You learn a battle spell from your chosen tradition.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the enchantment magic
                    tradition. From the enchantment tradition, you learn the
                    confound thoughts and charm battle spells.
                  </span>
                </li>
              </ul>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you learn
                a battle spell or a magic tradition from the previous list.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.bard.bardic-performance",
      level: 1,
      learnPerformances: 1,
      name: "Bardic Performance",
      body: (
        <>
          <p>
            You weave music, art, or dance to magically inspire allies or hinder
            your foes with demonstrations called bardic performances. You learn
            the performance of courage bardic performance and one other bardic
            performance. See{" "}
            <ClassReferenceLink to="/classes/bard#reference">
              Bardic Performances
            </ClassReferenceLink>
            .
          </p>
        </>
      ),
    },
    {
      id: "class.bard.performance-of-courage",
      level: 1,
      grantedBy: "class.bard.bardic-performance",
      card: {
        name: "Performance of Courage",
        actType: "Action",
        descriptor:
          "With an inspiring performance, your allies courageously push back against your enemies.",
        frequency: "At-will",
        keywords: "Aura, Magical",
        duration: "Scene ends or until you use another bardic performance",
        effect: (
          <span>
            <span>
              You and allies within your zone gain{" "}
              <Modifier type="f" count="1" /> to{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack rolls.
              </Link>
            </span>
          </span>
        ),
      },
    },
    {
      id: "class.bard.expanded-performances",
      level: 3,
      learnPerformances: 1,
      name: "Expanded Performances",
      body: (
        <>
          <p>You learn another bardic performance.</p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the muse of drama subclass, or another subclass of your choice. At
      1st level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.bard.muse-of-drama",
      name: "Muse of Drama",
      subtitle: "Weaver of Fate",
      description: (
        <p>
          Your creativity gains inspiration from the magic of narration and
          storytelling. Your performances interject thrilling heroic moments,
          but not without the risk of danger.
        </p>
      ),
      features: [
        {
          id: "subclass.bard.muse-of-drama.plot-twist",
          level: 1,
          name: "Plot Twist",
          body: (
            <>
              <p>
                You know how to change the narrative when a good story is
                demanded. You start off each game session with an additional{" "}
                <Link className="internal-link" to="/rules/rolling#hero-point">
                  hero point
                </Link>
                . After you see a hostile creature make a roll, and see the
                result, you can use a hero point for the GM to roll only the d20
                again, and take the lower result.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.bard.muse-of-lore",
      name: "Muse of Lore",
      subtitle: "Keeper of Legends",
      description: (
        <p>
          Unlike other bards, you focus your creativity on the history and the
          lore of the world around you, and use it to weave grand performances.
        </p>
      ),
      features: [
        {
          id: "subclass.bard.muse-of-lore.lore-drop",
          level: 1,
          heading: "Student of Lore",
          card: {
            name: "Lore Drop",
            actType: "Reaction",
            descriptor: "You weave together a tale of knowledge.",
            frequency: "At-will",
            trigger:
              "You use a bardic performance or start your turn with an active bardic performance",
            effect: (
              <span>
                <Link className="internal-link" to="/combat-abilities#study">
                  study
                </Link>
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.bard.muse-of-valor",
      name: "Muse of Valor",
      subtitle: "Battle Skald",
      description: (
        <p>
          You find artistic inspiration from the sounds and thrill of battle.
        </p>
      ),
      features: [
        {
          id: "subclass.bard.muse-of-valor.bardic-warrior",
          level: 1,
          name: "Bardic Warrior",
          body: (
            <>
              <p>
                You fight in the frontlines to support your allies and
                debilitate your foes. You gain the following benefits:
              </p>
              <ul>
                <li>
                  <span>
                    Your starting hit points increase to 14, and your recoveries
                    increase to 8.
                  </span>
                </li>
                <li>
                  <span>You gain training in heavy armor.</span>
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
      id: "class.bard.expanded-bardic-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Bardic Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in bardic magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.inspiring-spell",
      tier: 1,
      card: {
        name: "Inspiring Spell",
        actType: "Reaction",
        descriptor: "Your spell inspires your ally with courage.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell",
        effect: (
          <span>
            Choose one creature within 1 zone to gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to the triggering spell tier (scene ends)
          </span>
        ),
      },
    },
    {
      id: "class.bard.many-performances",
      tier: 1,
      repeatable: true,
      learnPerformances: 1,
      name: "Many Performances",
      body: (
        <>
          <p>
            Learn a new bardic performance. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.running-performance",
      tier: 1,
      card: {
        name: "Running Performance",
        actType: "Reaction",
        descriptor: "You have mastered the art of moving and performing.",
        frequency: "At-will",
        trigger: "You use a bardic performance",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
          </span>
        ),
      },
    },
    {
      id: "class.bard.vicious-performance",
      tier: 1,
      card: {
        name: "Vicious Performance",
        actType: "Reaction",
        descriptor: "As you begin your performance, you viciously taunt a foe.",
        frequency: "At-will",
        trigger: "You use a bardic performance",
        target: "1 creature within 1 zone",
        effect: "Deal psychic damage equal to your tier",
      },
    },
    {
      id: "class.bard.arcane-secrets",
      tier: 2,
      prerequisite: "Requirement: muse of lore subclass",
      requiresSubclass: "subclass.bard.muse-of-lore",
      repeatable: true,
      spellFromAnyTradition: true,
      name: "Arcane Secrets",
      body: (
        <>
          <p>
            You learn a battle spell from any{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>
            , even if you don’t know the tradition. You can take this class
            talent multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.aggressive-performance",
      tier: 2,
      card: {
        name: "Aggressive Performance",
        actType: "Reaction",
        descriptor: "You begin your performance with an explosive attack.",
        frequency: "Encounter",
        trigger: "You use a bardic performance",
        effect: (
          <span>
            You can{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or cast a tier 0 Battle spell.
          </span>
        ),
      },
    },
    {
      id: "class.bard.next-song",
      tier: 2,
      card: {
        name: "Next Song",
        actType: "Reaction",
        descriptor: "Time to switch up the music.",
        frequency: "At-will",
        trigger: "You start your turn with an active bardic performance",
        effect: (
          <span>
            Change your active bardic performance to a different one you know.
            The effect of the new bardic performance starts immediately, and the
            old bardic performance ends before the effect happens.
          </span>
        ),
      },
    },
    {
      id: "class.bard.inspiring-drama",
      tier: 2,
      prerequisite: "Requirement: muse of drama subclass",
      requiresSubclass: "subclass.bard.muse-of-drama",
      name: "Inspiring Drama",
      body: (
        <>
          <p>
            When you or an ally uses a{" "}
            <Link className="internal-link" to="/rules/rolling#hero-point">
              hero point
            </Link>
            , the user gains{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus that last until the end of the
            session.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.violent-rewards",
      tier: 2,
      prerequisite: "Requirement: muse of valor subclass",
      requiresSubclass: "subclass.bard.muse-of-valor",
      card: {
        name: "Violent Rewards",
        actType: "Reaction",
        descriptor: "You reward your newest muse.",
        frequency: "At-will",
        keywords: "Magical",
        trigger:
          "You see a creature within 1 zone get a critical success on an attack roll",
        effect: (
          <span>
            Triggering creature gains{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus (scene ends)
          </span>
        ),
      },
    },
    {
      id: "class.bard.bloodlust-performance",
      tier: 3,
      prerequisite: "Requirement: muse of valor subclass",
      requiresSubclass: "subclass.bard.muse-of-valor",
      name: "Bloodlust Performance",
      body: (
        <>
          <p>
            When you use a bardic performance or your turn starts with an active
            bardic performance, you and allies within your zone can add your
            tier to initial damage from{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            until the start of your next turn.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.favorite-performance",
      tier: 3,
      chooseKnownPerformance: true,
      name: "Favorite Performance",
      body: (
        <>
          <p>
            Choose one bardic performance you know to be your favorite. Starting
            another bardic performance doesn't end your favorite performance,
            and starting your favorite performance doesn't end another active
            bardic performance. You can have up to two bardic performances
            active at once, one of which must be your favorite.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.greater-performance",
      tier: 3,
      name: "Greater Performance",
      body: (
        <>
          <p>
            Any bonus granted by a bardic performance increases to{" "}
            <b>
              +2 <img className="icon" src={fortune} alt="fortune icon" />
            </b>
            , and any penalty from a bardic performance increases to{" "}
            <b>
              +2 <img className="icon" src={misfortune} alt="misfortune icon" />
            </b>
            . The{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            gained by performance of restoration equals your proficiency bonus,
            and the speed boost gained by performance of alacrity increases to
            +2.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.heroic-encore",
      tier: 3,
      prerequisite: "Requirement: muse of drama subclass",
      requiresSubclass: "subclass.bard.muse-of-drama",
      name: "Heroic Encore",
      body: (
        <>
          <p>
            Once per session, when you or an ally spends a hero point, the
            spender immediately regains the hero point.
          </p>
        </>
      ),
    },
    {
      id: "class.bard.loremaster",
      tier: 3,
      prerequisite: "Requirement: muse of lore subclass",
      requiresSubclass: "subclass.bard.muse-of-lore",
      name: "Loremaster",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>
            , you can target a number of targets equal to your tier.
          </p>
        </>
      ),
    },
  ],
  reference: {
    name: "Bardic Performances",
    intro: (
      <p>
        When you learn a bardic performance, you choose from the following
        options:
      </p>
    ),
    performances: [
      {
        id: "class.bard.performance-of-alacrity",
        card: {
          name: "Performance of Alacrity",
          actType: "Action",
          descriptor:
            "With a hurried performance, you urge your allies to double time it.",
          frequency: "At-will",
          keywords: "Aura, Magical",
          duration: "Scene ends or until you use another bardic performance",
          effect: "You and allies within your zone increase their speed by +1",
        },
      },
      {
        id: "class.bard.performance-of-dread",
        card: {
          name: "Performance of Dread",
          actType: "Action",
          descriptor:
            "With an intimidating performance, you cause despair among your foes.",
          frequency: "At-will",
          duration: "Scene ends or until you use another bardic performance",
          keywords: "Aura, Magical",
          effect: (
            <span>
              When you use this ability, all enemies within your zone are{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends). An enemy that starts its turn within your zone
              while this ability is active also becomes hindered (next turn
              ends).
            </span>
          ),
        },
      },
      {
        id: "class.bard.performance-of-discord",
        card: {
          name: "Performance of Discord",
          actType: "Action",
          descriptor:
            "With a chaotic performance, you cause foes' feet to move erratically and slow them down.",
          frequency: "At-will",
          duration: "Scene ends or until you use another bardic performance",
          keywords: "Aura, Magical",
          effect: (
            <span>
              When you use this ability, all enemies within your zone have their
              speeds halved (next turn ends). An enemy that starts its turn
              within your zone while this ability is active also has its speed
              halved (next turn ends).
            </span>
          ),
        },
      },
      {
        id: "class.bard.performance-of-harmony",
        card: {
          name: "Performance of Harmony",
          actType: "Action",
          descriptor:
            "With a harmonious performance, you call upon your allies to find clarity.",
          frequency: "At-will",
          keywords: "Aura, Magical",
          duration: "Scene ends or until you use another bardic performance",
          effect: (
            <span>
              You and allies within your zone gain{" "}
              <Modifier type="f" count="1" /> to{" "}
              <Link className="internal-link" to="/rules/combat#overcome">
                overcome rolls
              </Link>
              .
            </span>
          ),
        },
      },
      {
        id: "class.bard.performance-of-restoration",
        card: {
          name: "Performance of Restoration",
          actType: "Action",
          descriptor: "With an uplifting performance, you soothe your allies.",
          frequency: "At-will",
          keywords: "Aura, Magical",
          duration: "Scene ends or until you use another bardic performance",
          effect: (
            <span>
              When you use this ability and at the start of your subsequent
              turns while this ability is active, you and allies within your
              zone gain{" "}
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
        id: "class.bard.performance-of-rock",
        card: {
          name: "Performance of Rock",
          actType: "Action",
          descriptor:
            "With a loud song or echoing instrumental beat, you blast nearby foes with sonic force.",
          frequency: "At-will",
          keywords: "Aura, Magical",
          duration: "Scene ends or until you use another bardic performance",
          effect: (
            <span>
              When you use this ability and at the start of your subsequent
              turns while it is active, choose 1d4+1 enemies within your zone to
              take 1 physical damage per your tier.
            </span>
          ),
        },
      },
    ],
  },
} as const satisfies PublishedClass;
