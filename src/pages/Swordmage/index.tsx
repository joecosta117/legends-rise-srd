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
import ClassHeader from "../../components/ClassHeader";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";

function Swordmage() {
  const [section, setSection] = useClassSection();

  return (
    <ClassContent section={section} className="swordmage">
      <div className="swordmage-content">
        <ClassHeader />
        <ClassTabs name="Swordmage" section={section} onChange={setSection} />
        {section === "details" && (
          <div>
            <ClassHeading name="Swordmage" />
            <p>
              Swordmages are unique warriors that learn magic and how to wield
              weapons. Swordmages might be elite bodyguards, members of a mystic
              order, or magical soldiers. Play a swordmage if you want to blend
              magic with weapons to be an arcane combatant.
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
                  <b>Defense Bonus:</b> +1 to Guard and Spirit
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
                  <b>Training:</b> Mystic robes, light armor, and all weapons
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
              Fighting Style
            </FeatureHeading>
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
                    to="/fighting-styles#skirmish"
                  >
                    skirmish
                  </Link>{" "}
                  fighting style and hit and run technique.
                </span>
              </li>
            </ul>

            <FeatureHeading as="h3" className="header">
              Swordmage Magic
            </FeatureHeading>
            <p>You channel elemental and battle magic through your weapon.</p>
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
                  <Link
                    className="internal-link"
                    to="/battle-spells#protection"
                  >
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
                  . You learn a battle spell from your chosen tradition.
                </span>
              </li>
              <li>
                <span>
                  <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you
                  learn a battle spell or a magic tradition from swordmage
                  magic.
                </span>
              </li>
            </ul>

            <FeatureHeading as="h3" className="header">
              Arcane Weapon
            </FeatureHeading>
            <p>
              You have attuned yourself to a weapon that typically serves as
              your implement. Choose one weapon to become your arcane weapon.
              You can change your arcane weapon to a different weapon with an
              action. As a free action, you can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              your arcane weapon to your hand if it is within 1 mile of you, the
              same realm as you at tier 2, or anywhere at tier 3.
            </p>

            <AbilityCard
              featureHeading
              name="Enspell Weapon"
              actType="Maneuver"
              descriptor="You channel a spell into your blade to unleash as you swing."
              requirement="You’re wielding your arcane weapon and your weapon isn't already enspelled."
              duration="Next turn ends"
              frequency="At-will"
              effect={
                <span>
                  <span>
                    <span>
                      You cast a battle spell that takes a maneuver or action,
                      has a target, but the effect only triggers on the target
                      of your next{" "}
                      <Link
                        className="internal-link"
                        to="/combat-abilities#strike"
                      >
                        strike
                      </Link>{" "}
                      before this ability ends.
                    </span>
                    <ul>
                      <li>
                        <span>
                          If the spell deals damage, change your strike's damage
                          type to match the spell's damage type.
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
                          If the spell targets multiple creatures, zones, or
                          zone borders, then your strike's target must be one of
                          the targets, in a targeted zone, or next to a targeted
                          zone border.
                        </span>
                      </li>
                    </ul>
                  </span>
                  {/* <span>
                    You cast a battle spell that takes a maneuver or action, has
                    a target, but the effect triggers only against the target of
                    your next{" "}
                    <Link
                      className="internal-link"
                      to="/combat-abilities#strike"
                    >
                      strike
                    </Link>
                    . If you don’t strike before this ability's duration, then
                    the spell fades. If the spell deals damage, change your
                    strike's damage type to match. Use your strike's{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#attack-roll"
                    >
                      attack roll
                    </Link>{" "}
                    for spells requiring one. If the spell targets multiple
                    creatures, zones, or zone borders, then your strike's target
                    must be one of the targeted creatures, in a targeted zone,
                    or next to a targeted zone border.
                  </span> */}
                </span>
              }
            />

            <h3 className="header">Subclass</h3>
            <p>
              Choose the chaos knight subclass, or another subclass of your
              choice. At 1st level, you gain features from your chosen subclass.
            </p>

            <SubclassAccordion
              title="Chaos Knight"
              subtitle="Wielder of Destructive Magic"
            >
              <p>
                You manipulate chaotic magic from your weapon to wreak havoc.
              </p>
              <AbilityCard
                featureHeading={5}
                name="Destructive Enspell"
                actType="Reaction"
                descriptor="Chaotic magic lashes out from your weapon toward a foe."
                trigger={<span>You use enspell weapon</span>}
                keywords="Magical, Range"
                frequency="At-will"
                target="1 creature within 1 zone"
                effect="Target takes arcane damage equal to your tier, or damage of the spell's damage type if the triggering spell deals damage."
              />
            </SubclassAccordion>
            <SubclassAccordion title="Aegis" subtitle="Arcane Protector">
              <p>
                You focus on protecting others from harm by channeling
                abjuration magic through your weapon.
              </p>
              <AbilityCard
                featureHeading={5}
                name="Aegis Shield"
                actType="Reaction"
                descriptor="You impose a magical shield to deflect incoming harm against a friend."
                trigger={
                  <span>
                    You see a creature make an{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#attack-roll"
                    >
                      attack roll
                    </Link>{" "}
                    against your ally within 1 zone
                  </span>
                }
                keywords="Magical, Range"
                frequency="At-will"
                effect="Triggering attack roll against only the ally takes +1 misfortune"
              />
            </SubclassAccordion>
            <SubclassAccordion
              title="Mage Hunter"
              subtitle="Bane of Spellcasters"
            >
              <p>
                You specialize in using magical fighting skills to hunt down
                rogue spellcasters and other supernatural threats.
              </p>
              <AbilityCard
                featureHeading={5}
                name="Dimensional Interrupt"
                actType="Reaction"
                descriptor="As you spot an enemy spellcaster using magic, you teleport to interrupt them."
                trigger="You see a creature within 1 zone use or focus on a magical ability"
                keywords="Magical, Range"
                frequency="At-will"
                effect={
                  <span>
                    <Link
                      className="internal-link"
                      to="/combat-abilities#strike"
                    >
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
                Swordmage Talents
              </button>{" "}
              tab. You gain another class talent at 4th, 6th, and 9th levels.
            </p>
            <p>
              You also gain a theme talent from your theme. You gain another
              theme talent at 4th, 6th, and 9th level.
            </p>

            <h2>3rd Level Features</h2>
            <FeatureHeading as="h3" className="header">
              Dimensional Enspell
            </FeatureHeading>
            <p>
              You can siphon some of your spell energy to travel across the
              battlefield. When you enspell weapon with a tier 1+ battle spell,
              you can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              up to 1 zone.
            </p>
          </div>
        )}

        {section === "talents" && (
          <div>
            <h1>Swordmage Class Talents</h1>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a class talent from the
              below list. You can only pick a class talent of your tier or
              lower.
            </p>
            <h2>Tier 1 Class Talents</h2>

            <TalentAccordion title="Expanded Swordmage Magic">
              <p>
                Learn a battle spell or{" "}
                <Link className="internal-link" to="/battle-spells">
                  magic tradition
                </Link>{" "}
                from one listed in swordmage magic. You can take this class
                talent multiple times.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Expanded Training">
              <p>
                You learn a technique or{" "}
                <Link className="internal-link" to="/fighting-styles">
                  fighting style
                </Link>
                . You can take this class talent multiple times.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Focused Enspell"
              actType="Maneuver"
              descriptor="You maintain concentration on your spell as you channel new magic into your weapon."
              frequency="At-will"
              effect="Focus on a magical ability, then enspell weapon"
            />

            <AbilityTalent
              name="Safe Enspell"
              actType="Reaction"
              descriptor="You safeguard your allies while channeling destructive magic into your weapon."
              frequency="At-will"
              keywords="Spellshape"
              trigger="You enspell weapon with a spell that targets an entire zone or zone border"
              effect="Choose a number of creatures equal to your proficiency bonus to be unaffected by the triggering spell"
            />

            <AbilityTalent
              name="Studious Enspell"
              actType="Maneuver"
              descriptor="As you channel your weapon with magic, you survey the battlefield."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#study">
                    Study
                  </Link>{" "}
                  then enspell weapon
                </span>
              }
            />

            <h2>Tier 2 Class Talents</h2>

            <TalentAccordion
              title="Arcane Interrupt"
              prerequisite="Requirement: mage hunter subclass"
            >
              <p>
                When you get a critical success on dimensional interrupt, you
                negate the triggering ability.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Dimensional Lunge"
              actType="Action"
              descriptor="You slash your weapon through a dimensional portal to reach a far enemy."
              frequency="At-will"
              keywords="Magical, Range"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , but your weapon's range extends by +1 zone
                </span>
              }
            />

            <TalentAccordion
              title="Dimensional Switch"
              prerequisite="Requirement: aegis subclass"
            >
              <p>
                When you use aegis shield, you can magically swap places with
                your ally if they are willing. You become the target of the
                triggering{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                with aegis shield's misfortune penalty applying to the attack
                roll only against you.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Greater Destructive Enspell"
              prerequisite="Requirement: chaos knight subclass"
            >
              <p>
                When you get a critical success on a{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                empowered by enspell weapon, the target takes{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                damage equal to your tier of the same damage type your strike
                deals.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Spell Parry"
              actType="Reaction"
              descriptor="You slash through incoming magic, weakening it but also siphoning the magic into your own weapon."
              frequency="At-will"
              trigger={
                <span>
                  You see a creature within 1 zone make an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against you with a magical ability
                </span>
              }
              keywords="Magical, Range"
              effect={
                <span>
                  Triggering ability's attack roll takes{" "}
                  <Modifier type="mf" count="1" />, and your next{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  deals additional damage equal to your tier (next turn ends)
                </span>
              }
            />

            <h2>Tier 3 Class Talents</h2>

            <AbilityTalent
              name="Dimensional Assault"
              actType="Action"
              descriptor="You flourish your weapon then teleport around the battlefield, striking each foe within sight."
              frequency="Encounter"
              keywords="Escalation, Magical, Range"
              requirement="Your weapon isn't empowered by enspell weapon"
              target="All enemies within 1 zone"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  each target, and you can{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#special-movement"
                  >
                    teleport
                  </Link>{" "}
                  to each target before you strike. Make a single attack roll
                  for all strikes.
                </span>
              }
            />

            <TalentAccordion
              title="Frequent Interrupt"
              prerequisite="Requirement: mage hunter subclass"
            >
              <p>
                You gain a second reaction you can use only for dimensional
                interrupt.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Rapid Aegis"
              prerequisite="Requirement: aegis subclass"
            >
              <p>
                You gain a second reaction you can use only for aegis shield.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Supreme Swordmage">
              <p>
                On your turn, you can enspell weapon as a free action, but only
                once per turn.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Unleash Chaos"
              prerequisite="Requirement: chaos knight subclass"
            >
              <p>
                When you use destructive enspell, you can instead target a
                number of creatures up to your proficiency bonus within 1 zone.
              </p>
            </TalentAccordion>
          </div>
        )}
      </div>
    </ClassContent>
  );
}

export default Swordmage;
