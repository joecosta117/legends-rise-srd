import "./index.scss";
import AbilityCard from "../../components/AbilityCard";
import { useState } from "react";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import useAccordionTarget from "../../utils/useAccordionTarget";

function CombatActs() {
  const { target, key } = useAccordionTarget();
  // A new navigation starts in All so a previous filter cannot hide the target.
  return <BasicAbilities key={key} target={target} />;
}

function BasicAbilities({ target }: { target: string }) {
  const [filter, setFilter] = useState("all");

  const actionsContent = [
    {
      title: "Charge",
      id: "charge",
      actType: "Action",
      content: (
        <AbilityCard
          accordion
          descriptor="You rush forward before attacking."
          frequency="At-will"
          effect="Move and end your movement to strike with a melee weapon."
        />
      ),
    },
    // {
    //   title: "Prepare (Action)",
    //   id: "prepare",
    //   actType: "Action",
    //   content: (
    //     <div>
    //       <AbilityCard
    //         accordion
    //         descriptor="You prepare to react to an incoming danger."
    //         frequency="At-will"
    //         duration="Start of your next turn"
    //         effect="Choose an ability that takes a maneuver or action. Assign a trigger. When the trigger occurs, you can use a reaction to do your prepared ability."
    //       />
    //     </div>
    //   ),
    // },
    {
      title: "Rally",
      id: "rally",
      actType: "Action",
      content: (
        <AbilityCard
          accordion
          descriptor="You push yourself to stay in the fight longer."
          frequency="At-will"
          effect={
            <span>
              Spend a recovery and{" "}
              <Link className="internal-link" to="/combat-abilities#defend">
                defend
              </Link>
              . Only heroes can use this ability.
            </span>
          }
        />
      ),
    },
    {
      title: "Strike",
      id: "strike",
      actType: "Action",
      content: (
        <AbilityCard
          accordion
          descriptor="You attack with a weapon."
          frequency="At-will"
          keywords="Weapon, Melee or Range"
          target={<span>1 creature within your weapon's range</span>}
          defense="Guard"
          damage="weapon damage per your tier"
        />
      ),
    },
  ];
  const maneuversContent = [
    {
      title: "Aim",
      id: "aim",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You steady yourself to better land an attack."
          frequency="At-will"
          duration="End of your current turn"
          effect={
            <span>
              You gain <Modifier type="f" count="1" /> on your next{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>
            </span>
          }
        />
      ),
    },
    {
      title: "Defend",
      id: "defend",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You take a guarded stance."
          frequency="At-will"
          duration="Start of your next turn"
          effect={
            <span>
              Creatures take <Modifier type="mf" count="1" /> on{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack rolls
              </Link>{" "}
              against you
            </span>
          }
        />
      ),
    },
    {
      title: "Help",
      id: "help",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You aid an ally through encouraging words, a clever insight, magic, or a well timed distraction."
          frequency="At-will"
          keywords="Range"
          target="1 ally within 1 zone"
          effect={
            <span>
              Target gains <Modifier type="f" count="1" /> to{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack rolls
              </Link>{" "}
              and{" "}
              <Link className="internal-link" to="/rules/combat#overcome">
                overcome roll
              </Link>{" "}
              (next turn ends)
            </span>
          }
        />
      ),
    },
    {
      title: "Hide",
      id: "hide",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You stealthily fade away from sight."
          frequency="At-will"
          requirement={
            <span>
              You have{" "}
              <Link className="internal-link" to="/rules/combat#cover">
                cover
              </Link>
            </span>
          }
          effect={
            <span>
              You become{" "}
              <Link className="internal-link" to="/rules/combat#hidden">
                hidden
              </Link>
            </span>
          }
        />
      ),
    },
    {
      title: "Hinder",
      id: "hinder",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="With a skillful move you debilitate a foe."
          frequency="At-will"
          keywords="Range"
          target="1 creature within 1 zone"
          effect={
            <span>
              Target becomes{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          }
        />
      ),
    },
    {
      title: "Interact",
      id: "interact",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You manipulate nearby scenery or an object."
          frequency="At-will"
          effect="You manipulate a part of the terrain or objects, such as pulling out a potion and drinking it, feeding someone a potion, picking up a dropped weapon, switching what weapons you’re wielding, or trying to pick a lock. Quick manipulations only require a free action, such as opening an unlocked door or drawing a weapon already on you."
        />
      ),
    },
    {
      title: "Move",
      id: "move",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You stride forward."
          frequency="At-will"
          effect="You stride up a number of zones equal to your speed."
        />
      ),
    },
    {
      title: "Overpower",
      id: "overpower",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="With a physical exploit, you throw your foe off balance."
          frequency="At-will"
          target={
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          }
          keywords="Melee"
          defense="Guard"
          damage="(+1 fortune for each size larger you are than the target, or +1 misfortune for each size smaller you are than the target)"
          success={
            <span>
              Choose one of the following effects: choose an item for the target
              to drop, target falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              , target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              until you let go, or target is pushed within their zone
            </span>
          }
          critical="Choose two effects from the success list"
        />
      ),
    },
    {
      title: "Stand",
      id: "stand",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You pull yourself up from the ground."
          requirement={
            <span>
              You are{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          }
          frequency="At-will"
          effect={<span>You are no longer prone</span>}
        />
      ),
    },
    {
      title: "Study",
      id: "study",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You focus your attention on the battlefield to notice anything of interest."
          frequency="At-will"
          keywords="Range"
          target="1 creature, terrain, or object that you can see"
          effect={
            <span>
              <span>
                You learn general information about the target as well as one
                significant fact of your choice about the target such as current
                hit points, defenses, resistances or weaknesses, traits, or
                abilities.
              </span>
            </span>
          }
        />
      ),
    },
    {
      title: "Taunt",
      id: "taunt",
      actType: "Maneuver",
      content: (
        <AbilityCard
          accordion
          descriptor="You goad a foe to attack only you."
          frequency="At-will"
          keywords="Range"
          target="1 creature within 1 zone"
          effect={
            <span>
              Target becomes{" "}
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by you (next turn ends)
            </span>
          }
        />
      ),
    },
  ];
  const allContent = [...actionsContent, ...maneuversContent].sort((a, b) =>
    a.title.localeCompare(b.title),
  );

  const entries =
    filter === "actions"
      ? actionsContent
      : filter === "maneuvers"
        ? maneuversContent
        : allContent;

  return (
    <div className="acts">
      <div className="acts-content">
        <h1>Basic Combat Abilities</h1>
        <p>
          All heroes and enemies have access to basic abilities. Each turn in
          combat, you can use <b>two maneuvers, or a maneuver and an action</b>.
          You also have <b>one reaction per round</b>.
        </p>

        <InfoAccordion
          title="Types of Basic Abilities"
          content={
            <div>
              <h3 className="header">Actions</h3>
              <p>
                Your action is the main act you do during a turn, usually some
                type of attack or other important ability. Actions often require
                you to make a roll.
              </p>
              <h3 className="header">Maneuvers</h3>
              <p>
                Maneuvers are minor acts that supplement your action. Most
                maneuvers don’t require any roll.
              </p>
              <h3 className="header">Reactions</h3>
              <p>
                A reaction is a special ability that is triggered by an event
                and can be used anytime, even on other’s turns.
              </p>
              <h3 className="header">Free Actions</h3>
              <p>
                Certain abilities are so minor or quick that they don’t take a
                maneuver or action to do, such as speaking. Typically you can
                take as many free actions as you want only on your turn, unless
                a feature indicates you can take the free action out of your
                turn.
              </p>
              <h3 className="header">Improvised Acts</h3>
              <p>
                If you want to try something not listed as an action or
                maneuver, work with your GM to determine the effect. If the idea
                requires an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                along with an impactful effect, such as dealing damage, then it
                should be an action. Otherwise, a maneuver works well.
              </p>
            </div>
          }
        />

        <div className="tab-items">
          <div
            className="tab-items__tab"
            onClick={() => setFilter("all")}
            data-selected={filter === "all"}
          >
            <p>All </p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={() => setFilter("actions")}
            data-selected={filter === "actions"}
          >
            <p>Actions</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={() => setFilter("maneuvers")}
            data-selected={filter === "maneuvers"}
          >
            <p>Maneuvers</p>
          </div>
        </div>

        <div key={filter}>
          {filter === "all" && (
            <>
              <h2>All Basic Abilities</h2>
              <p>Below are all basic abilities each hero can do.</p>
            </>
          )}
          {filter === "actions" && (
            <>
              <h2>Basic Actions</h2>
              <p>Below are all basic actions each hero can do.</p>
            </>
          )}
          {filter === "maneuvers" && (
            <>
              <h2>Basic Maneuvers</h2>
              <p>Below are all basic maneuvers each hero can do.</p>
            </>
          )}
          {entries.map(({ title, content, actType, id }) => (
            <PowerAccordion
              key={id}
              id={id}
              variant="talent"
              stacked
              open={target === id}
              title={title}
              content={content}
              actType={actType}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CombatActs;
