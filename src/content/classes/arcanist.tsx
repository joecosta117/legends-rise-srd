import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { PublishedClass } from "./types";

export const arcanist = {
  id: "class.arcanist",
  name: "Arcanist",
  description: (
    <p>
      Arcanists focus on manipulating the arcane, the purest form of magic. Play
      an arcanist if you want to cast diverse magic in battle.
    </p>
  ),
  core: (
    <>
      <h2>Arcanist Origins</h2>
      <p>Here are some suggestions for the origins of your magic:</p>
      <ul>
        <li>
          <span>
            <b>Gifted:</b> You made a pact with a powerful entity for your
            arcane magic, or perhaps it was gifted upon you as a reward.
          </span>
        </li>
        <li>
          <span>
            <b>Innate:</b> Thanks to a magical bloodline, experimentation, or
            arcane exposure, magic flows through your veins and is a part of
            you.
          </span>
        </li>
        <li>
          <span>
            <b>Learned:</b> Through intense study and preparation, you have
            learned the secrets of arcane magic.
          </span>
        </li>
      </ul>
      <h2>Core Features</h2>
      <ul style={{ marginTop: "10px" }}>
        <li>
          <span>
            <b>Theme:</b>{" "}
            <Link className="internal-link" to="/theme-talents">
              Arcane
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
            <b>Starting Hit Points:</b> 10
          </span>
        </li>
        <li>
          <span>
            <b>Recoveries:</b> 6
          </span>
        </li>
        <li>
          <span>
            <b>Training:</b> Mystic robes
          </span>
        </li>
        <li>
          <span>
            <b>Starting Equipment:</b> You gain mystic robes and an implement.
          </span>
          <ul className="secondary-list">
            <li>
              <span>
                <i>Suggestion:</i> You gain mystic robes and a wand as your
                implement.
              </span>
            </li>
          </ul>
        </li>
      </ul>
    </>
  ),
  features: [
    {
      id: "class.arcanist.arcanist-magic",
      level: 1,
      magic: {
        mana: { "1": 2, "5": 5, "8": 8 },
        fixedTradition: "arcane",
        excludedTraditions: ["eldritch", "holy", "nature", "unholy"],
        startingSpellTier: 1,
        startingTraditions: 2,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [2, 4, 6, 9],
      },
      name: "Arcanist Magic",
      body: (
        <>
          <p>You begin untapping the power of arcane magic.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 2, increasing to 5 at 5th level, and 8 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn the{" "}
                <Link className="internal-link" to="/battle-spells#arcane">
                  arcane
                </Link>{" "}
                tradition and another magic tradition, except for eldritch,
                holy, nature, or unholy. You also learn a tier 1 battle spell
                from each tradition.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the arcane and{" "}
                    <Link
                      className="internal-link"
                      to="/battle-spells#protection"
                    >
                      protection
                    </Link>{" "}
                    traditions. From the arcane tradition, you learn the arcane
                    dart and arcane barrage battle spells, and from the
                    protection tradition you learn quick ward and greater ward
                    battle spells.
                  </span>
                </li>
              </ul>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 2, 4, 6, and 9, you
                learn a battle spell or a magic tradition, except for eldritch,
                holy, nature, or unholy.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.arcanist.high-magic",
      level: 1,
      card: {
        name: "High Magic",
        actType: "Free",
        descriptor: "You have learned to command greater spells.",
        frequency: "Encounter",
        trigger: "You cast a battle spell",
        effect: "Treat the spell’s tier as one higher",
      },
    },
    {
      id: "class.arcanist.countermagic",
      level: 3,
      card: {
        name: "Countermagic",
        actType: "Reaction",
        descriptor:
          "You utilize your knowledge of the arcane to interrupt another caster’s magic.",
        frequency: "At-will",
        keywords: "Magical, Range",
        trigger: "You see a creature within 1 zone use a magical ability",
        effect: (
          <span>
            <span>
              The ability's{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              takes <Modifier type="mf" count="1" />.
            </span>
          </span>
        ),
      },
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the wizard subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.arcanist.wizard",
      name: "Wizard",
      subtitle: "Scholar of the Arcane",
      description: (
        <p>Wizards take a studious approach in learning all forms of magic.</p>
      ),
      features: [
        {
          id: "subclass.arcanist.wizard.studious-spell",
          level: 1,
          card: {
            name: "Studious Spell",
            actType: "Reaction",
            descriptor:
              "You analyze your surroundings as you unleash your magic.",
            frequency: "At-will",
            trigger: "You cast a battle spell",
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
      id: "subclass.arcanist.sorcerer",
      name: "Sorcerer",
      subtitle: "Living Conduit of Magic",
      description: (
        <p>
          Sorcerers imbue their bodies with arcane energy, becoming one with
          magic. Some are born this way, while others achieve this state through
          dangerous magical experiments.
        </p>
      ),
      features: [
        {
          id: "subclass.arcanist.sorcerer.unleash-arcane",
          level: 1,
          card: {
            name: "Unleash Arcane",
            actType: "Maneuver",
            descriptor:
              "You enter an unstable state of heightened magic that leaves your physical body exposed",
            frequency: "At-will",
            keywords: "Magical",
            duration: "Scene ends",
            effect: (
              <span>
                <span>You gain the following:</span>
                <ul>
                  <li>
                    <span>
                      <Modifier type="f" count="1" /> to{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#attack-roll"
                      >
                        attack rolls
                      </Link>{" "}
                      with magical abilities
                    </span>
                  </li>
                  <li>
                    <span>
                      <Link
                        className="internal-link"
                        to="/rules/combat#resistances-and-weaknesses"
                      >
                        Resistance
                      </Link>{" "}
                      to arcane damage
                    </span>
                  </li>
                  <li>
                    <span>
                      You are{" "}
                      <Link
                        className="internal-link"
                        to="/conditions#vulnerable"
                      >
                        vulnerable
                      </Link>
                    </span>
                  </li>
                </ul>
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.arcanist.warmage",
      name: "Warmage",
      subtitle: "Arcane Battlemage",
      description: (
        <p>
          You specialize in casting from the frontlines of battle, using magic
          to bolster your defenses and destruction.
        </p>
      ),
      features: [
        {
          id: "subclass.arcanist.warmage.war-magic",
          level: 1,
          name: "War Magic",
          body: (
            <>
              <p>
                While wearing mystic robes, you gain +1 to Guard. Also, when you
                deal damage on an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                with a magical ability, you deal additional damage equal to your
                tier.
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.arcanist.expanded-arcanist-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Arcanist Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in arcanist magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.far-spell",
      tier: 1,
      card: {
        name: "Far Spell",
        actType: "Reaction",
        descriptor: "You extend your magic further than possible.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell that targets a creature or zone",
        effect:
          "For a range spell, increase the range by 1 zone, or for a melee spell, you can instead target a creature within your zone.",
      },
    },
    {
      id: "class.arcanist.powerful-spell",
      tier: 1,
      card: {
        name: "Powerful Spell",
        actType: "Reaction",
        descriptor: "You amplify your dangerous magic.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a tier 1+ battle spell that deals initial damage",
        effect:
          "Increase the triggering spell’s initial damage by the spell tier.",
      },
    },
    {
      id: "class.arcanist.safe-spell",
      tier: 1,
      card: {
        name: "Safe Spell",
        actType: "Reaction",
        descriptor: "You shield your allies from your magic.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger:
          "You cast a battle spell that targets an entire zone or zone border",
        effect:
          "Choose a number of creatures equal to your proficiency bonus to be unaffected by the triggering spell.",
      },
    },
    {
      id: "class.arcanist.substitute-spell",
      tier: 1,
      name: "Substitute Spell",
      body: (
        <>
          <p>
            During a{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , you can replace one of your known battle spells with another
            battle spell of the same tier and from the same{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.advanced-learning",
      tier: 2,
      prerequisite: "Requirement: wizard subclass",
      requiresSubclass: "subclass.arcanist.wizard",
      knownTraditionSpells: 2,
      name: "Advanced Learning",
      body: (
        <>
          <p>
            You learn a battle spell from one of your known{" "}
            <Link className="internal-link" to="/battle-spells">
              magic traditions
            </Link>{" "}
            of a spell tier no higher than your tier. Make this choice again.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.arcane-vitality",
      tier: 2,
      prerequisite: "Requirement: sorcerer subclass",
      requiresSubclass: "subclass.arcanist.sorcerer",
      card: {
        name: "Arcane Vitality",
        actType: "Free",
        descriptor:
          "You transmute some of your life force into magical essence.",
        frequency: "At-will",
        keywords: "Magical",
        effect:
          "Spend a recovery, but instead of regaining hit points, you regain mana equal to your tier.",
      },
    },
    {
      id: "class.arcanist.effortless-spell",
      tier: 2,
      card: {
        name: "Effortless Spell",
        actType: "Reaction",
        descriptor: "With little strain, you cast a familiar spell.",
        frequency: "Encounter",
        keywords: "Spellshape",
        trigger: "You cast a tier 1+ battle spell",
        effect: "You don’t spend mana on the triggering spell.",
      },
    },
    {
      id: "class.arcanist.magic-surge",
      tier: 2,
      prerequisite: "Requirement: warmage subclass",
      requiresSubclass: "subclass.arcanist.warmage",
      name: "Magic Surge",
      body: (
        <>
          <p>
            When you use high magic, arcane energy leaps out from you at a
            number of creatures equal to the spell’s tier within 1 zone. Target
            creatures take arcane damage equal to the spell’s tier.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.immediate-spell",
      tier: 2,
      card: {
        name: "Immediate Spell",
        actType: "Reaction",
        descriptor: "With great effort, you quickly cast a spell.",
        frequency: "Encounter",
        keywords: "Spellshape",
        trigger: "You cast a battle spell that takes an action",
        effect: "You can instead use a maneuver to cast the triggering spell",
      },
    },
    {
      id: "class.arcanist.all-knowing",
      tier: 3,
      prerequisite: "Requirement: wizard subclass",
      requiresSubclass: "subclass.arcanist.wizard",
      name: "All Knowing",
      body: (
        <>
          <p>
            On your turn, you can{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>{" "}
            as a free action, but only once per turn.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.arcane-ascension",
      tier: 3,
      prerequisite: "Requirement: sorcerer subclass",
      requiresSubclass: "subclass.arcanist.sorcerer",
      name: "Arcane Ascension",
      body: (
        <>
          <p>
            During unleash arcane, you gain a fly speed equal to your land speed
            and when you start your turn without mana, you regain 2 mana.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.master-arcanist",
      tier: 3,
      name: "Master Arcanist",
      body: (
        <>
          <p>
            You gain a second reaction that you can only use on features from
            this class such as countermagic.
          </p>
        </>
      ),
    },
    {
      id: "class.arcanist.overpower-magic",
      tier: 3,
      prerequisite: "Requirement: warmage subclass",
      requiresSubclass: "subclass.arcanist.warmage",
      name: "Overpower Magic",
      body: (
        <>
          <p>All your magical abilities ignore damage resistances.</p>
        </>
      ),
    },
    {
      id: "class.arcanist.unparalleled-magic",
      tier: 3,
      name: "Unparalleled Magic",
      body: (
        <>
          <p>
            You can use high magic a second time per{" "}
            <Link className="internal-link" to="/rules/adventuring#scene">
              scene
            </Link>
            .
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
