import { OrdinaryGrant } from "../../components/ClassHeader/OrdinaryGrant";
import Modifier from "../../components/Modifier";
import { GrantReference } from "../../components/ClassHeader/GrantReference";
import { ClassReferenceLink } from "../../components/ClassHeader/ClassReferenceLink";
import { Link } from "react-router-dom";
import type { PublishedClass } from "./types";

export const magesmith = {
  id: "class.magesmith",
  name: "Magesmith",
  description: (
    <p>
      Magesmiths approach magic with an engineering mind, eager to create
      wondrous magical tools. Magesmiths might be magical tinkerers, warriors
      enhanced through arcane technology, or adventuring scholars eager to
      uncover magical relics of past ages. Play a magesmith if you want to
      create magical items to bolster yourself and allies.
    </p>
  ),
  stats: {
    themes: ["theme.arcane"],
    defenses: ["Spirit"],
    hp: 12,
    recoveries: 7,
    armor: ["Mystic robes", "Light armor", "Shields"],
    weapons: ["All weapons"],
  },
  equipment: (
    <li>
      <span>
        <b>Starting Equipment:</b> You gain one armor, one weapon, and an
        implement.
      </span>
      <ul className="secondary-list">
        <li>
          <span>
            <i>Suggestion:</i> You gain light armor, long ranged bow, and a
            standard melee blade as your implement.
          </span>
        </li>
      </ul>
    </li>
  ),
  features: [
    {
      id: "class.magesmith.magesmith-magic",
      level: 1,
      magic: {
        mana: { 1: 1, 5: 3, 8: 5 },
        traditions: ["arcane", "life", "protection", "teleportation", "war"],
        startingSpellTier: 1,
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [3, 6, 9],
      },
      name: "Magesmith Magic",
      body: (
        <>
          <p>You invoke magic through items.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 1, increasing to 3 at 5th level, and 5 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn a magic tradition from the
                following list:{" "}
                <Link className="internal-link" to="/battle-spells#arcane">
                  arcane
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#life">
                  life
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#protection">
                  protection
                </Link>{" "}
                ,{" "}
                <Link
                  className="internal-link"
                  to="/battle-spells#teleportation"
                >
                  teleportation
                </Link>{" "}
                , or{" "}
                <Link className="internal-link" to="/battle-spells#war">
                  war
                </Link>
                . You also learn a tier 1 battle spell from that tradition.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the arcane magic tradition.
                    From the arcane tradition, you learn the arcane dart and
                    chaos burst battle spells.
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
      id: "class.magesmith.talented-artificer",
      upgradesAbilityIds: ["theme.arcane.artificer"],
      level: 1,
      themeGrant: "theme.arcane.artificer",
      name: "Talented Artificer",
      body: (
        <>
          <p>
            You gain the artificer theme talent, and the bonus from this talent
            increases to <Modifier type="f" count="2" />.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.arcane-upgrades",
      level: 1,
      upgradesLearned: { 1: 4, 5: 1, 8: 1 },
      name: "Arcane Upgrades",
      body: (
        <>
          <p>
            You can infuse items with magical power. You can spend 10 minutes to
            infuse a single item in your possession with an upgrade. The maximum
            number of upgrades you can have equals 1 plus your tier. An item can
            have a number of upgrades up to your tier, but can’t have the same
            upgrade multiple times. You can end any upgrade you've created when
            you infuse an item with a new upgrade.
          </p>
          <p>
            You start off knowing <OrdinaryGrant limited={2}>4</OrdinaryGrant>{" "}
            upgrades and learn an additional upgrade at 5th level and 8th level.
            See{" "}
            <ClassReferenceLink to="/classes/magesmith#reference">
              Magesmith Upgrades
            </ClassReferenceLink>
            . If you die, then any upgrades you created fade after several days.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.expert-relic-user",
      benefit: { extraAlignment: 1 },
      level: 3,
      name: "Expert Relic User",
      body: (
        <>
          <p>
            Your{" "}
            <Link className="internal-link" to="/relics">
              align limit
            </Link>{" "}
            for relics increases to 1 plus your tier.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the machinist subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.magesmith.machinist",
      name: "Machinist",
      subtitle: "Arcane Inventor",
      description: (
        <p>
          You create arcane machines that blast your foes or protect your
          allies.
        </p>
      ),
      features: [
        {
          id: "subclass.magesmith.machinist.arcane-turret",
          level: 1,
          card: {
            name: "Arcane Turret",
            actType: "Action",
            descriptor:
              "You quickly assemble a magical cannon that scurries away and becomes activated.",
            frequency: "At-will",
            duration: "Scene ends",
            keywords: "Magical, Summon",
            effect: (
              <span>
                <span>
                  You create a turret within 1 zone of you with defenses equal
                  to your own and with 1 hit point. When you command your
                  turret, it can only{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>{" "}
                  or use one of the below actions:
                </span>
                <ul>
                  <li>
                    <span>
                      <i>Fire:</i> The turret’s zone becomes a{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#zone-types"
                      >
                        dangerous zone
                      </Link>{" "}
                      (1 arcane damage per your tier) only for enemies (next
                      turn ends).
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Magnify:</i> The turret’s zone becomes a{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#zone-types"
                      >
                        difficult zone
                      </Link>{" "}
                      only for enemies (next turn ends).
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Shield:</i> All creatures of your choice within the
                      turret’s zone, except the turret, gain temporary hit
                      points equal to your tier (scene ends).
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
      id: "subclass.magesmith.magemech",
      name: "Magemech",
      subtitle: "Armored Artificer",
      description: (
        <p>
          You have created a magical suit of armor that encases your body in
          premier protection.{" "}
        </p>
      ),
      features: [
        {
          id: "subclass.magesmith.magemech.mech-suit",
          level: 1,
          choose: 1,
          suits: [
            {
              id: "subclass.magesmith.magemech.stalker",
              description: (
                <li>
                  <span>
                    <b>Stalker:</b> This model counts as light armor. While
                    wearing the stalker mech, you gain{" "}
                    <GrantReference>the following ability:</GrantReference>
                  </span>
                </li>
              ),
              ability: {
                id: "subclass.magesmith.magemech.stalker-mode",
                card: {
                  name: "Stalker Mode",
                  actType: "Maneuver",
                  descriptor:
                    "Your mech suit blurs your form, cloaking you from your foes.",
                  frequency: "At-will",
                  keywords: "Magical",
                  effect: (
                    <span>
                      You become{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#stealth"
                      >
                        invisible
                      </Link>{" "}
                      (next turn ends). This invisibility ends early if you use
                      a hostile ability.
                    </span>
                  ),
                },
              },
            },
            {
              id: "subclass.magesmith.magemech.vanguard",
              description: (
                <li>
                  <span>
                    <b>Vanguard:</b> This model counts as heavy armor, and you
                    are trained in it despite not being trained in normal heavy
                    armor. While wearing the vanguard mech, you gain{" "}
                    <GrantReference>the following ability:</GrantReference>
                  </span>
                </li>
              ),
              ability: {
                id: "subclass.magesmith.magemech.vanguard-challenge",
                card: {
                  name: "Vanguard Challenge",
                  actType: "Maneuver",
                  descriptor:
                    "You unleash a pulse of energy that shields your mech suit while drawing a foe’s attention.",
                  frequency: "At-will",
                  target: "1 creature within 1 zone",
                  keywords: "Magical",
                  effect: (
                    <span>
                      You gain 1 temporary hit point per your tier (scene ends)
                      and the target becomes{" "}
                      <Link className="internal-link" to="/conditions#taunted">
                        taunted
                      </Link>{" "}
                      by you (next turn ends).
                    </span>
                  ),
                },
              },
            },
          ],
          name: "Mech Suit",
          body: (
            <>
              <p>
                You design a mech suit that only you can wear, which takes an
                action to equip on or off. Choose the type of suit you’ve
                created:
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.magesmith.runesmith",
      name: "Runesmith",
      subtitle: "Weaver of Runes",
      description: (
        <p>
          You have studied the magic of runes, and have learned to apply arcane
          runes to armor of allies and enemies.
        </p>
      ),
      features: [
        {
          id: "subclass.magesmith.runesmith.etch-rune",
          level: 1,
          card: {
            name: "Etch Rune",
            actType: "Action",
            descriptor:
              "You trace the outline of a rune in the air, which then appears on an ally or foe.",
            frequency: "At-will",
            duration: "Focus until scene ends",
            target: "1 creature within 1 zone",
            keywords: "Magical, Range",
            effect: (
              <span>
                <span>Choose one of the following effects:</span>
                <ul>
                  <li>
                    <span>
                      <i>Destruction:</i> Whenever the target takes damage, they
                      take additional damage equal to your tier.
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Protection:</i> When you use this ability and when you
                      focus, the target gains{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#temporary-hit-points"
                      >
                        temporary hit points
                      </Link>{" "}
                      equal to your proficiency bonus (scene ends).
                    </span>
                  </li>
                  <li>
                    <span>
                      <i>Strength:</i> The target gains{" "}
                      <Modifier type="f" count="1" /> to{" "}
                      <Link
                        className="internal-link"
                        to="/rules/combat#attack-roll"
                      >
                        attack rolls
                      </Link>
                      .
                    </span>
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
      id: "class.magesmith.additional-upgrades",
      tier: 1,
      repeatable: true,
      learnUpgrades: 2,
      name: "Additional Upgrades",
      body: (
        <>
          <p>
            Learn two upgrades from arcane upgrades. You can take this class
            talent multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.expanded-magesmith-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Magesmith Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in magesmith magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.infuse-armor",
      tier: 1,
      card: {
        name: "Infuse Armor",
        actType: "Reaction",
        descriptor:
          "As you use magic, you siphon some of the arcane energy to empower an ally’s armor.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a spell",
        effect:
          "Choose a creature within 1 zone. The target’s Guard increases by +1 until the end of your next turn.",
      },
    },
    {
      id: "class.magesmith.infuse-weapon",
      tier: 1,
      card: {
        name: "Infuse Weapon",
        actType: "Reaction",
        descriptor:
          "As you use magic, you siphon some of the arcane energy to empower an ally’s weapon.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a spell",
        effect: (
          <span>
            Choose a creature within 1 zone. When the target deals damage from
            an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            , they deal additional damage equal to the triggering spell's tier
            (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "class.magesmith.rapid-upgrade",
      tier: 1,
      card: {
        name: "Rapid Upgrade",
        actType: "Maneuver",
        descriptor:
          "You have learned how to quickly upgrade items in the heat of battle.",
        frequency: "At-will",
        keywords: "Magical, Range",
        target: "1 creature within 1 zone",
        effect:
          "Infuse an item of the target’s with an upgrade from arcane upgrades.",
      },
    },
    {
      id: "class.magesmith.advanced-mech",
      upgradesAbilityIds: [
        "subclass.magesmith.magemech.stalker-mode",
        "subclass.magesmith.magemech.vanguard-challenge",
      ],
      tier: 2,
      prerequisite: "Requirement: magemech subclass",
      requiresSubclass: "subclass.magesmith.magemech",
      name: "Advanced Mech",
      body: (
        <>
          <p>Your mech suit is boosted depending on the model:</p>
          <ul>
            <li>
              <span>
                <i>Stalker:</i> When you use stalker mode, you can{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#special-movement"
                >
                  teleport
                </Link>{" "}
                up to 1 zone away and the ability gains the range keyword.
              </span>
            </li>
            <li>
              <span>
                <i>Vanguard:</i> When you use vanguard challenge, you can choose
                an ally within 1 zone to gain the same temporary hit points and
                the ability gains the range keyword.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.magesmith.mass-rune",
      upgradesAbilityIds: ["subclass.magesmith.runesmith.etch-rune"],
      tier: 2,
      prerequisite: "Requirement: runesmith subclass",
      requiresSubclass: "subclass.magesmith.runesmith",
      name: "Mass Rune",
      body: (
        <>
          <p>
            When you use etch rune, you can spend mana equal to your tier to
            target 1d4+1 creatures within 1 zone. You focus on the same rune
            effect for all targets.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.recharge-magic-item",
      tier: 2,
      card: {
        name: "Recharge Magic Item",
        actType: "Action",
        descriptor: "You know how to best get more magic from relics of power.",
        frequency: "At-will",
        keywords: "Magical, Range",
        target: "1 magical item within 1 zone",
        requirement:
          "Targeted item has an encounter ability that has already been used",
        effect: "Targeted item regains another use of its encounter ability.",
      },
    },
    {
      id: "class.magesmith.skittering-turret",
      upgradesAbilityIds: ["subclass.magesmith.machinist.arcane-turret"],
      tier: 2,
      prerequisite: "Requirement: machinist subclass",
      requiresSubclass: "subclass.magesmith.machinist",
      name: "Skittering Turret",
      body: (
        <>
          <p>
            When you command your arcane turret, it can move and use an action.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.spell-store",
      tier: 2,
      card: {
        name: "Spell Store",
        actType: "Free",
        descriptor:
          "You infuse an item with a magical spell to be released later with a command word.",
        frequency: "At-will",
        keywords: "Magical",
        duration: "Until your next safe rest",
        trigger: "You cast a battle spell",
        requirement: "You have fewer stored spells than your tier.",
        effect:
          "The spell’s effect doesn’t happen, but is instead stored in an item you hold. As a maneuver, anyone holding the item can expend the stored spell to activate it as if they had cast it.",
      },
    },
    {
      id: "class.magesmith.dual-functioning-turret",
      upgradesAbilityIds: ["subclass.magesmith.machinist.arcane-turret"],
      tier: 3,
      prerequisite: "Requirement: machinist subclass",
      requiresSubclass: "subclass.magesmith.machinist",
      name: "Dual Functioning Turret",
      body: (
        <>
          <p>
            When you command your arcane turret, you can choose two actions.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.legendary-relic-user",
      benefit: { alignmentByProficiency: true },
      tier: 3,
      name: "Legendary Relic User",
      body: (
        <>
          <p>
            Your{" "}
            <Link className="internal-link" to="/relics">
              align limit
            </Link>{" "}
            for relics increases to your proficiency bonus.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.master-upgrader",
      upgradesAbilityIds: ["class.magesmith.arcane-upgrades"],
      tier: 3,
      name: "Master Upgrader",
      body: (
        <>
          <p>
            The maximum number of upgrades you can have equals your proficiency
            bonus.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.signature-rune",
      upgradesAbilityIds: ["subclass.magesmith.runesmith.etch-rune"],
      tier: 3,
      prerequisite: "Requirement: runesmith subclass",
      requiresSubclass: "subclass.magesmith.runesmith",
      name: "Signature Rune",
      body: (
        <>
          <p>
            Choose one type of rune. When you use etch rune with your chosen
            rune, the ability doesn't require focus and lasts until the scene
            ends. Any effects that occur when you focus instead occur at the
            start of your turn. You can only have one instance of etch rune
            without focus active at a time.
          </p>
        </>
      ),
    },
    {
      id: "class.magesmith.superior-mech",
      upgradesAbilityIds: ["subclass.magesmith.magemech.mech-suit"],
      tier: 3,
      prerequisite: "Requirement: magemech subclass",
      requiresSubclass: "subclass.magesmith.magemech",
      name: "Superior Mech",
      body: (
        <>
          <p>
            When wearing your mech suit, you gain a fly speed equal to your land
            speed and you gain <Modifier type="f" count="1" /> to
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome rolls
            </Link>
            .
          </p>
        </>
      ),
    },
  ],
  reference: {
    name: "Magesmith Upgrades",
    intro: (
      <p>
        When you learn an arcane upgrade, you choose from the following options.
        Some upgrades require you to have a certain tier before you can learn
        them.
      </p>
    ),
    upgrades: [
      {
        id: "class.magesmith.aegis-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        name: "Aegis Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder’s Guard increases
              by +1.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.aether-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        name: "Aether Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder’s Spirit
              increases by +1.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.awareness-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        name: "Awareness Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains blind
              vision within 1 zone.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.climb-upgrade",
        name: "Climb Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains a climb
              speed of 1.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.destruction-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        wielderAbility: {
          id: "class.magesmith.destruction-field",
          card: {
            name: "Destruction Field",
            actType: "Maneuver",
            descriptor:
              "You unleash the power of your upgrade for arcane energy to lash out at nearby foes.",
            frequency: "At-will",
            keywords: "Aura, Magical",
            duration: "Scene ends",
            effect: (
              <span>
                Your zone becomes a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  dangerous zone
                </Link>{" "}
                (1 arcane damage per your tier) only for enemies
              </span>
            ),
          },
        },
        name: "Destruction Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains the
              following ability:
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.dimensional-upgrade",
        frequency: "Once per scene",
        spellGrants: [
          {
            contentId: "spell.teleportation.dimensional-step",
            wielderCast: "Once per scene · No mana",
          },
        ],
        name: "Dimensional Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder can cast the{" "}
              <Link
                className="internal-link"
                to="/battle-spells#teleportation-dimensional-step"
              >
                dimensional step
              </Link>{" "}
              battle spell once per{" "}
              <Link className="internal-link" to="/rules/adventuring#scene">
                scene
              </Link>{" "}
              without spending mana, even if they don’t know the spell.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.elemental-upgrade",
        prerequisite: "Requirement: only on weapons",
        weaponOnly: true,
        name: "Elemental Upgrade",
        body: (
          <>
            <p>
              The weapon's damage type changes to a damage type of your choice.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.explosive-upgrade",
        prerequisite: "Requirement: only on weapons",
        weaponOnly: true,
        name: "Explosive Upgrade",
        body: (
          <>
            <p>
              When a creature gets a critical success on a{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with the upgraded weapon, 1d4+1 other enemies within the target’s
              zone take 1 arcane damage per your tier.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.fly-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        name: "Fly Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains a fly speed
              of 1.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.fortitude-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        name: "Fortitude Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder’s maximum hit
              points increase by double your proficiency bonus.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.gravity-upgrade",
        prerequisite: "Requirement: tier 2",
        minimumTier: 2,
        wielderAbility: {
          id: "class.magesmith.gravity-field",
          card: {
            name: "Gravity Field",
            actType: "Maneuver",
            descriptor:
              "You unleash the power of your upgrade to dampen the gravity around nearby foes.",
            frequency: "At-will",
            keywords: "Aura, Magical",
            duration: "Scene ends",
            effect: (
              <span>
                Your zone becomes a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  difficult zone
                </Link>{" "}
                only for enemies
              </span>
            ),
          },
        },
        name: "Gravity Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains the
              following ability:
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.keen-upgrade",
        prerequisite: "Requirement: only on weapons",
        weaponOnly: true,
        name: "Keen Upgrade",
        body: (
          <>
            <p>
              When a creature gets a critical success on a{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with the upgraded weapon, the target takes 1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage per your tier.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.phase-upgrade",
        name: "Phase Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder has{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                phasing
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.resistance-upgrade",
        name: "Resistance Upgrade",
        body: (
          <>
            <p>
              Choose one damage type except for physical. While the upgraded
              item is equipped, the wielder gains{" "}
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
        id: "class.magesmith.shield-upgrade",
        name: "Shield Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder starts any
              encounter with{" "}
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
        id: "class.magesmith.sight-upgrade",
        name: "Sight Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains night
              vision.
            </p>
          </>
        ),
      },
      {
        id: "class.magesmith.water-upgrade",
        name: "Water Upgrade",
        body: (
          <>
            <p>
              While the upgraded item is equipped, the wielder gains a swim
              speed of 1 and can breathe underwater.
            </p>
          </>
        ),
      },
    ],
  },
} as const satisfies PublishedClass;
