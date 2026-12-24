import { OrdinaryGrant } from "../../components/ClassHeader/OrdinaryGrant";
import {
  minionCaps,
  elements,
  summons,
  adaptations,
  summonTalents,
} from "./shared";
import { companionBlocks } from "../companions";
import { ElementBenefit } from "../../components/ClassHeader/ElementBenefit";
import { ClassReferenceLink } from "../../components/ClassHeader/ClassReferenceLink";
import Modifier from "../../components/Modifier";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const summoner = {
  id: "class.summoner",
  name: "Summoner",
  description: (
    <p>
      You have aligned your essence with the outer realms, and have learned to
      conjure creatures from these realities to aid you. Perhaps you made a pact
      with an entity from the outer realms or bound your soul in some way to
      these other worlds.
    </p>
  ),
  stats: {
    themes: [],
    defenses: ["Spirit"],
    hp: 10,
    recoveries: 6,
    armor: ["Mystic robes"],
    weapons: [],
  },
  equipment: (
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
  ),
  features: [
    {
      id: "class.summoner.summoner-magic",
      level: 1,
      magic: {
        mana: { "1": 1, "5": 3, "8": 5 },
        fromSubclass: true,
        startingSpellTier: 1,
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [3, 6, 9],
      },
      name: "Summoner Magic",
      body: (
        <>
          <p>You channel the powers of the outer realms.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 1, increasing to 3 at 5th level, and 5 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn a{" "}
                <Link className="internal-link" to="/battle-spells">
                  magic tradition
                </Link>{" "}
                determined by your subclass. You also learn a tier 1 battle
                spell from that tradition.
              </span>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you learn
                a battle spell or a magic tradition associated with your
                subclass.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.summoner.conjure-minions",
      level: 1,
      separateHeading: true,
      minionCaps: [minionCaps.one, minionCaps.two, minionCaps.three],
      creature: <Monster {...companionBlocks.minor} />,
      card: {
        name: "Conjure Minions",
        actType: "Action",
        descriptor:
          "You summon minor creatures from the outer realms to aid you.",
        frequency: "At-will",
        duration:
          "Until you dismiss the minor summons as a free action or until the minor summons dies",
        keywords: "Magical, Range, Summon",
        effect: `You conjure a number of minor summons equal to your proficiency bonus within 1 zone of you, which uses the minor summons stat block. When you command a minor summons, you command all of your minor summons. Your maximum number of minor summons is ${minionCaps.one}, increasing to ${minionCaps.two} at tier 2 and ${minionCaps.three} at tier 3. All of your minor summons are treated as one minion group.`,
      },
    },
    {
      id: "class.summoner.minion-rules",
      level: 1,
      information: true,
      name: "Minion Rules",
      body: (
        <>
          <div>
            <p>
              Minions follow different rules from regular creatures. Minions of
              the same type are part of a <b>minion group</b>.
            </p>
            <h4 className="header">One Turn, One Act</h4>
            <p>
              All minions of a minion group act on the same turn in combat. On a
              minion's turn, they can use a maneuver or action, but not both.
            </p>
            <h4 className="header">Easy to Kill</h4>
            <p>
              When a minion takes damage, if the damage is less than the
              minion’s maximum hit points, then the minion becomes{" "}
              <ToolTip preset="shaken" />. If the minion is already shaken, then
              any damage kills it.
            </p>

            <h4 className="header">Overkill</h4>
            <p>
              When a minion dies from an ability that targets only it with an
              attack roll, any leftover damage beyond the minion’s remaining hit
              points is applied to another minion of the same group within the
              same zone. If the leftover damage is enough to kill the second
              minion, then any remaining damage is carried over to a third
              minion, and so on!
            </p>

            <h4 className="header">Group Attack</h4>
            <p>
              Minions within the same group and zone can{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              the same target using one{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>
              . Multiply the strike’s base damage by the number of attacking
              minions.
            </p>
          </div>
        </>
      ),
    },
    {
      id: "class.summoner.conjure-summons",
      level: 1,
      separateHeading: true,
      creature: <Monster {...companionBlocks.major} />,
      card: {
        name: "Conjure Summons",
        actType: "Action",
        descriptor:
          "You beckon a powerful creature from the outer realms to come forth to do your bidding",
        frequency: "Encounter",
        duration: "Scene ends or until the major summons dies",
        keywords: "Magical, Range, Summon",
        effect:
          "You conjure a creature within 1 zone of you, which uses the major summons stat block. Unlike other summons abilities, when you command your major summons, it can use a maneuver and action, or two maneuvers.",
      },
    },
    {
      id: "class.summoner.master-conjurer",
      level: 1,
      headingStyle: { marginTop: "25px" },
      name: "Master Conjurer",
      body: (
        <>
          <p>
            At the start of each combat encounter, if you have fewer than your
            maximum number of minor summons, you automatically conjure enough
            minor summons to reach your maximum.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.summons-adaptation",
      level: 1,
      extraTalentTier: 1,
      name: "Summon's Adaptation",
      body: (
        <>
          <p>
            You gain a tier 1{" "}
            <ClassReferenceLink
              section="talents"
              to="/classes/summoner#talents"
            >
              class talent
            </ClassReferenceLink>
            .
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.summons-enhancement",
      level: 3,
      name: "Summons Enhancement",
      body: (
        <>
          <p>You gain a feature depending on your subclass.</p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the elementals subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.summoner.elementals",
      alignment: {
        elements: elements,
        theme: "theme.nature",
        traditions: ["air", "earth", "fire", "ice", "water"],
      },
      name: "Elementals",
      subtitle: "Herald of Primal Chaos",
      description: <p>You conjure fierce elemental spirits to cause havoc.</p>,
      features: [
        {
          id: "subclass.summoner.elementals.elemental-alignment",
          summonAlignment: true,
          level: 1,
          name: "Elemental Alignment",
          elementChoice: true,
          body: (
            <>
              <p>You gain the following features:</p>
              <ul>
                <OrdinaryGrant
                  limited={<li>Choose an element for your summons.</li>}
                >
                  <li>
                    <span>
                      <b>Chosen Element:</b> Choose an element from air, earth,
                      fire, ice, or water. Your chosen element determines your
                      starting magic tradition and the type of elementals you
                      summon.
                    </span>
                  </li>
                  <li>
                    <span>
                      <b>Magic Traditions:</b> You learn your chosen element’s
                      corresponding magic tradition:{" "}
                      <Link className="internal-link" to="/battle-spells#air">
                        air
                      </Link>
                      ,{" "}
                      <Link className="internal-link" to="/battle-spells#earth">
                        earth
                      </Link>
                      ,{" "}
                      <Link className="internal-link" to="/battle-spells#fire">
                        fire
                      </Link>
                      ,{" "}
                      <Link className="internal-link" to="/battle-spells#ice">
                        ice
                      </Link>
                      , or{" "}
                      <Link className="internal-link" to="/battle-spells#water">
                        water
                      </Link>
                      . When you learn additional magic traditions through
                      Summoner Magic, you choose from these traditions.
                    </span>
                  </li>
                </OrdinaryGrant>
                <li>
                  <span>
                    <b>Theme:</b> Nature
                  </span>
                </li>
                <li>
                  <span>
                    <b>Summons:</b> Your minor and major summons are elemental
                    creatures and gain the following modifications based on your
                    chosen element:
                  </span>
                  <ul style={{ marginLeft: "10px", marginTop: "0" }}>
                    <ElementBenefit element="air">
                      <span>
                        <i>Air:</i>{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          Resistance
                        </Link>{" "}
                        to {elements.air.resistance} damage and a fly speed of{" "}
                        {elements.air.fly}.
                      </span>
                    </ElementBenefit>
                    <ElementBenefit element="earth">
                      <span>
                        <i>Earth:</i> Your summons’ guard increases by{" "}
                        {elements.earth.guard}, and your major summons’ maximum
                        hit points increase by your proficiency bonus.
                      </span>
                    </ElementBenefit>
                    <ElementBenefit element="fire">
                      <span>
                        <i>Fire:</i>{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          Resistance
                        </Link>{" "}
                        to {elements.fire.resistance} damage,{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          weakness
                        </Link>{" "}
                        to {elements.fire.weakness} damage, and their strike
                        damage deals {elements.fire.strike} damage. On a
                        critical successful strike from the major summons, the
                        target takes{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#ongoing-damage"
                        >
                          {elements.fire.critical}
                        </Link>{" "}
                        {elements.fire.strike} damage equal to your tier.
                      </span>
                    </ElementBenefit>
                    <ElementBenefit element="ice">
                      <span>
                        <i>Ice:</i>{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          Resistance
                        </Link>{" "}
                        to {elements.ice.resistance} damage,{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          weakness
                        </Link>{" "}
                        to {elements.ice.weakness} damage, and their strike
                        damage deals {elements.ice.strike} damage. On a critical
                        successful strike from the major summons, the target is{" "}
                        <Link className="internal-link" to="/conditions#seized">
                          {elements.ice.critical}
                        </Link>{" "}
                        (next turn ends).
                      </span>
                    </ElementBenefit>
                    <ElementBenefit element="water">
                      <span>
                        <i>Water:</i> Swim speed of {elements.water.swim}, can
                        breathe underwater, and{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          resistance
                        </Link>{" "}
                        to {elements.water.resistance} damage but{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          weakness
                        </Link>{" "}
                        to {elements.water.weakness} damage.
                      </span>
                    </ElementBenefit>
                  </ul>
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "subclass.summoner.elementals.elemental-burst",
          level: 3,
          grantedBy: "class.summoner.summons-enhancement",
          levelHeading: <h5>3rd-Level Feature</h5>,
          card: {
            name: "Elemental Burst",
            actType: "Action",
            descriptor: "Your elemental summons unleashes primal energy.",
            target: "1d4+1 enemies within the zone of your major summons",
            frequency: "At-will",
            keywords: "Magical",
            defense: "Guard",
            damage:
              "1 physical (air, earth, or water) / fire (fire) / cold (ice) damage per your tier",
          },
        },
      ],
    },
    {
      id: "subclass.summoner.angels",
      alignment: {
        summons: summons.angels,
        theme: "theme.divine",
        traditions: ["holy", "life", "protection"],
      },
      name: "Angels",
      subtitle: "Caller of the Heavenly Host",
      description: <p>You conjure angelic warriors to fight with you.</p>,
      features: [
        {
          id: "subclass.summoner.angels.celestial-alignment",
          summonAlignment: true,
          level: 1,
          name: "Celestial Alignment",
          body: (
            <>
              <p>You gain the following features:</p>
              <ul>
                <OrdinaryGrant>
                  <li>
                    <span>
                      <b>Magic Tradition:</b> For this class’s magic tradition,
                      choose to learn{" "}
                      <Link className="internal-link" to="/battle-spells#holy">
                        holy
                      </Link>{" "}
                      ,{" "}
                      <Link className="internal-link" to="/battle-spells#life">
                        life
                      </Link>{" "}
                      , or{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#protection"
                      >
                        protection
                      </Link>
                      .
                    </span>
                  </li>
                </OrdinaryGrant>
                <li>
                  <span>
                    <b>Theme:</b> Divine
                  </span>
                </li>
                <li>
                  <span>
                    <b>Summons:</b> Your minor and major summons gain the
                    following modifications:
                  </span>
                  <ul style={{ marginLeft: "10px", marginTop: "0" }}>
                    <li>
                      <span>
                        Guard and Spirit increase by +
                        {summons.angels.guardAndSpirit}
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
                        to {summons.angels.resistance} damage, but,{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          weakness
                        </Link>{" "}
                        to {summons.angels.weakness} damage
                      </span>
                    </li>
                    <li>
                      <span>
                        Strike damage deals {summons.angels.strike} damage
                      </span>
                    </li>
                    <li>
                      <span>
                        Summons creature type is {summons.angels.type}
                      </span>
                    </li>
                    <li>
                      <span>
                        Allies within major summons’ zone gain{" "}
                        <Modifier
                          type="f"
                          count={summons.angels.allyOvercomeFortune}
                        />{" "}
                        to{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#overcome"
                        >
                          overcome rolls
                        </Link>
                        .
                      </span>
                    </li>
                  </ul>
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "subclass.summoner.angels.celestial-challenge",
          level: 3,
          grantedBy: "class.summoner.summons-enhancement",
          levelHeading: <h5>3rd-Level Feature</h5>,
          attackRoll: true,
          card: {
            name: "Celestial Challenge",
            actType: "Action",
            descriptor:
              "Your angelic warrior’s attack forces their foe’s attention on them.",
            frequency: "At-will",
            effect: (
              <span>
                Your major summons can melee strike, and on a success or higher,
                the target becomes{" "}
                <Link className="internal-link" to="/conditions#taunted">
                  {summons.angels.enhancementCondition}
                </Link>{" "}
                by your major summons (next turn ends)
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.summoner.constructs",
      alignment: {
        summons: summons.constructs,
        theme: "theme.arcane",
        traditions: ["arcane", "enchantment", "protection"],
      },
      name: "Constructs",
      subtitle: "Architect of Order",
      description: (
        <p>
          You conjure mechanical entities from the realm of law to impose order
          upon your enemies.
        </p>
      ),
      features: [
        {
          id: "subclass.summoner.constructs.mechanical-alignment",
          summonAlignment: true,
          level: 1,
          name: "Mechanical Alignment",
          body: (
            <>
              <p>You gain the following features:</p>
              <ul>
                <OrdinaryGrant>
                  <li>
                    <span>
                      <b>Magic Tradition:</b> For this class’s magic tradition,
                      choose to learn{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#arcane"
                      >
                        arcane
                      </Link>{" "}
                      ,{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#enchantment"
                      >
                        enchantment
                      </Link>{" "}
                      , or{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#protection"
                      >
                        protection
                      </Link>
                      .
                    </span>
                  </li>
                </OrdinaryGrant>
                <li>
                  <span>
                    <b>Theme:</b> Arcane
                  </span>
                </li>
                <li>
                  <span>
                    <b>Summons:</b> Your minor and major summons gain the
                    following modifications:
                  </span>

                  <ul style={{ marginLeft: "10px", marginTop: "0" }}>
                    <li>
                      <span>
                        Guard increases by +{summons.constructs.guard}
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
                        to {summons.constructs.resistance}
                      </span>
                    </li>
                    <li>
                      <span>
                        Summons creature type is {summons.constructs.type}
                      </span>
                    </li>
                    <li>
                      <span>
                        Major summons’ hit points increase by your proficiency
                        bonus
                      </span>
                    </li>
                  </ul>
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "subclass.summoner.constructs.sentrys-slam",
          temporaryHPOnStrike: "ally",
          level: 3,
          grantedBy: "class.summoner.summons-enhancement",
          levelHeading: <h5>3rd-Level Feature</h5>,
          attackRoll: true,
          card: {
            name: "Sentry's Slam",
            actType: "Action",
            descriptor:
              "As your construct attacks, it wards an ally from the chaos of battle.",
            keywords: "Magical",
            frequency: "At-will",
            effect:
              "Your major summons can melee strike, and on a success or higher, choose an ally within the same zone to gain temporary hit points equal to your tier (scene ends).",
          },
        },
      ],
    },
    {
      id: "subclass.summoner.fiends",
      alignment: {
        summons: summons.fiends,
        theme: "theme.divine",
        traditions: ["fire", "toxic", "unholy"],
      },
      name: "Fiends",
      subtitle: "Herald of the Damned",
      description: (
        <>
          <p>You conjure unholy fiendish monsters to ravage your enemies.</p>
        </>
      ),
      features: [
        {
          id: "subclass.summoner.fiends.fell-alignment",
          summonAlignment: true,
          level: 1,
          name: "Fell Alignment",
          body: (
            <>
              <p>You gain the following features:</p>
              <ul>
                <OrdinaryGrant>
                  <li>
                    <span>
                      <b>Magic Tradition:</b> For this class’s magic tradition,
                      choose to learn{" "}
                      <Link className="internal-link" to="/battle-spells#fire">
                        fire
                      </Link>{" "}
                      ,{" "}
                      <Link className="internal-link" to="/battle-spells#toxic">
                        toxic
                      </Link>{" "}
                      , or{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#unholy"
                      >
                        unholy
                      </Link>
                      .
                    </span>
                  </li>
                </OrdinaryGrant>
                <li>
                  <span>
                    <b>Theme:</b> Divine
                  </span>
                </li>
                <li>
                  <span>
                    <b>Summons:</b> Your minor and major summons gain the
                    following modifications:
                  </span>
                  <ul style={{ marginLeft: "10px", marginTop: "0" }}>
                    <li>
                      <span>
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          Resistance
                        </Link>{" "}
                        to {summons.fiends.resistance} damage, but{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          weakness
                        </Link>{" "}
                        to {summons.fiends.weakness} damage,
                      </span>
                    </li>
                    <li>
                      <span>
                        Summons creature type is {summons.fiends.type}
                      </span>
                    </li>
                    <li>
                      <span>
                        Strike deals {summons.fiends.strike} damage, and major
                        summons deals {summons.fiends.majorDamagePerTier} damage
                        per your tier
                      </span>
                    </li>
                    <li>
                      <span>
                        <ToolTip preset="night" />
                      </span>
                    </li>
                  </ul>
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "subclass.summoner.fiends.corrupting-touch",
          level: 3,
          grantedBy: "class.summoner.summons-enhancement",
          levelHeading: <h5>3rd-Level Feature</h5>,
          attackRoll: true,
          card: {
            name: "Corrupting Touch",
            actType: "Action",
            descriptor: "Your demon’s attack causes visions of sin.",
            frequency: "At-will",
            effect: (
              <span>
                Your major summons can melee strike, and on a success or higher,
                the target becomes{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  {summons.fiends.enhancementCondition}
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        },
      ],
    },
    {
      id: "subclass.summoner.shadows",
      alignment: {
        summons: summons.shadows,
        theme: "theme.arcane",
        traditions: ["death", "illusion", "shadow"],
      },
      name: "Shadows",
      subtitle: "Caller of the Restless Dead",
      description: (
        <>
          <p>
            You conjure shadowy undead from the underworld to hunt your foes.
          </p>
        </>
      ),
      features: [
        {
          id: "subclass.summoner.shadows.umbral-alignment",
          summonAlignment: true,
          level: 1,
          name: "Umbral Alignment",
          body: (
            <>
              <p>You gain the following features:</p>
              <ul>
                <OrdinaryGrant>
                  <li>
                    <span>
                      <b>Magic Tradition:</b> For this class’s magic tradition,
                      choose to learn{" "}
                      <Link className="internal-link" to="/battle-spells#death">
                        death
                      </Link>{" "}
                      ,{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#illusion"
                      >
                        illusion
                      </Link>{" "}
                      , or{" "}
                      <Link
                        className="internal-link"
                        to="/battle-spells#shadow"
                      >
                        shadow
                      </Link>
                      .
                    </span>
                  </li>
                </OrdinaryGrant>
                <li>
                  <span>
                    <b>Theme:</b> Arcane
                  </span>
                </li>
                <li>
                  <span>
                    <b>Summons:</b> Your minor and major summons gain the
                    following modifications:
                  </span>
                  <ul style={{ marginLeft: "10px", marginTop: "0" }}>
                    <li>
                      <span>
                        <Link
                          className="internal-link"
                          to="/rules/combat#resistances-and-weaknesses"
                        >
                          Resistance
                        </Link>{" "}
                        to {summons.shadows.resistance} damage
                      </span>
                    </li>
                    <li>
                      <span>
                        Strike damage deals {summons.shadows.strike} damage
                      </span>
                    </li>
                    <li>
                      <span>
                        <ToolTip preset="night" />
                      </span>
                    </li>
                    <li>
                      <span>
                        Summons creature type is {summons.shadows.type}
                      </span>
                    </li>
                    <li>
                      <span>
                        While having{" "}
                        <Link
                          className="internal-link"
                          to="/rules/combat#cover"
                        >
                          cover
                        </Link>
                        , the penalty to target the summons increases to{" "}
                        <Modifier
                          type="mf"
                          count={summons.shadows.coverMisfortune}
                        />
                      </span>
                    </li>
                  </ul>
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "subclass.summoner.shadows.draining-touch",
          temporaryHPOnStrike: "major",
          level: 3,
          grantedBy: "class.summoner.summons-enhancement",
          levelHeading: <h5>3rd-Level Feature</h5>,
          attackRoll: true,
          card: {
            name: "Draining Touch",
            actType: "Action",
            descriptor:
              "Your shadow creature’s claws drain their foe’s life force.",
            frequency: "At-will",
            effect: (
              <span>
                Your major summons can melee strike, and on a success or higher,
                they gain{" "}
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
      ],
    },
  ],
  talents: [
    {
      id: "class.summoner.coordinated-movement",
      tier: 1,
      card: {
        name: "Coordinated Movement",
        actType: "Reaction",
        descriptor: "You move along your conjured creatures.",
        frequency: "At-will",
        trigger: "You command a summoned creature",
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
      id: "class.summoner.expanded-summoner-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Summoner Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in your subclass. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.explosive-sacrifice",
      summonBenefit: summonTalents.explosiveSacrifice,
      tier: 1,
      card: {
        name: "Explosive Sacrifice",
        actType: "Action",
        descriptor:
          "You thank a summons for their service before exploding them into magical energy.",
        frequency: "At-will",
        keywords: "Magical",
        target: "1d4+1 enemies in the same zone as your minor or major summons",
        defense: "Spirit",
        damage: `${summonTalents.explosiveSacrifice.explosion.perTier} ${summonTalents.explosiveSacrifice.explosion.damageType} damage per your tier (minor summons) or double the same damage (major summons)`,
        effect: "The attacking summons immediately dies as it explodes",
      },
    },
    {
      id: "class.summoner.loyal-defender",
      summonBenefit: summonTalents.loyalDefender,
      tier: 1,
      name: "Loyal Defender",
      body: (
        <>
          <p>Your minor and major summons gain the following benefits:</p>
          <ul>
            <li>
              <span>
                Major summons’ hit points increase by your proficiency bonus.
              </span>
            </li>
            <li>
              <span>
                You can use your reaction to impose{" "}
                <Modifier type="mf" count="1" /> on an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                made by a creature{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                to one of your summons, provided the target isn't your summons.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.summoner.ranged-combatant",
      summonBenefit: summonTalents.rangedCombatant,
      tier: 1,
      name: "Ranged Combatant",
      body: (
        <>
          <p>
            Your minor and major summons gain an action called far strike
            (keywords: magical, ranged) that targets a creature within{" "}
            {summonTalents.rangedCombatant.farStrikeRange} zones and deals the
            same damage and type of damage as their melee strike.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.special-adaptations",
      tier: 1,
      repeatable: true,
      adaptations: adaptations,
      name: "Special Adaptations",
      body: (
        <>
          <p>
            Your minor and major summons gain one of the following benefits:
          </p>
          <ul>
            <li>
              <span>Fly speed of {adaptations.fly.fly}</span>
            </li>
            <li>
              <span>Climb speed of {adaptations.climb.climb}</span>
            </li>
            <li>
              <span>Land speed increases to {adaptations.land.land}</span>
            </li>
            <li>
              <span>
                Swim speed of {adaptations.swim.swim}, and can breathe
                underwater
              </span>
            </li>
            <li>
              <span>
                <ToolTip preset="night" />
              </span>
            </li>
          </ul>
          <p>You can take this class talent multiple times.</p>
        </>
      ),
    },
    {
      id: "class.summoner.spell-conduit",
      tier: 1,
      name: "Spell Conduit",
      body: (
        <>
          <p>
            You can use a magical ability from your minor and major summons’
            place. Furthermore, when you or your major summons is targeted by a
            magical ability, you can choose for the other to gain the same
            benefit.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.summoner-warrior",
      benefit: {
        hp: 12,
        recoveries: 7,
        armor: ["Light armor", "Shields"],
        weapons: ["All weapons"],
      },
      tier: 1,
      name: "Summoner Warrior",
      body: (
        <>
          <p>
            You have trained to fight alongside your summons. You gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Starting hit points increase to 12</span>
            </li>
            <li>
              <span>You have 7 recoveries</span>
            </li>
            <li>
              <span>
                You gain training in light armor, shields, and all weapons. If
                you’re 1st level, you add one armor, weapon, and either a weapon
                or shield to your starting equipment.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.summoner.absorb-life",
      tier: 2,
      prerequisite: "Requirement: shadows subclass",
      requiresSubclass: "subclass.summoner.shadows",
      name: "Absorb Life",
      body: (
        <>
          <p>
            When a creature dies within your major summons’ zone, your major
            summons <ToolTip preset="heals" /> equal to your tier. It can only
            heal in this way once per turn.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.damning-summons",
      tier: 2,
      prerequisite: "Requirement: fiends subclass",
      requiresSubclass: "subclass.summoner.fiends",
      name: "Damning Summons",
      body: (
        <>
          <p>
            When you use conjure summons, choose a number of enemies equal to
            your proficiency bonus within your major summons’ zone. Chosen
            enemies become{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends).
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.destructive-aura",
      chooseAuraDamageType: true,
      tier: 2,
      name: "Destructive Aura",
      body: (
        <>
          <p>
            Choose a damage type appropriate to your subclass. When you use
            conjure summons, you can choose to treat the zone of your major
            summons as a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zone
            </Link>{" "}
            (1 damage per your tier of the chosen damage type). On later turns,
            when you command your major summons, you can end the aura as a free
            action.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.elemental-link",
      tier: 2,
      prerequisite: "Requirement: elementals subclass",
      requiresSubclass: "subclass.summoner.elementals",
      name: "Elemental Link",
      elementBenefits: {
        air: { resistance: "Lightning", movement: { type: "Fly", speed: 1 } },
        earth: { hpPerProficiency: 1, guardUnarmored: 2 },
        fire: { resistance: "Fire" },
        ice: { resistance: "Cold", movementNote: "Ignore difficult zones" },
        water: {
          movement: { type: "Swim", speed: 1 },
          movementNote: "Breathe underwater",
        },
      },
      body: (
        <>
          <p>
            You share some similarities with the creatures you summon. You gain
            the following benefits depending on your chosen element:
          </p>
          <ul>
            <ElementBenefit element="air">
              <span>
                <b>Air:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to lightning damage and a fly speed of 1.
              </span>
            </ElementBenefit>
            <ElementBenefit element="earth">
              <span>
                <b>Earth:</b> Your guard increases by 2 while unarmored or
                wearing mystic robes, and your maximum hit points increase by
                your proficiency bonus.
              </span>
            </ElementBenefit>
            <ElementBenefit element="fire">
              <span>
                <b>Fire:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to fire damage. When you take damage from a creature within 1
                zone, that creature takes fire damage equal to your tier as
                flames lash out from your body. A creature can take this damage
                only once per turn.
              </span>
            </ElementBenefit>
            <ElementBenefit element="ice">
              <span>
                <b>Ice:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to cold damage and ignore{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  difficult zones
                </Link>
                .
              </span>
            </ElementBenefit>
            <ElementBenefit element="water">
              <span>
                <b>Water:</b> You gain a swim speed of 1 and can breathe
                underwater. When an enemy becomes{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                with you, you can{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  Move
                </Link>{" "}
                as a free action once per turn.
              </span>
            </ElementBenefit>
          </ul>
        </>
      ),
    },
    {
      id: "class.summoner.invigorating-summons",
      tier: 2,
      prerequisite: "Requirement: angels subclass",
      requiresSubclass: "subclass.summoner.angels",
      name: "Invigorating Summons",
      body: (
        <>
          <p>
            When you use conjure summons, you and all allies gain temporary hit
            points equal to your proficiency bonus (scene ends).{" "}
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.sentinels-sacrifice",
      tier: 2,
      prerequisite: "Requirement: constructs subclass",
      requiresSubclass: "subclass.summoner.constructs",
      card: {
        name: "Sentinel's Sacrifice",
        actType: "Reaction",
        trigger:
          "You see a creature within 1 zone of your major summons take damage",
        descriptor:
          "Your construct sentinel quickly shields an ally at a great cost",
        frequency: "At-will",
        keywords: "Magical, Range",
        effect:
          "You reduce the triggering damage by half, and your major summons takes half of the original damage.",
      },
    },
    {
      id: "class.summoner.supernatural-growth",
      summonBenefit: summonTalents.supernaturalGrowth,
      tier: 2,
      name: "Supernatural Growth",
      body: (
        <>
          <p>
            You can choose your major summons’ size to become large, or huge
            starting at {summonTalents.supernaturalGrowth.hugeAtLevel}th level.
            While large, your summons can melee strike with{" "}
            <Modifier
              type="mf"
              count={summonTalents.supernaturalGrowth.largeMisfortune}
            />{" "}
            to target any creature within their zone.{" "}
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.double-conjuring",
      tier: 3,
      name: "Double Conjuring",
      body: (
        <>
          <p>
            Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you use conjure summons, you conjure two major summons. You
            can spend one maneuver to command both summons at once.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.elemental-throes",
      tier: 3,
      prerequisite: "Requirement: elementals subclass",
      requiresSubclass: "subclass.summoner.elementals",
      name: "Elemental Throes",
      body: (
        <>
          <p>
            When one of your summons dies, it explodes in elemental energy,
            dealing damage equal to your tier (minor summons) or proficiency
            bonus (major summons) to all engaged enemies. The damage type is
            physical (air, earth, or water), fire (fire), or cold (ice).
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.endless-army",
      tier: 3,
      name: "Endless Army",
      body: (
        <>
          <p>
            At the start of your turn, you conjure up to three minor summons,
            without exceeding your maximum number of minor summons.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.greater-angels",
      summonBenefit: summonTalents.greaterAngels,
      tier: 3,
      prerequisite: "Requirement: angels subclass",
      requiresSubclass: "subclass.summoner.angels",
      name: "Greater Angels",
      body: (
        <>
          <p>
            All of your summons gain a fly speed equal to their land speed, and
            the Guard of your summons increases by +
            {summonTalents.greaterAngels.guard}.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.rapid-reconstruction",
      tier: 3,
      prerequisite: "Requirement: constructs subclass",
      requiresSubclass: "subclass.summoner.constructs",
      name: "Rapid Reconstruction",
      body: (
        <>
          <p>
            When your major summons is reduced to 0 hit points, you can spend
            mana equal to your tier for the major summons to{" "}
            <ToolTip preset="heal" /> equal to its{" "}
            <ToolTip preset="shakenVal" />.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.umbral-entrance",
      tier: 3,
      prerequisite: "Requirement: shadows subclass",
      requiresSubclass: "subclass.summoner.shadows",
      name: "Umbral Entrance",
      body: (
        <>
          <p>
            Your shadow summons can step into the shadows of its victims. When
            you command your major summons, it can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            up to 1 zone away to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to a creature.
          </p>
        </>
      ),
    },
    {
      id: "class.summoner.winged-terrors",
      summonBenefit: summonTalents.wingedTerrors,
      tier: 3,
      prerequisite: "Requirement: fiends subclass",
      requiresSubclass: "subclass.summoner.fiends",
      name: "Winged Terrors",
      body: (
        <>
          <p>
            All of your summons gain a fly speed equal to their land speed, and
            your major summons' strike damage increases to{" "}
            {summonTalents.wingedTerrors.majorDamagePerTier} unholy damage per
            your tier.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
