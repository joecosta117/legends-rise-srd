import SegmentedTabs from "../../components/Navigation/SegmentedTabs";
import "./index.scss";
import AbilityCard from "../../components/AbilityCard";
import { useState } from "react";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { Link } from "react-router-dom";
import {
  charge,
  rally,
  disrupt,
  help,
  hide,
  interact,
  move,
  overpower,
  study,
} from "../../content/combat/basic";
import { strike } from "../../content/combat/strike";
import useAccordionTarget from "../../utils/useAccordionTarget";

function CombatActs() {
  const { target, key } = useAccordionTarget();
  // A new navigation starts in All so a previous filter cannot hide the target.
  return <BasicAbilities key={key + target} target={target} />;
}

function BasicAbilities({ target }: { target: string }) {
  const [filter, setFilter] = useState("all");

  const actionsContent = [charge, rally, strike];
  const maneuversContent = [
    disrupt,
    help,
    hide,
    interact,
    move,
    overpower,
    study,
  ];
  const allContent = [...actionsContent, ...maneuversContent].sort((a, b) =>
    a.card.name.localeCompare(b.card.name),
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
        <h1 id="rules">Basic Combat Abilities</h1>
        <p>
          All heroes and enemies have access to basic abilities. Each turn in
          combat, you can use <b>two maneuvers, or a maneuver and an action</b>.
          You also have <b>one reaction per round</b>.
        </p>

        <InfoAccordion
          id="rules/types-of-basic-abilities"
          title="Types of Basic Abilities"
          content={
            <div>
              <h3
                id="rules/types-of-basic-abilities/actions"
                className="header"
              >
                Actions
              </h3>
              <p>
                Your action is the main act you do during a turn, usually some
                type of attack or other important ability. Actions often require
                you to make a roll.
              </p>
              <h3
                id="rules/types-of-basic-abilities/maneuvers"
                className="header"
              >
                Maneuvers
              </h3>
              <p>
                Maneuvers are minor acts that supplement your action. Most
                maneuvers don’t require any roll.
              </p>
              <h3
                id="rules/types-of-basic-abilities/reactions"
                className="header"
              >
                Reactions
              </h3>
              <p>
                A reaction is a special ability that is triggered by an event
                and can be used anytime, even on other’s turns.
              </p>
              <h3
                id="rules/types-of-basic-abilities/free-actions"
                className="header"
              >
                Free Actions
              </h3>
              <p>
                Certain abilities are so minor or quick that they don’t take a
                maneuver or action to do, such as speaking. Typically you can
                take as many free actions as you want only on your turn, unless
                a feature indicates you can take the free action out of your
                turn.
              </p>
              <h3
                id="rules/types-of-basic-abilities/improvised-acts"
                className="header"
              >
                Improvised Acts
              </h3>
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

        <SegmentedTabs
          label="Ability type"
          options={[
            {
              label: "All",
              selected: filter === "all",
              onSelect: () => setFilter("all"),
            },
            {
              label: "Actions",
              selected: filter === "actions",
              onSelect: () => setFilter("actions"),
            },
            {
              label: "Maneuvers",
              selected: filter === "maneuvers",
              onSelect: () => setFilter("maneuvers"),
            },
          ]}
        />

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
          {entries.map(
            ({ anchor: id, card: { name: title, actType, ...body } }) => (
              <PowerAccordion
                key={id}
                id={id}
                variant="talent"
                stacked
                open={target === id}
                title={title}
                content={<AbilityCard accordion {...body} />}
                actType={actType}
              />
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export default CombatActs;
