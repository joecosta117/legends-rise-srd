import { expandedTraining } from "./shared";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import type { PublishedClass } from "./types";

export const swordmage = {
  id: "class.swordmage",
  name: "Swordmage",
  description: (
    <p>
      Swordmages are unique warriors that learn magic and how to wield weapons.
      Swordmages might be elite bodyguards, members of a mystic order, or
      magical soldiers. Play a swordmage if you want to blend magic with weapons
      to be an arcane combatant.
    </p>
  ),
  stats: {
    themes: ["theme.arcane"],
    defenses: ["Guard", "Spirit"],
    hp: 12,
    recoveries: 7,
    armor: ["Mystic robes", "Light armor"],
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
      id: "class.swordmage.fighting-style",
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
                <Link className="internal-link" to="/fighting-styles#skirmish">
                  skirmish
                </Link>{" "}
                fighting style and double charge technique.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.swordmage.swordmage-magic",
      level: 1,
      magic: {
        mana: { 1: 1, 5: 3, 8: 5 },
        traditions: [
          "air",
          "arcane",
          "earth",
          "fire",
          "ice",
          "protection",
          "teleportation",
          "war",
          "water",
        ],
        startingSpellTier: 1,
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [3, 6, 9],
      },
      name: "Swordmage Magic",
      body: (
        <>
          <p>You channel elemental and battle magic through your weapon.</p>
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
                <Link className="internal-link" to="/battle-spells#air">
                  air
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#arcane">
                  arcane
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
                ,{" "}
                <Link className="internal-link" to="/battle-spells#protection">
                  protection
                </Link>
                ,{" "}
                <Link
                  className="internal-link"
                  to="/battle-spells#teleportation"
                >
                  teleportation
                </Link>
                ,{" "}
                <Link className="internal-link" to="/battle-spells#war">
                  war
                </Link>
                , or{" "}
                <Link className="internal-link" to="/battle-spells#water">
                  water
                </Link>
                . You also learn a tier 1 battle spell from that tradition.
              </span>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you learn
                a battle spell or a magic tradition from swordmage magic.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      level: 1,
      id: "class.swordmage.arcane-weapon",
      name: "Arcane Weapon",
      grant: {
        actType: "Free Action",
        body: (
          <>
            As a free action, you can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            your arcane weapon to your hand if it is within 1 mile of you, the
            same realm as you at tier 2, or anywhere at tier 3.
          </>
        ),
      },
      body: (
        <>
          You have attuned yourself to a weapon that typically serves as your
          implement. Choose one weapon to become your arcane weapon. You can
          change your arcane weapon to a different weapon with an action.
        </>
      ),
    },
    {
      level: 1,
      id: "class.swordmage.enspell-weapon",
      card: {
        name: "Enspell Weapon",
        actType: "Maneuver",
        descriptor:
          "You channel a spell into your blade to unleash as you swing.",
        requirement:
          "You’re wielding your arcane weapon and your weapon isn't already enspelled.",
        duration: "Next turn ends",
        frequency: "At-will",
        effect: (
          <span>
            <span>
              <span>
                You cast a battle spell that takes a maneuver or action, has a
                target, but the effect only triggers on the target of your next{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                before this ability ends.
              </span>
              <ul>
                <li>
                  <span>
                    If the spell deals damage, change your strike's damage type
                    to match the spell's damage type.
                  </span>
                </li>
                <li>
                  <span>
                    Use your strike's{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#attack-roll"
                    >
                      attack roll
                    </Link>{" "}
                    for spells requiring one.
                  </span>
                </li>
                <li>
                  <span>
                    If the spell targets multiple creatures, zones, or zone
                    borders, then your strike's target must be one of the
                    targets, in a targeted zone, or next to a targeted zone
                    border.
                  </span>
                </li>
              </ul>
            </span>
          </span>
        ),
      },
    },
    {
      id: "class.swordmage.dimensional-enspell",
      upgradesAbilityIds: ["class.swordmage.enspell-weapon"],
      level: 3,
      name: "Dimensional Enspell",
      body: (
        <>
          <p>
            You can siphon some of your spell energy to travel across the
            battlefield. When you enspell weapon with a tier 1+ battle spell,
            you can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            up to 1 zone.
          </p>
        </>
      ),
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the chaos knight subclass, or another subclass of your choice. At
      1st level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.swordmage.chaos-knight",
      name: "Chaos Knight",
      subtitle: "Wielder of Destructive Magic",
      description: (
        <p>You manipulate chaotic magic from your weapon to wreak havoc.</p>
      ),
      features: [
        {
          level: 1,
          id: "subclass.swordmage.chaos-knight.destructive-enspell",
          card: {
            name: "Destructive Enspell",
            actType: "Reaction",
            descriptor:
              "Chaotic magic lashes out from your weapon toward a foe.",
            trigger: <span>You use enspell weapon</span>,
            keywords: "Magical, Range",
            frequency: "At-will",
            target: "1 creature within 1 zone",
            effect:
              "Target takes arcane damage equal to your tier, or damage of the spell's damage type if the triggering spell deals damage.",
          },
        },
      ],
    },
    {
      id: "subclass.swordmage.aegis",
      name: "Aegis",
      subtitle: "Arcane Protector",
      description: (
        <p>
          You focus on protecting others from harm by channeling abjuration
          magic through your weapon.
        </p>
      ),
      features: [
        {
          id: "subclass.swordmage.aegis.aegis-shield",
          level: 1,
          card: {
            name: "Aegis Shield",
            actType: "Reaction",
            descriptor:
              "You impose a magical shield to deflect incoming harm against a friend.",
            trigger: (
              <span>
                You see a creature make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against your ally within 1 zone
              </span>
            ),
            keywords: "Magical, Range",
            frequency: "At-will",
            effect:
              "Triggering attack roll against only the ally takes +1 misfortune",
          },
        },
      ],
    },
    {
      id: "subclass.swordmage.mage-hunter",
      name: "Mage Hunter",
      subtitle: "Bane of Spellcasters",
      description: (
        <p>
          You specialize in using magical fighting skills to hunt down rogue
          spellcasters and other supernatural threats.
        </p>
      ),
      features: [
        {
          id: "subclass.swordmage.mage-hunter.dimensional-interrupt",
          level: 1,
          attackRoll: true,
          card: {
            name: "Dimensional Interrupt",
            actType: "Reaction",
            descriptor:
              "As you spot an enemy spellcaster using magic, you teleport to interrupt them.",
            trigger:
              "You see a creature within 1 zone use or focus on a magical ability",
            keywords: "Magical, Range",
            frequency: "At-will",
            effect: (
              <span>
                <Link className="internal-link" to="/combat-abilities#strike">
                  Strike
                </Link>{" "}
                the triggering creature, and you can{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#special-movement"
                >
                  teleport
                </Link>{" "}
                to become{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                with them before your strike
              </span>
            ),
          },
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.swordmage.expanded-swordmage-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Swordmage Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in swordmage magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.expanded-training",
      tier: 1,
      repeatable: true,
      training: { choose: 1, from: ["style", "technique"] },
      name: "Expanded Training",
      body: <>{expandedTraining}</>,
    },
    {
      id: "class.swordmage.focused-enspell",
      tier: 1,
      card: {
        name: "Focused Enspell",
        actType: "Maneuver",
        descriptor:
          "You maintain concentration on your spell as you channel new magic into your weapon.",
        frequency: "At-will",
        effect: "Focus on a magical ability, then enspell weapon",
      },
    },
    {
      id: "class.swordmage.safe-enspell",
      tier: 1,
      card: {
        name: "Safe Enspell",
        actType: "Reaction",
        descriptor:
          "You safeguard your allies while channeling destructive magic into your weapon.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger:
          "You enspell weapon with a spell that targets an entire zone or zone border",
        effect:
          "Choose a number of creatures equal to your proficiency bonus to be unaffected by the triggering spell",
      },
    },
    {
      id: "class.swordmage.studious-enspell",
      tier: 1,
      card: {
        name: "Studious Enspell",
        actType: "Maneuver",
        descriptor:
          "As you channel your weapon with magic, you survey the battlefield.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#study">
              Study
            </Link>{" "}
            then enspell weapon
          </span>
        ),
      },
    },
    {
      id: "class.swordmage.arcane-interrupt",
      tier: 2,
      prerequisite: "Requirement: mage hunter subclass",
      requiresSubclass: "subclass.swordmage.mage-hunter",
      name: "Arcane Interrupt",
      body: (
        <>
          <p>
            When you get a critical success on dimensional interrupt, you negate
            the triggering ability.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.dimensional-lunge",
      tier: 2,
      attackRoll: true,
      card: {
        name: "Dimensional Lunge",
        actType: "Action",
        descriptor:
          "You slash your weapon through a dimensional portal to reach a far enemy.",
        frequency: "At-will",
        keywords: "Magical, Range",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , but your weapon's range extends by +1 zone
          </span>
        ),
      },
    },
    {
      id: "class.swordmage.dimensional-switch",
      upgradesAbilityIds: ["subclass.swordmage.aegis.aegis-shield"],
      tier: 2,
      prerequisite: "Requirement: aegis subclass",
      requiresSubclass: "subclass.swordmage.aegis",
      name: "Dimensional Switch",
      body: (
        <>
          <p>
            When you use aegis shield, you can magically swap places with your
            ally if they are willing. You become the target of the triggering{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            with aegis shield's misfortune penalty applying to the attack roll
            only against you.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.greater-destructive-enspell",
      tier: 2,
      prerequisite: "Requirement: chaos knight subclass",
      requiresSubclass: "subclass.swordmage.chaos-knight",
      name: "Greater Destructive Enspell",
      body: (
        <>
          <p>
            When you get a critical success on a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            empowered by enspell weapon, the target takes{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            damage equal to your tier of the same damage type your strike deals.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.spell-parry",
      tier: 2,
      card: {
        name: "Spell Parry",
        actType: "Reaction",
        descriptor:
          "You slash through incoming magic, weakening it but also siphoning the magic into your own weapon.",
        frequency: "At-will",
        trigger: (
          <span>
            You see a creature within 1 zone make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you with a magical ability
          </span>
        ),
        keywords: "Magical, Range",
        effect: (
          <span>
            Triggering ability's attack roll takes{" "}
            <Modifier type="mf" count="1" />, and your next{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            deals additional damage equal to your tier (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "class.swordmage.dimensional-assault",
      tier: 3,
      attackRoll: true,
      card: {
        name: "Dimensional Assault",
        actType: "Action",
        descriptor:
          "You flourish your weapon then teleport around the battlefield, striking each foe within sight.",
        frequency: "Encounter",
        keywords: "Escalation, Magical, Range",
        requirement: "Your weapon isn't empowered by enspell weapon",
        target: "All enemies within 1 zone",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            each target, and you can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            to each target before you strike. Make a single attack roll for all
            strikes.
          </span>
        ),
      },
    },
    {
      id: "class.swordmage.frequent-interrupt",
      upgradesAbilityIds: [
        "subclass.swordmage.mage-hunter.dimensional-interrupt",
      ],
      tier: 3,
      prerequisite: "Requirement: mage hunter subclass",
      requiresSubclass: "subclass.swordmage.mage-hunter",
      name: "Frequent Interrupt",
      body: (
        <>
          <p>
            You gain a second reaction you can use only for dimensional
            interrupt.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.rapid-aegis",
      upgradesAbilityIds: ["subclass.swordmage.aegis.aegis-shield"],
      tier: 3,
      prerequisite: "Requirement: aegis subclass",
      requiresSubclass: "subclass.swordmage.aegis",
      name: "Rapid Aegis",
      body: (
        <>
          <p>You gain a second reaction you can use only for aegis shield.</p>
        </>
      ),
    },
    {
      id: "class.swordmage.supreme-swordmage",
      upgradesAbilityIds: ["class.swordmage.enspell-weapon"],
      tier: 3,
      name: "Supreme Swordmage",
      body: (
        <>
          <p>
            On your turn, you can enspell weapon as a free action, but only once
            per turn.
          </p>
        </>
      ),
    },
    {
      id: "class.swordmage.unleash-chaos",
      upgradesAbilityIds: [
        "subclass.swordmage.chaos-knight.destructive-enspell",
      ],
      tier: 3,
      prerequisite: "Requirement: chaos knight subclass",
      requiresSubclass: "subclass.swordmage.chaos-knight",
      name: "Unleash Chaos",
      body: (
        <>
          <p>
            When you use destructive enspell, you can instead target a number of
            creatures up to your proficiency bonus within 1 zone.
          </p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
