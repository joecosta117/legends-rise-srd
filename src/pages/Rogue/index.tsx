import { AbilityTalent } from "../../components/Accordion/AbilityTalent";
import { TalentAccordion } from "../../components/Accordion/TalentAccordion";
import "./index.scss";
import AbilityCard from "../../components/AbilityCard";
import { useState } from "react";
import ClassHeader from "../../components/ClassHeader";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";

function Rogue() {
  const [isDetails, setDetails] = useState(true);
  const [isSubclasses, setSubclasses] = useState(false);
  const [isTalents, setTalents] = useState(false);

  const toggleDetails = () => {
    if (!isDetails) {
      setDetails(true);
      setSubclasses(false);
      setTalents(false);
    }
  };

  const toggleSubclasses = () => {
    if (!isSubclasses) {
      setSubclasses(true);
      setDetails(false);
      setTalents(false);
    }
  };

  const toggleTalents = () => {
    if (!isTalents) {
      setTalents(true);
      setSubclasses(false);
      setDetails(false);
    }
  };

  return (
    <div className="rogue">
      <div className="rogue-content">
        <ClassHeader />
        <div className="tab-items">
          <div
            onClick={toggleDetails}
            className="tab-items__tab"
            data-selected={isDetails}
          >
            Rogue Details
          </div>
          <div className="tab-items__divider">|</div>
          <div
            onClick={toggleSubclasses}
            className="tab-items__tab"
            data-selected={isSubclasses}
          >
            Rogue Subclasses
          </div>
          <div className="tab-items__divider">|</div>
          <div
            onClick={toggleTalents}
            className="tab-items__tab"
            data-selected={isTalents}
          >
            Rogue Talents
          </div>
        </div>
        {isDetails && (
          <div>
            <h1>Rogue</h1>
            <p>
              Assassins, thieves, diplomats, scouts, explorers, and other
              talented and cunning heroes can all be Rogues. You rely on your
              wits, skills, and guile to help your allies. Play a rogue if you
              want to play a nimble combatant with plenty of talents outside of
              combat.
            </p>
            <h2>Core Features</h2>
            <ul style={{ marginTop: "10px" }}>
              <li>
                <span>
                  <b>Theme:</b> Martial
                </span>
              </li>
              <li>
                <span>
                  <b>Defense Bonus:</b> +1 to Guard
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
                  <b>Training:</b> Light armor, standard melee weapons, and all
                  ranged weapons
                </span>
              </li>
              <li>
                <span>
                  <b>Starting Equipment:</b> You gain light armor and two
                  weapons.
                </span>
                <ul className="secondary-list">
                  <li>
                    <span>
                      <i>Suggestion:</i> You gain light armor, a long ranged
                      bow, and a standard melee blade.
                    </span>
                  </li>
                </ul>
              </li>
            </ul>

            <h2>1st Level Features</h2>
            <h3 className="header">Fighting Style</h3>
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
                  <Link className="internal-link" to="/fighting-styles#lurking">
                    lurking
                  </Link>{" "}
                  fighting style and unseen attack technique.
                </span>
              </li>
            </ul>

            <AbilityCard
              featureHeading
              name="Cloak and Dagger"
              actType="Action"
              descriptor="After you attack, you safely dart to a better position."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                  , and your move doesn't trigger reactions.
                </span>
              }
            />

            <h3 className="header">Cunning Strike</h3>
            <p>
              You know how to best hurt an off-guard foe. When you{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with at least one <Modifier type="f" />, you deal additional
              damage equal to your tier. You don’t gain this additional damage
              when using a heavy melee weapon or wearing heavy armor.
            </p>

            <AbilityCard
              featureHeading
              name="Cheap Shot"
              actType="Reaction"
              descriptor="You seize the opening your ally creates, striking from the flank before your foe can recover."
              frequency="At-will"
              trigger={
                <span>
                  You see an ally make an attack roll against a{" "}
                  <Link className="internal-link" to="/conditions#vulnerable">
                    vulnerable
                  </Link>{" "}
                  creature
                </span>
              }
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  the same target if they are within your weapon's range
                </span>
              }
            />

            <h3 className="header">Expertise</h3>
            <p>You gain a theme talent from the cunning theme.</p>

            <h3 className="header">Subclass</h3>
            <p>
              Choose the shadow subclass, or another subclass of your choice. At
              1st level, you gain features from your chosen subclass.
            </p>

            <h2>2nd Level Features</h2>
            <p>
              Starting at 2nd level, you gain one class talent from the list at
              the end of this class description. You gain another class talent
              at 4th, 6th, and 9th levels.
            </p>
            <p>
              You also gain a theme talent from your theme. You gain another
              theme talent at 4th, 6th, and 9th level.
            </p>

            <h2>3rd Level Features</h2>
            <h3 className="header">Slippery</h3>
            <p>
              When a creature gets a failure on an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against you, you can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              as a free action.
            </p>
          </div>
        )}

        {isSubclasses && (
          <div>
            <h1>Rogue Subclasses</h1>
            <p>These are the subclass choices for the rogue.</p>
            <h2>Shadow</h2>
            <p>You have a magical affinity with darkness.</p>
            <h3 className="header">Umbral Techniques (1st-Level Feature)</h3>
            <p>
              You gain <ToolTip preset="night" />, and you gain the following
              ability:
            </p>
            <AbilityCard
              name="Shadow Leap"
              actType="Maneuver"
              descriptor="You teleport through the darkness."
              target="area in darkness within 1 zone, including another creature’s shadow"
              frequency="At-will"
              effect={
                <span>
                  You{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#special-movement"
                  >
                    teleport
                  </Link>{" "}
                  to the targeted area, and you gain{" "}
                  <Modifier type="f" count="1" /> to your next{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  (next turn ends)
                </span>
              }
            />

            <h2>Investigator</h2>
            <p>
              You intently study your environment and foes, and can use any
              minor detail to your advantage.
            </p>
            <h3 className="header">Eye for Detail (1st-Level Feature)</h3>
            <p>
              When you{" "}
              <Link className="internal-link" to="/combat-abilities#study">
                study
              </Link>{" "}
              a creature, you gain <Modifier type="f" count="1" /> on your next{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              against them (next turn ends). At the start of combat, you can
              study as a free action.
            </p>

            <h2>Swashbuckler</h2>
            <p>You fight with bravado and panache.</p>
            <h3 className="header">Panache (1st-Level Feature)</h3>
            <p>
              Your stylish moves build your confidence. When you{" "}
              <Link className="internal-link" to="/combat-abilities#overpower">
                overpower
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#help">
                help
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#hinder">
                hinder
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#taunt">
                taunt
              </Link>
              , or use another ability of significant style (GM’s discretion),
              you gain panache (next turn ends). When you have panache, you can
              benefit from cunning strike even without <Modifier type="f" /> on
              your{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>
              .
            </p>
          </div>
        )}

        {isTalents && (
          <div>
            <h1>Rogue Class Talents</h1>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a class talent from the
              below list. You can only pick a class talent of your tier or
              lower.
            </p>
            <h2>Tier 1 Class Talents</h2>
            <TalentAccordion title="Cull the Weak">
              <p>
                A{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                creature is also{" "}
                <Link className="internal-link" to="/conditions#vulnerable">
                  vulnerable
                </Link>{" "}
                to you.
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
              name="Feint Attack"
              actType="Action"
              descriptor="With a clever trick, you open your foe up for a deadly attack."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , but make your{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against the target's Spirit
                </span>
              }
            />

            <TalentAccordion title="Finish the Wounded">
              <p>
                You gain <Modifier type="f" count="1" /> to strike{" "}
                <ToolTip preset="shaken" /> targets.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Poisonous Attack"
              actType="Action"
              descriptor="You quickly coat your weapon in debilitating poison as you strike."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , but you deal toxic damage instead of your weapon's normal
                  damage type. On a success, the target is{" "}
                  <Link className="internal-link" to="/conditions#hindered">
                    hindered
                  </Link>{" "}
                  (next turn ends).
                </span>
              }
            />

            <h2>Tier 2 Class Talents</h2>
            <AbilityTalent
              prerequisite="Requirement: investigator subclass"
              name="Insightful Movement"
              actType="Maneuver"
              descriptor="As you dart around the battlefield, you carefully examine your surroundings."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>
                  , then{" "}
                  <Link className="internal-link" to="/combat-abilities#study">
                    study
                  </Link>
                </span>
              }
            />

            <TalentAccordion title="Low Blow">
              <p>
                When you get a success or higher on your strike from cheap shot,
                the target is{" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends).
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Meld the Shadows"
              prerequisite="Requirement: shadow subclass"
            >
              <p>
                When you use shadow leap, you become{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  invisible
                </Link>{" "}
                (next turn ends) or until you use a hostile ability.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Start with Style"
              prerequisite="Requirement: swashbuckler subclass"
            >
              <p>
                You gain panache at the start of each combat encounter (next turn
                ends).
              </p>
            </TalentAccordion>

            <TalentAccordion title="Vanish">
              <p>
                For your slippery feature, you can{" "}
                <Link className="internal-link" to="/combat-abilities#hide">
                  hide
                </Link>{" "}
                after you move as part of the same free action.
              </p>
            </TalentAccordion>

            <h2>Tier 3 Class Talents</h2>
            <AbilityTalent
              name="Cunning Precision"
              actType="Reaction"
              descriptor="With near supernatural skill, you turn a fumble into a deadly strike."
              frequency="At-will"
              trigger="You get a failure on a strike with cunning strike"
              effect={
                <span>
                  Reroll your{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  's{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>
                  , and take your highest result
                </span>
              }
            />

            <TalentAccordion
              title="Investigator's Sight"
              prerequisite="Requirement: investigator subclass"
            >
              <p>
                You are always aware of your surroundings. You gain{" "}
                <ToolTip preset="blind" /> within 1 zone.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Mobile Panache"
              prerequisite="Requirement: swashbuckler subclass"
            >
              <p>
                While you have panache, you gain an extra maneuver on your turn.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Shadow Afterimage"
              prerequisite="Requirement: shadow subclass"
            >
              <p>
                When you shadow leap, you leave behind a shadowy duplicate of
                yourself (next turn ends). The duplicate has the same defenses as
                you, but disappears if it takes any damage. While the duplicate
                exists, creatures take <Modifier type="mf" count="1" /> to{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack rolls
                </Link>{" "}
                against you.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Vicious Rhythm">
              <p>
                You gain a second reaction that you can only use for cheap shot.
              </p>
            </TalentAccordion>
          </div>
        )}
      </div>
    </div>
  );
}

export default Rogue;
