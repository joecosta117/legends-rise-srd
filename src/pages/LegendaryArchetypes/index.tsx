import { legendaryArchetypes as entries } from "../../content/archetypes/legendary";
import { ArchetypeBody } from "../../components/ArchetypeBody";
import "./index.scss";
import { useState } from "react";
import CollectionSearch from "../../components/CollectionSearch";
import {
  collectionId,
  useCollectionTarget,
} from "../../utils/useCollectionTarget";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { useLocation } from "react-router-dom";

export default function LegendaryArchetypes() {
  const { key, hash } = useLocation();
  return <Collection key={key + hash} />;
}
function Collection() {
  const target = useCollectionTarget();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const results = entries.filter((entry) =>
    entry.title.toLowerCase().includes(query),
  );
  return (
    <div className="archetypes">
      <div className="archetypes-content">
        <h1 id="rules">Legendary Archetypes</h1>
        <p>
          At 8th level your hero has grown into a legend, one that will be
          remembered for ages to come. You pick your legendary archetype that
          best captures your character’s growing myth starting at 8th level. An
          arcanist might become a demigod, lich, or warden of the veil!
        </p>

        <InfoAccordion
          id="rules/legendary-archetype-rules"
          title="Legendary Archetype Rules"
          content={
            <div>
              <h3>No Restrictions</h3>
              <p>
                Regardless of your class, you can choose any legendary
                archetype. A rogue can just as easily pick eternal trickster or
                saint if they become the chosen of a deity.
              </p>

              <h3>Features</h3>
              <p>
                Each legendary archetype gives you features at both 8th and 10th
                level. Archetypes also increase your hit points.
              </p>

              <h3 id="rules/legendary-archetype-rules/legendary-sacrifices">
                Legendary Sacrifices
              </h3>
              <p>
                Legendary heroes don't die easily. Each legendary archetype
                grants a feature at 10th level that enables the hero to return
                from the dead. When a 10th-level hero chooses the sacrifice
                death action, the player decides whether their hero returns
                through this feature or is truly gone.
              </p>
            </div>
          }
        />

        <h2>List of Legendary Archetypes</h2>
        <p>You can choose from the following legendary archetypes:</p>

        <CollectionSearch
          label="Search legendary archetypes"
          value={search}
          onChange={setSearch}
          empty={!results.length}
        />
        {results.map((entry) => {
          const id = collectionId(entry.title);
          return (
            <PowerAccordion
              key={id}
              id={id}
              title={entry.title}
              variant="style"
              stacked
              lazy
              target={target}
              content={<ArchetypeBody owner={entry} />}
            />
          );
        })}
      </div>
    </div>
  );
}
