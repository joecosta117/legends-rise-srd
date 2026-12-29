import ScrollableTable from "../../components/ScrollableTable";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import type { PublishedClass } from "./types";

export const druid = {
  id: "class.druid",
  name: "Druid",
  description: (
    <p>
      Druids commune with nature itself and channel ancient, primordial magic.
      Some Druids use this green gift to protect the natural world, while some
      use this magic to tear down civilization. Play a druid if you want to
      command nature magic while being attuned to the wilderness.
    </p>
  ),
  stats: {
    themes: ["theme.nature"],
    defenses: ["Spirit"],
    hp: 10,
    recoveries: 6,
    armor: ["Mystic robes"],
    weapons: [],
  },
  origins: (
    <>
      <h2>Druid Origins</h2>
      <p>Here are some suggestions for the origins of your magic:</p>
      <ul>
        <li>
          <span>
            <b>Devotion:</b> Through belief in a nature deity or primordial
            spirits, you’ve been rewarded with nature magic.
          </span>
        </li>
        <li>
          <span>
            <b>Pact:</b> You made a pact with a powerful entity for your nature
            magic, such as a fairy ruler or elemental royalty.
          </span>
        </li>
        <li>
          <span>
            <b>Innate:</b> Thanks to a primordial bloodline, experimentation, or
            elemental exposure, nature magic flows through your veins and is a
            part of you.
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
            <i>Suggestion:</i> You gain mystic robes and a staff as your
            implement.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.druid.druid-magic",
      level: 1,
      magic: {
        mana: { "1": 2, "5": 5, "8": 8 },
        fixedTradition: "nature",
        traditions: [
          "air",
          "earth",
          "fire",
          "gravity",
          "ice",
          "life",
          "light",
          "toxic",
          "water",
        ],
        startingSpellTier: 1,
        startingTraditions: 2,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [2, 4, 6, 9],
      },
      name: "Druid Magic",
      body: (
        <>
          <p>You invoke the elemental powers of nature.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 2, increasing to 5 at 5th level, and 8 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn the{" "}
                <Link className="internal-link" to="/battle-spells#nature">
                  nature
                </Link>{" "}
                tradition and another magic tradition from the following list:{" "}
                <Link className="internal-link" to="/battle-spells#air">
                  air
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#earth">
                  earth
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#fire">
                  fire
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#gravity">
                  gravity
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#ice">
                  ice
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#life">
                  life
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#light">
                  light
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#toxic">
                  toxic
                </Link>{" "}
                , or{" "}
                <Link className="internal-link" to="/battle-spells#water">
                  water
                </Link>{" "}
                . You also learn a tier 1 battle spell from each of those
                traditions.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the nature and fire magic
                    traditions. From the nature tradition, you learn the vine
                    whip and entangle battle spells, and from the fire tradition
                    you learn flame bolt and fireball battle spells.
                  </span>
                </li>
              </ul>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 2, 4, 6, and 9, you
                learn a battle spell or a magic tradition, from the previous
                list.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.druid.shape-terrain",
      level: 1,
      card: {
        name: "Shape Terrain",
        actType: "Action",
        descriptor: "You briefly mold the land to your whims.",
        frequency: "At-will",
        target: "1 zone within 2 zones",
        duration: "Focus until scene ends",
        effect: (
          <span>
            Targeted zone becomes a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zone
            </Link>
          </span>
        ),
      },
    },
    {
      id: "class.druid.natures-ally",
      level: 3,
      name: "Nature’s Ally",
      body: (
        <>
          <p>
            You and allies in your zone ignore the movement penalties from{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zones
            </Link>{" "}
            and gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              resistance
            </Link>{" "}
            from{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zones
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
      Choose the elementalist subclass, or another subclass of your choice. At
      1st level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.druid.elementalist",
      name: "Elementalist",
      subtitle: "Master of the Elements",
      description: <p>You are one with the elemental realms.</p>,
      features: [
        {
          id: "subclass.druid.elementalist.elemental-attunement",
          level: 1,
          attunements: ["air", "earth", "fire", "ice", "water"],
          name: "Elemental Attunement",
          choiceBenefits: {
            air: { resistance: "Lightning" },
            earth: { resistance: "Physical" },
            fire: { resistance: "Fire" },
            ice: { resistance: "Cold" },
            water: {
              movement: { type: "Swim", speed: "land" },
              movementNote: "Breathe underwater",
            },
          },
          body: (
            <>
              <p>
                Attune to an elemental realm. You gain a utility benefit
                depending on the chosen realm, and when you deal damage of the
                realm’s associated damage type, you deal additional damage equal
                to your tier. You can change your realm attunement after a{" "}
                <Link className="internal-link" to="/rules/adventuring#resting">
                  safe rest
                </Link>
                .
              </p>
              <h6>Elementalist Table</h6>
              <ScrollableTable label="Elementalist">
                <thead>
                  <tr>
                    <th>Realm</th>
                    <th>Benefit</th>
                    <th>Damage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Air</td>
                    <td>
                      <Link
                        className="internal-link"
                        to="/rules/combat#resistances-and-weaknesses"
                      >
                        resistance
                      </Link>{" "}
                      to lightning damage
                    </td>
                    <td>lightning</td>
                  </tr>
                  <tr>
                    <td>Earth</td>
                    <td>
                      <Link
                        className="internal-link"
                        to="/rules/combat#resistances-and-weaknesses"
                      >
                        resistance
                      </Link>{" "}
                      to physical damage
                    </td>
                    <td>physical</td>
                  </tr>
                  <tr>
                    <td>Fire</td>
                    <td>
                      <Link
                        className="internal-link"
                        to="/rules/combat#resistances-and-weaknesses"
                      >
                        resistance
                      </Link>{" "}
                      to fire damage
                    </td>
                    <td>fire</td>
                  </tr>
                  <tr>
                    <td>Ice</td>
                    <td>
                      <Link
                        className="internal-link"
                        to="/rules/combat#resistances-and-weaknesses"
                      >
                        resistance
                      </Link>{" "}
                      to cold damage
                    </td>
                    <td>cold</td>
                  </tr>
                  <tr>
                    <td>Water</td>
                    <td>
                      breathe underwater and swim speed equal to your land speed
                    </td>
                    <td>physical</td>
                  </tr>
                </tbody>
              </ScrollableTable>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.druid.shaman",
      name: "Shaman",
      subtitle: "Caller of Wild Spirits",
      description: <p>You call upon animal spirits to aid you.</p>,
      features: [
        {
          id: "subclass.druid.shaman.call-spirit-animal",
          level: 1,
          card: {
            name: "Call Spirit Animal",
            actType: "Action",
            descriptor:
              "You summon a primal spirit: the sturdy bear, wise owl, and hungry wolf.",
            frequency: "At-will",
            keywords: "Magical, Range",
            duration: "Focus until scene ends",
            target: "1 zone within 2 zones",
            effect: (
              <span>
                <span>
                  Summon a spirit that gives you and allies in the targeted zone
                  one of the following:
                </span>
                <ul>
                  <li>
                    <span>
                      <i>Bear:</i>{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#temporary-hit-points"
                      >
                        Temporary hit points
                      </Link>{" "}
                      equal to your tier (scene ends), and again when you focus
                      on this ability
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Owl:</i> <Modifier type="f" count="1" /> to{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#overcome"
                      >
                        overcome rolls
                      </Link>
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Wolf:</i> <Modifier type="f" count="1" /> to{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#attack-roll"
                      >
                        attack rolls
                      </Link>{" "}
                      against{" "}
                      <Link
                        className="internal-link"
                        to="/conditions#vulnerable"
                      >
                        vulnerable
                      </Link>{" "}
                      creatures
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
      id: "subclass.druid.shifter",
      name: "Shifter",
      subtitle: "Primal Shapeshifter",
      description: (
        <p>
          You worship the primal spirits, and call upon them to transform into a
          terrifying beast.
        </p>
      ),
      features: [
        {
          id: "subclass.druid.shifter.primal-form",
          level: 1,
          card: {
            name: "Primal Form",
            actType: "Maneuver",
            descriptor: "You transform into a powerful animal.",
            frequency: "At-will",
            keywords: "Magical, Shapeshift",
            duration: "Scene ends",
            effect: (
              <span>
                <span>
                  Spend mana equal to your tier to transform your body into a
                  medium sized animal of your choice. While in this form, you
                  gain:
                </span>
                <ul>
                  <li>
                    <span>
                      <Link
                        className="internal-link"
                        to="/rules/combat#temporary-hit-points"
                      >
                        Temporary hit points
                      </Link>{" "}
                      equal to half your <ToolTip preset="shakenVal" />
                    </span>
                  </li>
                  <li>
                    <span>Your Guard increases by +2</span>
                  </li>
                  <li>
                    <span>Natural melee weapons deal 3 physical damage.</span>
                  </li>
                </ul>
              </span>
            ),
          },
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.druid.dangerous-terrain",
      upgradesAbilityIds: ["class.druid.shape-terrain"],
      tier: 1,
      name: "Dangerous Terrain",
      body: (
        <>
          <p>
            When you use shape terrain, you can choose for the targeted zone to
            instead become a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zone
            </Link>{" "}
            (damage equal to your tier). Choose the damage type from cold, fire,
            lightning, physical, or toxic.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.elemental-spell",
      tier: 1,
      card: {
        name: "Elemental Spell",
        actType: "Reaction",
        descriptor: "You shift the elements of your magic.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell that deals damage",
        effect:
          "Change the triggering spell’s damage type to cold, fire, lightning, physical, or toxic.",
      },
    },
    {
      id: "class.druid.expanded-druid-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Druid Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in druid magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.grasping-spell",
      tier: 1,
      card: {
        name: "Grasping Spell",
        actType: "Reaction",
        descriptor: "Your magic conjures vines that enwrap your foe.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: (
          <span>
            You cast a battle spell that targets at least one creature with an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
          </span>
        ),
        effect: (
          <span>
            Choose one of the triggering spell’s targets. On a success or
            higher, the chosen target is{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "class.druid.safe-terrain",
      tier: 1,
      name: "Safe Terrain",
      body: (
        <>
          <p>
            Your magic rarely harms your friends. You and your allies are
            unaffected by difficult zones and have{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              resistance
            </Link>{" "}
            to{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zones
            </Link>{" "}
            created by your abilities.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.behemoth-form",
      upgradesAbilityIds: ["subclass.druid.shifter.primal-form"],
      tier: 2,
      prerequisite: "Requirement: shifter subclass",
      requiresSubclass: "subclass.druid.shifter",
      name: "Behemoth Form",
      body: (
        <>
          <p>
            When you use primal form, your size can become large, or huge
            starting at 8th level. While large, you can melee{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with <Modifier type="mf" count="1" /> a creature not{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            with you, but still in your zone.{" "}
          </p>
        </>
      ),
    },
    {
      id: "class.druid.dual-attunement",
      upgradesAbilityIds: ["subclass.druid.elementalist.elemental-attunement"],
      attunementCount: 2,
      tier: 2,
      prerequisite: "Requirement: elementalist subclass",
      requiresSubclass: "subclass.druid.elementalist",
      name: "Dual Attunement",
      body: (
        <>
          <p>
            Choose two elements to be attuned to from your elemental attunement
            feature.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.natures-shield",
      tier: 2,
      card: {
        name: "Nature's Shield",
        actType: "Reaction",
        descriptor: "You ward off an ally from elemental harm.",
        frequency: "At-will",
        keywords: "Magical, Range",
        trigger:
          "You see a creature within 1 zone take cold, fire, lightning, or toxic damage",
        effect: (
          <span>
            The creature gains{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              resistance
            </Link>{" "}
            only to the triggering damage
          </span>
        ),
      },
    },
    {
      id: "class.druid.spirits-aid",
      tier: 2,
      prerequisite: "Requirement: shaman subclass",
      requiresSubclass: "subclass.druid.shaman",
      card: {
        name: "Spirit’s Aid",
        actType: "Reaction",
        descriptor: "You call upon your animal spirit to help an ally.",
        frequency: "At-will",
        keywords: "Magical",
        trigger:
          "You see a creature take damage within your call spirit animal's zone",
        effect: (
          <span>
            <span>
              Triggering creature gains the following depending on your spirit
              animal:
            </span>
            <ul>
              <li>
                <span>
                  <i>Bear:</i> Reduce the triggering damage by your tier
                </span>
              </li>
              <li>
                <span>
                  <i>Owl:</i>{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  as a free action
                </span>
              </li>
              <li>
                <span>
                  <i>Wolf:</i>{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  or cast a tier 0 battle spell as a free action
                </span>
              </li>
            </ul>
          </span>
        ),
      },
    },
    {
      id: "class.druid.wider-terrain",
      upgradesAbilityIds: ["class.druid.shape-terrain"],
      tier: 2,
      name: "Wider Terrain",
      body: (
        <>
          <p>
            When you use shape terrain, you can choose to target a number of
            zones up to your tier.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.elemental-rage",
      tier: 3,
      prerequisite: "Requirement: elementalist subclass",
      requiresSubclass: "subclass.druid.elementalist",
      card: {
        name: "Elemental Rage",
        actType: "Reaction",
        descriptor:
          "You unleash elemental fury around you as you use your magic.",
        frequency: "At-will",
        trigger: "You cast a tier 1+ battle spell",
        effect:
          "Enemies within your zone take 1 damage per triggering spell tier. The damage type matches the damage type of your elemental attunement. If you have dual attunement class talent, then choose one of your attuned elements’ damage types.",
      },
    },
    {
      id: "class.druid.natures-respite",
      upgradesAbilityIds: ["class.druid.natures-ally"],
      requiresFeature: "class.druid.natures-ally",
      tier: 3,
      name: "Nature's Respite",
      body: (
        <>
          <p>
            Allies benefit from your nature’s ally feature regardless of which
            zone they occupy.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.perfect-transformation",
      upgradesAbilityIds: ["subclass.druid.shifter.primal-form"],
      tier: 3,
      prerequisite: "Requirement: shifter subclass",
      requiresSubclass: "subclass.druid.shifter",
      name: "Perfect Transformation",
      body: (
        <>
          <p>
            While you are in primal form, you can cast spells, and as a
            maneuver, you can spend mana equal to your tier to gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your <ToolTip preset="shakenVal" />.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.spirit-shift",
      upgradesAbilityIds: ["subclass.druid.shaman.call-spirit-animal"],
      tier: 3,
      prerequisite: "Requirement: shaman subclass",
      requiresSubclass: "subclass.druid.shaman",
      name: "Spirit Shift",
      body: (
        <>
          <p>
            When you focus on call spirit animal, you can move the spirit up to
            one zone away and also change the type of spirit.
          </p>
        </>
      ),
    },
    {
      id: "class.druid.terrain-manipulator",
      upgradesAbilityIds: ["class.druid.shape-terrain"],
      tier: 3,
      name: "Terrain Manipulator",
      body: (
        <>
          <p>
            When you use shape terrain, you can spend 1 mana for the ability to
            last for the scene without focusing.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
