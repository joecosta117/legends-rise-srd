import "./index.scss";
import { useState } from "react";
import SpellAccordion from "../../components/Accordion/SpellAccordion";
import CollectionSearch from "../../components/CollectionSearch";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import { useNavigate, useLocation } from "react-router-dom";

import { entries } from "./traditions";
export default function BattleSpells() {
  const { key, hash } = useLocation();
  return <Collection key={key + hash} />;
}
function Collection() {
  const target = useCollectionTarget();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const navigate = useNavigate();
  function handleRules() {
    navigate("/rules/magic");
  }

  const [manual, setManual] = useState(() => new Set([target.split("-")[0]]));
  const results = entries.flatMap((entry) => {
    const all = entry.title.toLowerCase().includes(query);
    const tiers = entry.tiers.map((tier) =>
      all
        ? tier
        : tier.filter(({ name }) => name.toLowerCase().includes(query)),
    );
    return tiers.some((tier) => tier.length) ? [{ ...entry, tiers }] : [];
  });

  return (
    <div className="spells">
      <div className="spells-content">
        <h1 id="rules">Battle Spells</h1>
        <p>
          Exploding fireballs to decimate foes or healing a fallen foe after
          they take a mortal blow are all examples of battle spells. Battle
          spells tend to be powerful effects used primarily in combat to cause
          harm to enemies or protect allies. Battle spells are tiered by spell
          tier and categorized by magic traditions.
        </p>
        <button
          style={{ marginBottom: "25px" }}
          className="button button--secondary"
          onClick={handleRules}
        >
          Magic Rules
        </button>
        <CollectionSearch
          label="Search spells or traditions"
          value={search}
          onChange={setSearch}
          empty={!results.length}
        />
        <h2>Magic Traditions</h2>
        {results.map(({ id, title, description, tiers }) => (
          <PowerAccordion
            key={id + ":" + query}
            id={id}
            title={title}
            variant="style"
            stacked
            lazy
            open={!!query || manual.has(id)}
            onToggle={(expanded) => {
              if (query) return;
              setManual((previous) => {
                const next = new Set(previous);
                if (expanded) next.add(id);
                else next.delete(id);
                return next;
              });
            }}
            content={
              <div className="choice-body tradition">
                {description}
                {tiers.map(
                  (tier, index) =>
                    tier.length > 0 && (
                      <div key={index}>
                        <h3>Tier {index} Battle Spells</h3>
                        {tier.map(({ name, anchor, spell, actType }) => (
                          <SpellAccordion
                            key={anchor}
                            id={anchor}
                            open={!query && target === anchor}
                            stacked
                            title={name + " (" + actType + ")"}
                            content={spell}
                            actType={actType}
                          />
                        ))}
                      </div>
                    ),
                )}
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}
