import { useColumns } from "./useColumns";
import { Masthead, PageFooter, PrintActions } from "./Paper";

import AbilityCard from "../../components/AbilityCard";
import { CombatIntroduction } from "../CombatActs/CombatIntroduction";
import * as basic from "../../content/combat/basic";
const entries = Object.values(basic).sort((a, b) =>
  a.card.name.localeCompare(b.card.name),
);
const actionsContent = entries.filter((e) => e.card.actType === "Action");
const maneuversContent = entries.filter((e) => e.card.actType === "Maneuver");
export default function BasicCombat() {
  const [columns, select] = useColumns();
  return (
    <>
      <PageFooter name="Basic Combat Reference" />
      <PrintActions columns={columns} select={select} />
      <section className="paper">
        <Masthead title="Basic Combat Reference" />
        <CombatIntroduction />
        <div className="reference" data-columns={columns}>
          {[actionsContent, maneuversContent].map((entries) => (
            <section key={entries[0].id}>
              <h2>{entries[0].card.actType}s</h2>
              {entries.map(({ id, card }) => (
                <article className="print-power" key={id}>
                  <h3>{card.name}</h3>
                  <AbilityCard accordion {...card} />
                </article>
              ))}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
