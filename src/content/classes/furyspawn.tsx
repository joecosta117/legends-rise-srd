import { expandedTraining } from "./shared";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const furyspawn = {
  id: "class.furyspawn",
  name: "Furyspawn",
  description: (
    <p>
      Furyspawn are supernatural warriors driven by wrath and transformation.
      Whether cursed, chosen, or born of unnatural blood, they unleash monstrous
      power in battle and grow stronger the longer they fight. Play a furyspawn
      if you want to become a relentless engine of destruction, fueled by rage
      and forged by something not entirely human.
    </p>
  ),
  stats: {
    themes: ["theme.martial"],
    defenses: ["Guard"],
    hp: 14,
    recoveries: 8,
    armor: ["Light armor", "Heavy armor", "Shields"],
    weapons: ["Weapons"],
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
            <i>Suggestion:</i> You gain heavy armor, a heavy melee blade, and a
            long ranged bow.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.furyspawn.fighting-style",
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
                  to="/fighting-styles#great-weapon"
                >
                  great weapon
                </Link>{" "}
                fighting style and cleave technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.furyspawn.reckless-attack",
      level: 1,
      attackRoll: true,
      card: {
        name: "Reckless Attack",
        actType: "Action",
        descriptor: "You sacrifice your defenses for a powerful blow.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a melee weapon, dealing additional damage equal to your
            proficiency bonus, but then you are{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "class.furyspawn.monstrous-form",
      level: 1,
      card: {
        name: "Monstrous Form",
        actType: "Maneuver",
        descriptor:
          "You unleash the supernatural power within yourself to become a monstrous\n              version of yourself.",
        frequency: "Encounter",
        keywords: "Magical",
        duration: "Scene ends",
        effect: (
          <span>
            <span>While in this form, you gain:</span>
            <ul>
              <li>
                <span>Natural melee weapon damage increases to 3</span>
              </li>
              <li>
                <span>+2 to Guard while not wearing armor</span>
              </li>
              <li>
                <span>
                  <Link
                    className="internal-link"
                    to="/rules/combat#temporary-hit-points"
                  >
                    Temporary hit points
                  </Link>{" "}
                  equal to double your proficiency bonus that stack with other
                  temporary hit points
                </span>
              </li>
            </ul>
          </span>
        ),
      },
    },
    {
      id: "class.furyspawn.fury",
      benefit: { counter: "Fury" },
      level: 1,
      name: "Fury",
      body: (
        <>
          <p>
            Your power grows as combat continues. When you take damage or deal
            damage, you gain 1 fury point that lasts until the scene ends. You
            can only gain up to 1 fury point per turn. When your fury points
            reach certain levels, you grow stronger:
          </p>
          <ul>
            <li>
              <span>
                <b>Greater Fury (4 fury points):</b> You gain{" "}
                <Modifier type="f" count="1" /> to attack rolls
              </span>
            </li>
            <li>
              <span>
                <b>Apex Fury (8 fury points):</b> The bonus increases to{" "}
                <Modifier type="f" count="2" />
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.furyspawn.monstrous-regeneration",
      level: 3,
      name: "Monstrous Regeneration",
      body: (
        <>
          <p>
            Your monstrous powers shrug off wounds that would fell mortals. When
            you have greater fury, you have <ToolTip preset="regen" /> equal to
            your tier, or equal to your proficiency bonus if you have apex fury.
            You don't benefit from this regeneration while you are{" "}
            <Link className="internal-link" to="/rules/combat#dying">
              unconscious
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
      Choose the beast subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.furyspawn.beast",
      name: "Beast",
      subtitle: "Savage Predator",
      description: (
        <p>
          Either from a lycan curse, possession by a primal spirit, or faerie
          curse, you can transform into a terrifying animal hybrid monster.
        </p>
      ),
      features: [
        {
          id: "subclass.furyspawn.beast.strength-of-the-hunter",
          upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
          level: 1,
          origin: {
            theme: "theme.nature",
            tradition: "nature",
            forms: ["air", "aquatic", "land"],
          },
          name: "Strength of the Hunter",
          body: (
            <>
              <p>
                While in your monstrous form, your natural melee weapon damage
                increases to 4 and you gain one of the following depending on
                your type of beast:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Air:</b> You gain a fly speed of 1.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Aquatic:</b> You can breathe underwater and gain a swim
                    speed of 1.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Land:</b> Your land speed increases by 1.
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.furyspawn.calamity",
      name: "Calamity",
      subtitle: "Living Catastrophe",
      description: (
        <p>
          Either from a draconic gift, affinity to the elemental realms, or
          giant heritage, you can transform into a destructive monster.
        </p>
      ),
      features: [
        {
          id: "subclass.furyspawn.calamity.chosen-calamity",
          upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
          level: 1,
          origin: {
            theme: "theme.nature",
            byForm: {
              blizzard: "ice",
              inferno: "fire",
              plague: "toxic",
              storm: "air",
            },
          },
          name: "Chosen Calamity",
          body: (
            <>
              <p>
                Choose blizzard, inferno, plague, or storm. You gain the
                following benefit depending on your choice:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Blizzard:</b> When you use monstrous form, the{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#temporary-hit-points"
                    >
                      temporary hit points
                    </Link>{" "}
                    gained increases to triple your proficiency bonus. On later
                    turns while in your monstrous form, you can use a maneuver
                    to gain temporary hit points equal to your tier.{" "}
                  </span>
                </li>
                <li>
                  <span>
                    <b>Inferno:</b> When you use monstrous form, flames erupt
                    that deal fire damage equal to your tier to all{" "}
                    <Link className="internal-link" to="/rules/combat#engaged">
                      engaged
                    </Link>{" "}
                    enemies. On later turns while in your monstrous form, you
                    can use a maneuver to deal this same damage again.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Plague:</b> When you use monstrous form, sickness spreads
                    from you that makes all enemies within your zone{" "}
                    <Link className="internal-link" to="/conditions#hindered">
                      hindered
                    </Link>{" "}
                    (next turn ends). On later turns while in your monstrous
                    form, you can use a maneuver to repeat this effect.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Storm:</b> When you use monstrous form, stormy winds or
                    turbulent waters swirl around you. For each enemy within
                    your zone, you can pull them to become engaged to you or
                    push them within their zone. On later turns while in your
                    monstrous form, you can use a maneuver to repeat this
                    effect.
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.furyspawn.divine",
      name: "Divine",
      subtitle: "Wrath of Heaven or Hell",
      description: (
        <p>
          Either from a heavenly blessing, demonic possession, or divine
          heritage, you can transform into an angelic or demonic monster.
        </p>
      ),
      features: [
        {
          id: "subclass.furyspawn.divine.divine-type",
          level: 1,
          origin: {
            theme: "theme.divine",
            byForm: { angel: "holy", demon: "unholy" },
          },
          name: "Divine Type",
          body: (
            <>
              <p>
                Choose angel or demon. While in your monstrous form, you gain
                the following benefit depending on your choice:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Angel:</b> You gain a fury point whenever an ally within
                    1 zone becomes <ToolTip preset="shaken" />.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Demon:</b> You gain a fury point whenever an enemy within
                    1 zone is reduced to 0 hit points or takes damage from a
                    critically successful attack roll.
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.furyspawn.undeath",
      name: "Undeath",
      subtitle: "Death Incarnate",
      description: (
        <p>
          Either from a necrotic curse, vampiric blood, or pact with a lich, you
          can transform into an undead monster.
        </p>
      ),
      features: [
        {
          id: "subclass.furyspawn.undeath.drain-life",
          level: 1,
          origin: { theme: "theme.arcane", tradition: "death" },
          name: "Drain Life",
          body: (
            <>
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                with a melee weapon while in your monstrous form, you gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to half the damage dealt (scene ends).
              </p>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.furyspawn.accelerated-fury",
      upgradesAbilityIds: ["class.furyspawn.fury"],
      requiresFeature: "class.furyspawn.fury",
      tier: 1,
      name: "Accelerated Fury",
      body: (
        <>
          <p>
            You reach greater fury at 3 fury points, and apex fury at 7 fury
            points.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.furyspawn.origin-magic",
      tier: 1,
      originMagic: true,
      prerequisite: "Prerequisite: a Furyspawn origin",
      name: "Origin Magic",
      body: (
        <>
          <p>
            You learn a magic tradition associated with your subclass:{" "}
            <Link className="internal-link" to="/battle-spells#nature">
              nature
            </Link>{" "}
            (beast),{" "}
            <Link className="internal-link" to="/battle-spells#ice">
              ice
            </Link>{" "}
            (calamity - blizzard),{" "}
            <Link className="internal-link" to="/battle-spells#fire">
              fire
            </Link>{" "}
            (calamity - inferno),{" "}
            <Link className="internal-link" to="/battle-spells#toxic">
              toxic
            </Link>{" "}
            (calamity - plague),{" "}
            <Link className="internal-link" to="/battle-spells#air">
              air
            </Link>{" "}
            (calamity - storm),{" "}
            <Link className="internal-link" to="/battle-spells#holy">
              holy
            </Link>{" "}
            (divine - angel),{" "}
            <Link className="internal-link" to="/battle-spells#unholy">
              unholy
            </Link>{" "}
            (divine - demon) and{" "}
            <Link className="internal-link" to="/battle-spells#death">
              death
            </Link>{" "}
            (undeath).
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.origin-theme",
      tier: 1,
      originThemeTalent: true,
      prerequisite: "Prerequisite: a Furyspawn origin",
      name: "Origin Theme",
      body: (
        <>
          <p>
            You gain the{" "}
            <Link className="internal-link" to="/theme-talents">
              theme
            </Link>{" "}
            associated with your subclass and a theme talent from that theme:
            nature (beast), nature (calamity), divine (divine), and arcane
            (undeath).
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.rapid-transformation",
      upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
      tier: 1,
      name: "Rapid Transformation",
      body: (
        <>
          <p>
            At the start of an encounter, you can use monstrous form as a free
            action.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.divine-fury",
      upgradesAbilityIds: ["class.furyspawn.fury"],
      requiresFeature: "class.furyspawn.fury",
      tier: 2,
      prerequisite: "Requirement: divine subclass",
      requiresSubclass: "subclass.furyspawn.divine",
      name: "Divine Fury",
      body: (
        <>
          <p>
            You radiate divine energy as you grow stronger. While you have
            greater fury, your zone becomes a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              dangerous zone
            </Link>{" "}
            (damage equal to your tier) only for your enemies, and the damage
            doubles when you reach apex fury. The damage type is either holy
            (angel) or unholy (demon).
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.dual-calamity",
      upgradesAbilityIds: ["subclass.furyspawn.calamity.chosen-calamity"],
      tier: 2,
      prerequisite: "Requirement: calamity subclass",
      requiresSubclass: "subclass.furyspawn.calamity",
      additionalCalamity: true,
      name: "Dual Calamity",
      body: (
        <>
          <p>
            Choose a second type of calamity and you gain the benefits of both
            chosen calamities. When you spend a maneuver on later turns to
            repeat your chosen calamity's effect, you can get the benefits of
            both calamity types.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.explosive-fury",
      upgradesAbilityIds: ["class.furyspawn.fury"],
      requiresFeature: "class.furyspawn.fury",
      tier: 2,
      name: "Explosive Fury",
      body: (
        <>
          <p>
            When you reach greater fury or apex fury, magic explodes from you to
            harm each enemy within your zone, dealing arcane damage equal to
            your tier, or your proficiency bonus for apex fury.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.monstrous-titan",
      upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
      tier: 2,
      name: "Monstrous Titan",
      body: (
        <>
          <p>
            When you use monstrous form, you can become large, or huge starting
            at 8th level. While large, you can melee{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with <Modifier type="mf" count="1" /> a creature not{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            with you, but still in your zone.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.savage-rend",
      tier: 2,
      prerequisite: "Requirement: beast subclass",
      requiresSubclass: "subclass.furyspawn.beast",
      name: "Savage Rend",
      body: (
        <>
          <p>
            While in your monstrous form, when you get a success or higher on a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with a natural melee weapon, the target takes ongoing physical
            damage equal to your tier.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.wraith-form",
      upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
      tier: 2,
      prerequisite: "Requirement: undeath subclass",
      requiresSubclass: "subclass.furyspawn.undeath",
      name: "Wraith Form",
      body: (
        <>
          <p>
            While in your monstrous form, you have phasing and have a fly speed
            of 1.
          </p>
        </>
      ),
    },
    {
      id: "class.furyspawn.always-angry",
      upgradesAbilityIds: ["class.furyspawn.fury"],
      requiresFeature: "class.furyspawn.fury",
      tier: 3,
      name: "Always Angry",
      body: (
        <>
          <p>When you enter an encounter, you gain 1d4 fury points.</p>
        </>
      ),
    },
    {
      id: "class.furyspawn.divine-transformation",
      upgradesAbilityIds: ["class.furyspawn.monstrous-form"],
      tier: 3,
      prerequisite: "Requirement: divine subclass",
      requiresSubclass: "subclass.furyspawn.divine",
      name: "Divine Transformation",
      body: (
        <>
          <p>
            Your angelic or demonic form grows stronger, and you gain the
            following benefit while in your monstrous form:
          </p>
          <ul>
            <li>
              <span>
                <b>Angel:</b> Allies that start their turn within your zone gain
                the benefits of your monstrous regeneration feature if you
                aren't unconscious.
              </span>
            </li>
            <li>
              <span>
                <b>Demon:</b> When you take damage, hellfire explodes from your
                body at all enemies within your zone, dealing unholy damage
                equal to your tier. This damage can only happen once per turn.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.furyspawn.greater-calamity",
      upgradesAbilityIds: ["subclass.furyspawn.calamity.chosen-calamity"],
      tier: 3,
      prerequisite: "Requirement: calamity subclass",
      requiresSubclass: "subclass.furyspawn.calamity",
      name: "Greater Calamity",
      body: (
        <>
          <p>Depending on your chosen calamity, you gain the following:</p>
          <ul>
            <li>
              <span>
                <b>Blizzard:</b> When you gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                from this chosen calamity, all allies within your zone also gain
                temporary hit points equal to your tier.
              </span>
            </li>
            <li>
              <span>
                <b>Inferno:</b> When enemies take damage from this chosen
                calamity, they also take ongoing fire damage equal to your tier.
              </span>
            </li>
            <li>
              <span>
                <b>Plague:</b> The penalty from this chosen calamity's hindered
                condition increases to <Modifier type="mf" count="2" />.
              </span>
            </li>
            <li>
              <span>
                <b>Storm:</b> Pulled or pushed enemies from this chosen calamity
                are also knocked prone.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.furyspawn.greater-drain",
      tier: 3,
      prerequisite: "Requirement: undeath subclass",
      requiresSubclass: "subclass.furyspawn.undeath",
      name: "Greater Drain",
      body: (
        <>
          <p>
            When you see a creature take damage within your zone, you gain{" "}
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
      id: "class.furyspawn.frightening-howl",
      upgradesAbilityIds: [
        "class.furyspawn.fury",
        "class.furyspawn.monstrous-form",
      ],
      tier: 3,
      prerequisite: "Requirement: beast subclass",
      requiresSubclass: "subclass.furyspawn.beast",
      name: "Frightening Howl",
      attackRoll: true,
      body: (
        <>
          <p>
            When you use monstrous form, reach greater fury, or reach apex fury,
            make an attack roll against the Spirit of each enemy within 1 zone.
          </p>
          <ul>
            <li>
              <span>
                <b>Critical: </b>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (scene ends) or{" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (scene ends) if already hindered
              </span>
            </li>
            <li>
              <span>
                <b>Success: </b>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends) or{" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends) if already hindered
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.furyspawn.unkillable-monster",
      requiresFeature: "class.furyspawn.fury",
      tier: 3,
      name: "Unkillable Monster",
      body: (
        <>
          <p>
            When you would be reduced to 0 hit points while in monstrous form
            and have at least 4 fury points, you can instead lose all your fury
            points and <ToolTip preset="heal" /> equal to your shaken value
            without spending a recovery.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
