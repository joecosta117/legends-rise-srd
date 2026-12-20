import { heroicArchetypes as entries } from "../../content/archetypes/heroic";
import { ArchetypeBody } from "../../components/ArchetypeBody";
import SegmentedTabs from "../../components/Navigation/SegmentedTabs";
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
import { Link, useLocation } from "react-router-dom";

export default function HeroicArchetypes() {
  const { key, hash } = useLocation();
  return <Collection key={key + hash} />;
}
const categories = ["All", "Combat Style", "Mystical", "Multiclass"];

function Collection() {
  const target = useCollectionTarget();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const [category, setCategory] = useState(
    categories.find((item) => target === "rules/" + collectionId(item)) ??
      entries.find(
        (entry) => collectionId(entry.title) === target.split("/")[0],
      )?.category ??
      "All",
  );
  const results = entries.filter(
    (entry) =>
      (category === "All" || category === entry.category) &&
      (entry.category.toLowerCase().includes(query) ||
        entry.title.toLowerCase().includes(query)),
  );
  return (
    <div className="archetypes">
      <div className="archetypes-content">
        <h1 id="rules">Heroic Archetypes</h1>
        <p>
          At 5th level your hero picks a heroic archetype that represent
          specialized training your character acquires as they gain more heroic
          experience. A warrior might archetype into archer, pyromancer,
          wrecker, or more!
        </p>

        <InfoAccordion
          id="rules/heroic-archetype-rules"
          title="Heroic Archetype Rules"
          content={
            <div>
              <h3>No Restrictions</h3>
              <p>
                Regardless of your class, you can choose any heroic archetype. A
                rogue might choose a magical archetype to gain spellcasting or a
                more martial oriented archetype to become better at fighting.
              </p>

              <h3>Features</h3>
              <p>
                Each heroic archetype gives you features at both 5th and 7th
                level. Archetypes also increase your hit points.
              </p>

              <h3 id="rules/heroic-archetype-rules/multiclassing">
                Multiclassing
              </h3>
              <p>
                Instead of choosing one of the previous heroic archetypes, you
                can instead choose a second class as an archetype. Your theme
                doesn’t change, and you only gain the features listed under each
                class archetype. You can’t choose class talents from your second
                class.
              </p>
            </div>
          }
        />

        <SegmentedTabs
          label="Archetype category"
          options={categories.map((item) => ({
            label: item,
            selected: category === item,
            onSelect: () => setCategory(item),
          }))}
        />
        {category === "Combat Style" && (
          <div>
            <h2 id="rules/combat-style">Combat Style Archetypes</h2>
            <p>
              These heroic archetypes focus on mastering a specific{" "}
              <Link className="internal-link" to="/fighting-styles">
                fighting style
              </Link>{" "}
              .
            </p>
          </div>
        )}
        {category === "Mystical" && (
          <div>
            <h2 id="rules/mystical">Mystical Archetypes</h2>
            <p>These heroic archetypes focus on embracing magical power.</p>
          </div>
        )}
        {category === "Multiclass" && (
          <div>
            <h2 id="rules/multiclass">Multiclass Archetypes</h2>
            <p>
              These heroic archetypes let you gain features from another class.
            </p>
          </div>
        )}

        {category === "All" && (
          <div>
            <h2>List of Heroic Archetypes</h2>
            <p>
              You can choose from a large list of heroic archetypes, including
              multiclassing.
            </p>
          </div>
        )}

        <CollectionSearch
          label="Search heroic archetypes or categories"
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
              subtitle={entry.category}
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
