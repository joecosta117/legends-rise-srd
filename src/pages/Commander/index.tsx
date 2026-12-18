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
import ToolTip from "../../components/ToolTip";
import ClassHeader from "../../components/ClassHeader";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";

function Commander() {
  const [section, setSection] = useClassSection();

  return (
    <ClassContent section={section} className="commander">
      <div className="commander-content">
        <ClassHeader />
        <ClassTabs name="Commander" section={section} onChange={setSection} />
        {section === "details" && (
          <div>
            <ClassHeading name="Commander" />
            <p>
              At home on the battlefield, Commanders use cunning strategy and
              encouraging words to best support their allies. Play a Commander
              if you want to fight with a weapon while helping your allies do
              the best they can in battle.
            </p>
            <h2>Core Features</h2>
            <ul style={{ marginTop: "10px" }}>
              <li>
                <span>
                  <b>Theme:</b>{" "}
                  <Link className="internal-link" to="/theme-talents">
                    Martial
                  </Link>{" "}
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
                  <b>Training:</b> All armor and weapons
                </span>
              </li>
              <li>
                <span>
                  <b>Starting Equipment:</b> You gain one armor, one weapon, and
                  either a shield or weapon.
                </span>
                <ul className="secondary-list">
                  <li>
                    <span>
                      <i>Suggestion:</i> You gain heavy armor, a standard melee
                      blade, and a long ranged bow.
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
                  <Link className="internal-link" to="/fighting-styles#medic">
                    medic
                  </Link>{" "}
                  fighting style and doctor's visit technique.
                </span>
              </li>
            </ul>

            <AbilityCard
              featureHeading
              name="Commanding Attack"
              actType="Action"
              descriptor="As you attack, you urge your ally to seize the moment."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , and choose an ally within 1 zone. The chosen ally can{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                  ,{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  , or cast a tier 0 Battle spell as a reaction.
                </span>
              }
            />

            <AbilityCard
              featureHeading
              name="Inspiring Attack"
              actType="Action"
              descriptor="With a rallying strike, you inspire your comrade’s resolve and encourage them to regain their stamina."
              frequency="Encounter"
              keywords="Escalation"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , and choose an ally within 1 zone. The chosen ally can spend
                  a recovery, and they <ToolTip preset="heal" /> additional hit
                  points equal to your proficiency bonus.
                </span>
              }
            />

            <FeatureHeading as="h3" className="header">
              Tactical Assistance
            </FeatureHeading>
            <p>
              When you use{" "}
              <Link className="internal-link" to="/combat-abilities#help">
                help
              </Link>
              , you can target an ally within 1 zone. You also gain the
              following ability.
            </p>
            <AbilityCard
              // featureHeading
              name="Quick Aid"
              actType="Reaction"
              descriptor="Your encouraging words inspire an ally in their moment of need."
              frequency="At-will"
              keywords="Range"
              trigger={
                <span>
                  You see an ally within 1 zone make an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  or{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>
                  .
                </span>
              }
              effect={
                <span>
                  You{" "}
                  <Link className="internal-link" to="/combat-abilities#help">
                    help
                  </Link>{" "}
                  the ally, applying the bonus to the triggering roll instead.
                </span>
              }
            />

            <FeatureHeading as="h3" className="header">
              Commanding Presence
            </FeatureHeading>
            <p>
              You gain the natural leader martial theme talent, but your bonus
              from the talent increases to <Modifier type="f" count="3" />.
            </p>

            <h3 className="header">Subclass</h3>
            <p>
              Choose the inspirer subclass, or another subclass of your choice.
              At 1st level, you gain features from your chosen subclass.
            </p>

            <SubclassAccordion title="Inspirer" subtitle="Beacon of Courage">
              <p>You motivate your allies to victory.</p>
              <FeatureHeading as="h5">Uplifting Presence</FeatureHeading>
              <p>
                You and allies within your zone that make a roll with{" "}
                <Modifier type="f" />
                increase the number of <Modifier type="f" /> by 1.{" "}
              </p>
            </SubclassAccordion>
            <SubclassAccordion
              title="Tactician"
              subtitle="Battlefield Mastermind"
            >
              <p>
                You focus on clever tactics and battle stratagems to befuddle
                your foes.
              </p>
              <FeatureHeading as="h5">Tactical Attack</FeatureHeading>
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                or use an ability that requires you to strike, you can choose an
                ally within 1 zone to strike instead.
              </p>
            </SubclassAccordion>
            <SubclassAccordion title="Warlord" subtitle="Harbinger of Dread">
              <p>Your presence causes dread among your foes.</p>
              <FeatureHeading as="h5">Fearful Presence</FeatureHeading>
              <p>
                Enemies that make a roll with <Modifier type="mf" /> in your
                zone increase the number of <Modifier type="mf" /> by 1.{" "}
              </p>
            </SubclassAccordion>

            <h2>2nd Level Features</h2>
            <p>
              Starting at 2nd level, you gain one class talent from the{" "}
              <button
                type="button"
                className="class-section-link"
                onClick={() => setSection("talents")}
              >
                Commander Talents
              </button>{" "}
              tab. You gain another class talent at 4th, 6th, and 9th levels.
            </p>
            <p>
              You also gain a theme talent from your theme. You gain another
              theme talent at 4th, 6th, and 9th level.
            </p>

            <h2>3rd Level Features</h2>
            <FeatureHeading as="h3" className="header">
              Strategic Start
            </FeatureHeading>
            <p>
              At the start of a combat encounter, you and all allies can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              as a free action.
            </p>
          </div>
        )}

        {section === "talents" && (
          <div>
            <h1>Commander Class Talents</h1>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a class talent from the
              below list. You can only pick a class talent of your tier or
              lower.
            </p>
            <h2>Tier 1 Class Talents</h2>

            <AbilityTalent
              name="Debilitate Command"
              actType="Action"
              descriptor="As you attack, you urge your ally to debilitate a foe."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , and choose an ally within 1 zone. The chosen ally can{" "}
                  <Link
                    className="internal-link"
                    to="/combat-abilities#disrupt"
                  >
                    disrupt
                  </Link>{" "}
                  or{" "}
                  <Link
                    className="internal-link"
                    to="/combat-abilities#overpower"
                  >
                    overpower
                  </Link>{" "}
                  as a reaction.
                </span>
              }
            />

            <TalentAccordion title="Inspiring Command">
              <p>
                When you target an ally with an ability, they gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your tier (scene ends).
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

            <TalentAccordion title="Expert Helper">
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#help">
                  help
                </Link>{" "}
                an ally, the bonus increases to{" "}
                <b>
                  +2 <img className="icon" src={fortune} alt="fortune icon" />
                </b>
                .
              </p>
            </TalentAccordion>

            <TalentAccordion title="Greater Inspiration">
              <p>
                When you use inspiring attack, the chosen ally can{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>
                ,{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                , or cast a tier 0 Battle spell as a free action.
              </p>
            </TalentAccordion>

            <h2>Tier 2 Class Talents</h2>
            <TalentAccordion
              title="Dread Presence"
              prerequisite="Requirement: warlord subclass"
            >
              <p>
                At the start of a combat encounter, choose a number of enemies
                that you can see up to your proficiency bonus. Targeted enemies
                become{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                until the end of their first turn.
              </p>
            </TalentAccordion>

            <AbilityTalent
              name="Final Gambit"
              actType="Action"
              descriptor="With a rallying cry, you urge your allies to take a heroic stand."
              frequency="Encounter"
              target="You and allies within 1 zone"
              effect={
                <span>
                  Targets can spend a recovery and use their reaction to{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                  ,{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  , or cast a tier 0 Battle spell.
                </span>
              }
            />

            <TalentAccordion
              title="Inspiring Presence"
              prerequisite="Requirement: inspirer subclass"
            >
              <p>
                At the start of a combat encounter, you and all allies gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your proficiency bonus (scene ends).
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Tactical Presence"
              prerequisite="Requirement: tactician subclass"
            >
              <p>
                At the start of a combat encounter, choose an ally to{" "}
                <Link className="internal-link" to="/combat-abilities#charge">
                  charge
                </Link>
                ,{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                , or cast a tier 0 Battle spell as a free action.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Uplifting Aid">
              <p>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#help">
                  help
                </Link>{" "}
                an ally, they can make an{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome roll
                </Link>{" "}
                against an effect or end an effect with a duration of (next turn
                ends).
              </p>
            </TalentAccordion>

            <h2>Tier 3 Class Talents</h2>
            <TalentAccordion title="Constant Helper">
              <p>
                You get a second reaction that you can only use for quick aid.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Tactical Stratagem"
              prerequisite="Requirement: tactician subclass"
            >
              <p>
                When you use inspiring attack, you and all allies within 1 zone
                can{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>{" "}
                as a free action.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Terrifying Attack"
              prerequisite="Requirement: warlord subclass"
            >
              <p>
                When you use inspiring attack, make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against the Spirit of each enemy within 1 zone. On a success, a
                target is{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends), or for the scene (scene ends) on a critical
                success.
              </p>
            </TalentAccordion>

            <TalentAccordion title="Twin Command">
              <p>
                When you use an action ability from this class that lets you
                target a single ally, such as commanding attack, you can choose
                a second ally to gain the same benefits.
              </p>
            </TalentAccordion>

            <TalentAccordion
              title="Uplifting Attack"
              prerequisite="Requirement: inspirer subclass"
            >
              <p>
                When you use inspiring attack, you and all allies within 1 zone
                gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your proficiency bonus (scene ends).
              </p>
            </TalentAccordion>
          </div>
        )}
      </div>
    </ClassContent>
  );
}

export default Commander;
