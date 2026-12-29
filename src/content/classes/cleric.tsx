import { ClassExample } from "../../components/ClassHeader/ClassFeatureBody";
import Modifier from "../../components/Modifier";
import ScrollableTable from "../../components/ScrollableTable";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const cleric = {
  id: "class.cleric",
  name: "Cleric",
  description: (
    <p>
      Clerics channel the magic of the gods to help their allies and banish
      their enemies. Play a cleric if you want to channel divine magic to
      protect your allies and bring wrath upon your foes.
    </p>
  ),
  stats: {
    themes: ["theme.divine"],
    defenses: ["Spirit"],
    hp: 10,
    recoveries: 6,
    armor: ["Mystic robes"],
    weapons: [],
    linkTheme: true,
  },
  origins: (
    <>
      <h2>Cleric Origins</h2>
      <p>Here are some suggestions for the origins of your magic:</p>
      <ul>
        <li>
          <span>
            <b>Devotion:</b> Through prayer and belief to a deity or higher
            purpose, you’ve been rewarded with divine magic.
          </span>
        </li>
        <li>
          <span>
            <b>Pact:</b> You made a pact with a powerful entity for your divine
            magic, such as an angel or fiend.
          </span>
        </li>
        <li>
          <span>
            <b>Innate:</b> Thanks to a blessed bloodline, experimentation, or
            divine exposure, magic flows through your veins and is a part of
            you.
          </span>
        </li>
      </ul>
    </>
  ),
  equipment: (
    <li>
      <span>
        <b>Starting Equipment:</b> You gain mystic robes and an implement.
      </span>
      <ul className="secondary-list">
        <li>
          <span>
            <i>Suggestion:</i> You gain mystic robes and a holy symbol as your
            implement.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.cleric.divine-origin",
      level: 1,
      faithTraditions: 3,
      supplement: (
        <ClassExample>
          <h4>Deity Example Table</h4>
          <ScrollableTable label="Deity examples">
            <thead>
              <tr>
                <th>Deity</th>
                <th>Domains</th>
                <th>Symbol</th>
                <th>Magic Traditions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Apophis, the Destroyer</td>
                <td>Destruction, Domination, Pragmatism, War</td>
                <td>Bloody, armored dragon</td>
                <td>death, fire, war</td>
              </tr>
              <tr>
                <td>Azarith, the Emerald Dragon</td>
                <td>Earth, Nature, Renewal, Wildlife</td>
                <td>Lush tree in grassy meadow</td>
                <td>earth, life, nature </td>
              </tr>
              <tr>
                <td>Chronopia, the Time Dragon</td>
                <td>Fate, Knowledge, Magic, Water</td>
                <td>Eye with an hourglass as an iris</td>
                <td>arcane, time, water</td>
              </tr>
              <tr>
                <td>Fornaxis, the Forge Dragon</td>
                <td>Creation, Fire, Invention, Trade</td>
                <td>Flaming forge on top of a pile of coins</td>
                <td>earth, fire, life</td>
              </tr>
              <tr>
                <td>Nivera, the Laughing Dragon</td>
                <td>Freedom, Luck, Travel</td>
                <td>Winding road under a clear sky</td>
                <td>air, illusion, teleportation</td>
              </tr>
              <tr>
                <td>Solarin, the Sun Dragon</td>
                <td>Civilization, Idealism, Renewal, Sun</td>
                <td>Blazing sun behind a golden dragon scale</td>
                <td>light, life, protection</td>
              </tr>
              <tr>
                <td>Typhora, Mother of Dreams</td>
                <td>Death, Dreams, Nighttime, Secrecy</td>
                <td>Tree under the moon</td>
                <td>death, enchantment, shadow</td>
              </tr>
            </tbody>
          </ScrollableTable>
        </ClassExample>
      ),
      name: "Divine Origin",
      body: (
        <>
          <p>
            All clerics receive their magic from the divine, usually deities,
            but others by belief in an important cause or morality. The origin
            of your divine magic influences what magic you can learn. Work with
            your GM to determine the source of your divine power, and pick three{" "}
            <Link className="internal-link" to="/battle-spells">
              magic traditions
            </Link>{" "}
            associated with your source.
            <ClassExample>
              {" "}
              If unsure, here are some examples of deities you can use:
            </ClassExample>
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.cleric-magic",
      level: 1,
      magic: {
        mana: { "1": 2, "5": 5, "8": 8 },
        firstTraditions: ["holy", "unholy"],
        fromFaith: true,
        startingSpellTier: 1,
        startingTraditions: 2,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [2, 4, 6, 9],
      },
      headingStyle: { marginTop: "16px" },
      name: "Cleric Magic",
      body: (
        <>
          <p>You begin channeling the power of divine magic.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 2, increasing to 5 at 5th level, and 8 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn the{" "}
                <Link className="internal-link" to="/battle-spells#holy">
                  holy
                </Link>{" "}
                or{" "}
                <Link className="internal-link" to="/battle-spells#unholy">
                  unholy
                </Link>{" "}
                tradition, and another{" "}
                <Link className="internal-link" to="/battle-spells">
                  magic tradition
                </Link>{" "}
                that is appropriate to your faith. You also learn a tier 1
                battle spell from each of those traditions. For example, a
                cleric of a fire god might learn the fire tradition.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the holy and{" "}
                    <Link className="internal-link" to="/battle-spells#life">
                      life
                    </Link>{" "}
                    traditions. From the holy tradition, you learn the sacred
                    fire and boon battle spells, and from the life tradition you
                    learn stabilize and mass heal battle spells.
                  </span>
                </li>
              </ul>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 2, 4, 6, and 9, you
                learn a battle spell or a magic tradition associated with your
                faith.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.cleric.prayer-of-healing",
      frequency: "Once per scene",
      level: 1,
      spellGrants: [{ contentId: "spell.life.quick-heal" }],
      name: "Prayer of Healing",
      body: (
        <>
          <p>
            You learn the{" "}
            <Link className="internal-link" to="/battle-spells#life-quick-heal">
              quick heal
            </Link>{" "}
            battle spell even if you don’t know the life magic tradition. Once
            per{" "}
            <Link className="internal-link" to="/rules/adventuring#scene">
              scene
            </Link>
            , you can cast this spell at your highest spell tier without
            spending mana.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.opening-prayer",
      level: 3,
      name: "Opening Prayer",
      body: (
        <>
          <p>
            At the start of an encounter, you and all allies gain{" "}
            <Modifier type="f" count="1" /> to all rolls until the end of their
            first turns.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the shepherd subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.cleric.shepherd",
      name: "Shepherd",
      subtitle: "Keeper of the Faithful",
      description: (
        <p>You focus your divine powers to nourish and support the faithful.</p>
      ),
      features: [
        {
          id: "subclass.cleric.shepherd.divine-inspiration",
          level: 1,
          name: "Divine Inspiration",
          body: (
            <>
              <p>
                When you target an ally with a tier 1+ battle spell, they gain 2{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                per spell tier (scene ends).
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.cleric.champion",
      name: "Champion",
      subtitle: "Sacred Warrior",
      description: (
        <p>You emphasize martial prowess to serve a higher purpose.</p>
      ),
      features: [
        {
          id: "subclass.cleric.champion.sacred-armaments",
          benefit: {
            hp: 12,
            recoveries: 7,
            armor: ["Light armor", "Shields"],
            weapons: ["All weapons"],
          },
          level: 1,
          name: "Sacred Armaments",
          body: (
            <>
              <p>
                You are trained for battle. You gain the following benefits:
              </p>
              <ul>
                <li>
                  <span>
                    Your starting hit points increase to 12, and your recoveries
                    increase to 7.
                  </span>
                </li>
                <li>
                  <span>
                    You gain training in light armor, shields, and all weapons.
                  </span>
                </li>
                <li>
                  <span>
                    You gain one armor, one weapon, and either another weapon or
                    shield from your starting equipment.{" "}
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.cleric.invoker",
      name: "Invoker",
      subtitle: "Voice of Divine Wrath",
      description: (
        <p>You bring down the wrath of your deity upon your foes.</p>
      ),
      features: [
        {
          id: "subclass.cleric.invoker.divine-wrath",
          level: 1,
          talentGrant: "class.cleric.sanctified-energy",
          name: "Divine Wrath",
          body: (
            <>
              <p>
                When you deal damage on an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                with a magical ability, you deal additional damage equal to your
                tier. You also gain the sanctified energy class talent.
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.cleric.cleansing-prayer",
      upgradesAbilityIds: ["spell.life.quick-heal"],
      tier: 1,
      name: "Cleansing Prayer",
      body: (
        <>
          <p>
            When you cast{" "}
            <Link className="internal-link" to="/battle-spells#life-quick-heal">
              quick heal
            </Link>{" "}
            , the target can make an{" "}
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
      id: "class.cleric.expanded-cleric-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Cleric Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            related to your faith. You can take this class talent multiple
            times.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.guiding-spell",
      tier: 1,
      card: {
        name: "Guiding Spell",
        actType: "Reaction",
        descriptor: "You bless an ally as you use magic.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell",
        effect:
          " Choose a creature within your zone to gain +1 fortune on their next roll before the end of their next turn.",
      },
    },
    {
      id: "class.cleric.sanctified-energy",
      chooseDeityDamageType: true,
      tier: 1,
      name: "Sanctified Energy",
      body: (
        <>
          <p>
            Choose a damage type associated with your deity, such as lightning
            for a storm god. When you deal holy or unholy damage from a magical
            ability, you can change the damage to the chosen damage type. You
            also gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              resistance
            </Link>{" "}
            to the chosen damage type.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.vitality-spell",
      tier: 1,
      card: {
        name: "Vitality Spell",
        actType: "Reaction",
        descriptor: "Your magic better heals an ally’s wounds.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell that heals a creature",
        effect: (
          <span>
            Choose one target of the spell to additionally{" "}
            <ToolTip preset="heal" /> equal to your proficiency bonus.
          </span>
        ),
      },
    },
    {
      id: "class.cleric.invigorating-prayer",
      upgradesAbilityIds: ["class.cleric.opening-prayer"],
      requiresFeature: "class.cleric.opening-prayer",
      tier: 2,
      name: "Invigorating Prayer",
      body: (
        <>
          <p>
            When you use opening prayer, choose one creature benefiting from it
            to gain{" "}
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
      id: "class.cleric.mass-inspiration",
      upgradesAbilityIds: ["subclass.cleric.shepherd.divine-inspiration"],
      tier: 2,
      prerequisite: "Requirement: shepherd subclass",
      requiresSubclass: "subclass.cleric.shepherd",
      name: "Mass Inspiration",
      body: (
        <>
          <p>
            When you use divine inspiration, you can choose a second creature
            within 1 zone that’s not the target of your spell to gain the same
            temporary hit points.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.purifying-spell",
      tier: 2,
      card: {
        name: "Purifying Spell",
        actType: "Reaction",
        descriptor:
          "As you wield divine magic, you cleanse an ally of affliction.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a tier 1+ battle spell",
        effect: (
          <span>
            Choose a creature within 1 zone to either make an{" "}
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
      id: "class.cleric.wartime-healing",
      upgradesAbilityIds: ["spell.life.quick-heal"],
      tier: 2,
      prerequisite: "Requirement: champion subclass",
      requiresSubclass: "subclass.cleric.champion",
      name: "Wartime Healing",
      body: (
        <>
          <p>
            When you use{" "}
            <Link className="internal-link" to="/battle-spells#life-quick-heal">
              quick heal
            </Link>{" "}
            on a target other than you, you also <ToolTip preset="heal" /> equal
            to your proficiency bonus.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.wrathful-healing",
      upgradesAbilityIds: ["spell.life.quick-heal"],
      tier: 2,
      prerequisite: "Requirement: invoker subclass",
      requiresSubclass: "subclass.cleric.invoker",
      name: "Wrathful Healing",
      body: (
        <>
          <p>
            When you use{" "}
            <Link className="internal-link" to="/battle-spells#life-quick-heal">
              quick heal
            </Link>{" "}
            , choose 1 enemy per spell tier within the spell target’s zone.
            Chosen enemies take 1 holy or unholy damage (your choice) per your
            tier.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.battle-blessings",
      tier: 3,
      prerequisite: "Requirement: champion subclass",
      requiresSubclass: "subclass.cleric.champion",
      name: "Battle Blessings",
      body: (
        <>
          <p>
            When you target an ally with a magical ability, they are empowered
            with divine energy until the end of their next turn. While
            empowered, any damage they deal from{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            deals additional damage equal to your tier.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.greater-inspiration",
      upgradesAbilityIds: ["subclass.cleric.shepherd.divine-inspiration"],
      tier: 3,
      prerequisite: "Requirement: shepherd subclass",
      requiresSubclass: "subclass.cleric.shepherd",
      name: "Greater Inspiration",
      body: (
        <>
          <p>
            When you use divine inspiration, the{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            gained equals 3 per spell tier.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.greater-opening-prayer",
      upgradesAbilityIds: ["class.cleric.opening-prayer"],
      requiresFeature: "class.cleric.opening-prayer",
      tier: 3,
      name: "Greater Opening Prayer",
      body: (
        <>
          <p>
            For opening prayer, the bonus increases to{" "}
            <Modifier type="f" count="2" />.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.opening-condemnation",
      upgradesAbilityIds: ["class.cleric.opening-prayer"],
      requiresFeature: "class.cleric.opening-prayer",
      tier: 3,
      prerequisite: "Requirement: invoker subclass",
      requiresSubclass: "subclass.cleric.invoker",
      name: "Opening Condemnation",
      attackRoll: true,
      body: (
        <>
          <p>
            When you use opening prayer, you can choose one enemy within sight.
            Make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target's Spirit, dealing holy or unholy damage (your
            choice) equal to double your proficiency bonus.
          </p>
        </>
      ),
    },
    {
      id: "class.cleric.plentiful-prayers",
      upgradesAbilityIds: ["class.cleric.prayer-of-healing"],
      frequency: "Once per scene",
      tier: 3,
      name: "Plentiful Prayers",
      body: (
        <>
          <p>
            You can use prayer of healing a second time per{" "}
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
