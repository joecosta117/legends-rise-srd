import { ClassHeading } from "../../components/ClassComplexity";
import { AbilityTalent } from "../../components/Accordion/AbilityTalent";
import { TalentAccordion } from "../../components/Accordion/TalentAccordion";
import "./index.scss";
import AbilityCard from "../../components/AbilityCard";
import { useClassSection } from "../../components/ClassHeader/useClassSection";
import {
  ClassContent,
  FeatureHeading,
} from "../../components/ClassHeader/ClassContent";
import { SubclassAccordion } from "../../components/Accordion/SubclassAccordion";
import { ClassTabs } from "../../components/ClassHeader/ClassTabs";
import fortune from "../../assets/fortune-icon-v2.png";
import { Link } from "react-router-dom";
import ClassHeader from "../../components/ClassHeader";

function Magesmith() {
  const [section, setSection] = useClassSection(true);

  return (
    <ClassContent section={section} className="magesmith">
      <div className="magesmith-content">
        <ClassHeader />
        <ClassTabs
          reference="Magesmith Upgrades"
          name="Magesmith"
          section={section}
          onChange={setSection}
        />
        {section === "details" && (
          <div>
            <ClassHeading name="Magesmith" />
            <p>
              Magesmiths approach magic with an engineering mind, eager to
              create wondrous magical tools. Magesmiths might be magical
              tinkerers, warriors enhanced through arcane technology, or
              adventuring scholars eager to uncover magical relics of past ages.
              Play a magesmith if you want to create magical items to bolster
              yourself and allies.
            </p>
            <h2>Core Features</h2>
            <ul style={{ marginTop: "10px" }}>
              <li>
                <span>
                  <b>Theme:</b> Arcane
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
                  <b>Training:</b> Mystic robes, light armor, shields, and all
                  weapons
                </span>
              </li>
              <li>
                <span>
                  <b>Starting Equipment:</b> You gain one armor, one weapon, and
                  an implement.
                </span>
                <ul className="secondary-list">
                  <li>
                    <span>
                      <i>Suggestion:</i> You gain light armor, long ranged bow,
                      and a standard melee blade as your implement.
                    </span>
                  </li>
                </ul>
              </li>
            </ul>

            <h2>1st Level Features</h2>
            <FeatureHeading as="h3" className="header">
              Magesmith Magic
            </FeatureHeading>
            <p>You invoke magic through items.</p>
            <ul>
              <li>
                <span>
                  <b>Mana:</b> 1, increasing to 3 at 5th level, and 5 at 8th
                  level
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
                  <Link
                    className="internal-link"
                    to="/battle-spells#protection"
                  >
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
                  . You learn a battle spell from your chosen tradition.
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
                  <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you
                  learn a battle spell or a magic tradition from the previous
                  list.
                </span>
              </li>
            </ul>

            <FeatureHeading as="h3" className="header">
              Talented Artificer
            </FeatureHeading>
            <p>
              You gain the artificer theme talent, and the bonus from this
              talent increases to{" "}
              <b>
                +2 <img className="icon" src={fortune} alt="fortune icon" />
              </b>
              .
            </p>

            <FeatureHeading as="h3" className="header">
              Arcane Upgrades
            </FeatureHeading>
            <p>
              You can infuse items with magical power. You can spend 10 minutes
              to infuse a single item in your possession with an upgrade. The
              maximum number of upgrades you can have equals 1 plus your tier.
              An item can have a number of upgrades up to your tier, but can’t
              have the same upgrade multiple times. You can end any upgrade
              you've created when you infuse an item with a new upgrade.
            </p>
            <p>
              You start off knowing 4 upgrades and learn an additional upgrade
              at 5th level and 8th level. See{" "}
              <button
                type="button"
                className="class-section-link"
                onClick={() => setSection("reference")}
              >
                Magesmith Upgrades
              </button>
              . If you die, then any upgrades you created fade after several
              days.
            </p>

            <h3 className="header">Subclass</h3>
            <p>
              Choose the machinist subclass, or another subclass of your choice.
              At 1st level, you gain features from your chosen subclass.
            </p>

            <SubclassAccordion title="Machinist" subtitle="Arcane Inventor">
              <p>
                You create arcane machines that blast your foes or protect your
                allies.
              </p>
              <AbilityCard
                featureHeading={5}
                name="Arcane Turret"
                actType="Action"
                descriptor="You quickly assemble a magical cannon that scurries away and becomes activated."
                frequency="At-will"
                duration="Scene ends"
                keywords="Magical, Summon"
                effect={
                  <span>
                    <span>
                      You create a turret within 1 zone of you with defenses
                      equal to your own and with 1 hit point. When you command
                      your turret, it can only{" "}
                      <Link
                        className="internal-link"
                        to="/combat-abilities#move"
                      >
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
                          (1 arcane damage per your tier) only for enemies until
                          the start of your next turn.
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
                          only for enemies until the start of your next turn.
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
                }
              />
            </SubclassAccordion>
            <SubclassAccordion title="Magemech" subtitle="Armored Artificer">
              <p>
                You have created a magical suit of armor that encases your body
                in premier protection.{" "}
              </p>
              <FeatureHeading as="h5">Mech Suit</FeatureHeading>
              <p>
                You design a mech suit that only you can wear, which takes an
                action to equip on or off. Choose the type of suit you’ve
                created:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Stalker:</b> This model counts as light armor. While
                    wearing the stalker mech, you gain the following ability:
                  </span>
                </li>
                <AbilityCard
                  name="Stalker Mode"
                  actType="Maneuver"
                  descriptor="Your mech suit blurs your form, cloaking you from your foes."
                  frequency="At-will"
                  keywords="Magical"
                  effect={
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
                  }
                />
                <li>
                  <span>
                    <b>Vanguard:</b> This model counts as heavy armor, and you
                    are trained in it despite not being trained in normal heavy
                    armor. While wearing the vanguard mech, you gain the
                    following ability:
                  </span>
                </li>
                <AbilityCard
                  name="Vanguard Challenge"
                  actType="Maneuver"
                  descriptor="You unleash a pulse of energy that shields your mech suit while drawing a foe’s attention."
                  frequency="At-will"
                  target="1 creature within 1 zone"
                  keywords="Magical"
                  effect={
                    <span>
                      You gain 1 temporary hit point per your tier (scene ends)
                      and the target becomes{" "}
                      <Link className="internal-link" to="/conditions#taunted">
                        taunted
                      </Link>{" "}
                      by you (next turn ends).
                    </span>
                  }
                />
              </ul>
            </SubclassAccordion>
            <SubclassAccordion title="Runesmith" subtitle="Weaver of Runes">
              <p>
                You have studied the magic of runes, and have learned to apply
                arcane runes to armor of allies and enemies.
              </p>
              <AbilityCard
                featureHeading={5}
                name="Etch Rune"
                actType="Action"
                descriptor="You trace the outline of a rune in the air, which then appears on an ally or foe."
                frequency="At-will"
                duration="Focus until scene ends"
                target="1 creature within 1 zone"
                keywords="Magical, Range"
                effect={
                  <span>
                    <span>Choose one of the following effects:</span>
                    <ul>
                      <li>
                        <span>
                          <i>Destruction:</i> Whenever the target takes damage,
                          they take additional damage equal to your tier.
                        </span>
                      </li>
                      <li>
                        <span>
                          <i>Protection:</i> When you use this ability and when
                          you focus, the target gains{" "}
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
                          <b>
                            +1{" "}
                            <img
                              className="icon"
                              src={fortune}
                              alt="fortune icon"
                            />
                          </b>{" "}
                          to{" "}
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
                }
              />
            </SubclassAccordion>

            <h2>2nd Level Features</h2>
            <p>
              Starting at 2nd level, you gain one class talent from the{" "}
              <button
                type="button"
                className="class-section-link"
                onClick={() => setSection("talents")}
              >
                Magesmith Talents
              </button>{" "}
              tab. You gain another class talent at 4th, 6th, and 9th levels.
            </p>
            <p>
              You also gain a theme talent from your theme. You gain another
              theme talent at 4th, 6th, and 9th level.
            </p>

            <h2>3rd Level Features</h2>
            <FeatureHeading as="h3" className="header">
              Expert Relic User
            </FeatureHeading>
            <p>
              Your{" "}
              <Link className="internal-link" to="/relics">
                align limit
              </Link>{" "}
              for relics increases to 1 plus your tier.
            </p>
          </div>
        )}

        {section === "talents" && (
          <div>
            <h1>Magesmith Class Talents</h1>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a class talent from the
              below list. You can only pick a class talent of your tier or
              lower.
            </p>
            <h2>Tier 1 Class Talents</h2>
            <TalentAccordion title="Additional Upgrades">
              <p>
                Learn two upgrades from arcane upgrades. You can take this class
                talent multiple times.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Expanded Magesmith Magic">
              <p>
                Learn a battle spell or{" "}
                <Link className="internal-link" to="/battle-spells">
                  magic tradition
                </Link>{" "}
                from one listed in magesmith magic. You can take this class
                talent multiple times.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Infuse Armor"
              actType="Reaction"
              descriptor="As you use magic, you siphon some of the arcane energy to empower an ally’s armor."
              frequency="At-will"
              keywords="Spellshape"
              trigger="You cast a spell"
              effect="Choose a creature within 1 zone. The target’s Guard increases by +1 until the start of your next turn."
            />

            <AbilityTalent
              name="Infuse Weapon"
              actType="Reaction"
              descriptor="As you use magic, you siphon some of the arcane energy to empower an ally’s weapon."
              frequency="At-will"
              keywords="Spellshape"
              trigger="You cast a spell"
              effect={
                <span>
                  Choose a creature within 1 zone. When the target deals damage
                  from an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>
                  , they deal additional damage equal to the triggering spell's
                  tier (next turn ends).
                </span>
              }
            />

            <AbilityTalent
              name="Rapid Upgrade"
              actType="Maneuver"
              descriptor="You have learned how to quickly upgrade items in the heat of battle."
              frequency="At-will"
              keywords="Magical, Range"
              target="1 creature within 1 zone"
              effect="Infuse an item of the target’s with an upgrade from arcane upgrades."
            />

            <h2>Tier 2 Class Talents</h2>
            <TalentAccordion
              title="Advanced Mech"
              prerequisite="Requirement: magemech subclass"
            >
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
                    <i>Vanguard:</i> When you use vanguard challenge, you can
                    choose an ally within 1 zone to gain the same temporary hit
                    points and the ability gains the range keyword.
                  </span>
                </li>
              </ul>
            </TalentAccordion>

            <TalentAccordion
              title="Mass Rune"
              prerequisite="Requirement: runesmith subclass"
            >
              <p>
                When you use etch rune, you can spend mana equal to your tier to
                target 1d4+1 creatures within 1 zone. You focus on the same rune
                effect for all targets.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Recharge Magic Item"
              actType="Action"
              descriptor="You know how to best get more magic from relics of power."
              frequency="At-will"
              keywords="Magical, Range"
              target="1 magical item within 1 zone"
              requirement="Targeted item has an encounter ability that has already been used"
              effect="Targeted item regains another use of its encounter ability."
            />

            <TalentAccordion
              title="Skittering Turret"
              prerequisite="Requirement: machinist subclass"
            >
              <p>
                When you command your arcane turret, it can move and use an
                action.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Spell Store"
              actType="Free"
              descriptor="You infuse an item with a magical spell to be released later with a command word."
              frequency="At-will"
              keywords="Magical"
              duration="Until your next safe rest"
              trigger="You cast a battle spell"
              requirement="You have fewer stored spells than your tier."
              effect="The spell’s effect doesn’t happen, but is instead stored in an item you hold. As a maneuver, anyone holding the item can expend the stored spell to activate it as if they had cast it."
            />

            <h2>Tier 3 Class Talents</h2>
            <TalentAccordion
              title="Dual Functioning Turret"
              prerequisite="Requirement: machinist subclass"
            >
              <p>
                When you command your arcane turret, you can choose two actions.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Legendary Relic User">
              <p>
                Your{" "}
                <Link className="internal-link" to="/relics">
                  align limit
                </Link>{" "}
                for relics increases to your proficiency bonus.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Master Upgrader">
              <p>
                The maximum number of upgrades you can have equals your
                proficiency bonus.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Signature Rune"
              prerequisite="Requirement: runesmith subclass"
            >
              <p>
                Choose one type of rune. When you use etch rune with your chosen
                rune, the ability doesn't require focus and lasts until the
                scene ends. Any effects that occur when you focus instead occur
                at the start of your turn. You can only have one instance of
                etch rune without focus active at a time.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Superior Mech"
              prerequisite="Requirement: magemech subclass"
            >
              <p>
                When wearing your mech suit, you gain a fly speed equal to your
                land speed and you gain{" "}
                <b>
                  +1 <img className="icon" src={fortune} alt="fortune icon" />
                </b>{" "}
                to
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome rolls
                </Link>
                .
              </p>
            </TalentAccordion>
          </div>
        )}

        {section === "reference" && (
          <div>
            <h1>Magesmith Upgrades</h1>
            <p>
              When you learn an arcane upgrade, you choose from the following
              options. Some upgrades require you to have a certain tier before
              you can learn them.
            </p>

            <TalentAccordion
              title="Aegis Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder’s Guard
                increases by +1.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Aether Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder’s Spirit
                increases by +1.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Awareness Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder gains blind
                vision within 1 zone.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Climb Upgrade">
              <p>
                While the upgraded item is equipped, the wielder gains a climb
                speed of 1.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Destruction Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder gains the
                following ability:
              </p>
              <AbilityCard
                name="Destruction Field"
                actType="Maneuver"
                descriptor="You unleash the power of your upgrade for arcane energy to lash out at nearby foes."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends"
                effect={
                  <span>
                    Your zone becomes a{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#zone-types"
                    >
                      dangerous zone
                    </Link>{" "}
                    (1 arcane damage per your tier) only for enemies
                  </span>
                }
              />
            </TalentAccordion>

            <TalentAccordion title="Dimensional Upgrade">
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
            </TalentAccordion>

            <TalentAccordion
              title="Elemental Upgrade"
              prerequisite="Requirement: only on weapons"
            >
              <p>
                The weapon's damage type changes to a damage type of your
                choice.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Explosive Upgrade"
              prerequisite="Requirement: only on weapons"
            >
              <p>
                When a creature gets a critical success on a{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                with the upgraded weapon, 1d4+1 other enemies within the
                target’s zone take 1 arcane damage per your tier.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Fly Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder gains a fly
                speed of 1.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Fortitude Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder’s maximum hit
                points increase by double your proficiency bonus.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Gravity Upgrade"
              prerequisite="Requirement: tier 2"
            >
              <p>
                While the upgraded item is equipped, the wielder gains the
                following ability:
              </p>
              <AbilityCard
                name="Gravity Field"
                actType="Maneuver"
                descriptor="You unleash the power of your upgrade to dampen the gravity around nearby foes."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends"
                effect={
                  <span>
                    Your zone becomes a{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#zone-types"
                    >
                      difficult zone
                    </Link>{" "}
                    only for enemies
                  </span>
                }
              />
            </TalentAccordion>

            <TalentAccordion
              title="Keen Upgrade"
              prerequisite="Requirement: only on weapons"
            >
              <p>
                When a creature gets a critical success on a{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                with the upgraded weapon, the target takes 1{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                physical damage per your tier.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Phase Upgrade">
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
            </TalentAccordion>

            <TalentAccordion title="Resistance Upgrade">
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
            </TalentAccordion>

            <TalentAccordion title="Shield Upgrade">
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
            </TalentAccordion>

            <TalentAccordion title="Sight Upgrade">
              <p>
                While the upgraded item is equipped, the wielder gains night
                vision.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Water Upgrade">
              <p>
                While the upgraded item is equipped, the wielder gains a swim
                speed of 1 and can breathe underwater.
              </p>
            </TalentAccordion>
          </div>
        )}
      </div>
    </ClassContent>
  );
}

export default Magesmith;
