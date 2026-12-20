import "./index.scss";
import { Fragment, useState } from "react";
import { useLocation } from "react-router-dom";
import CollectionSearch from "../../components/CollectionSearch";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import { ancestries } from "../../content/ancestries";
import type { AncestryTrait } from "../../content/ancestries/types";
import AbilityCard from "../../components/AbilityCard";
import { FeatureHeading } from "../../components/FeatureHeading";
import { AncestryTraitBody } from "../../components/AncestryTraitBody";

function Traits({
  traits,
  slot,
}: {
  traits: readonly AncestryTrait[];
  slot: AncestryTrait["slot"];
}) {
  const group = traits.filter((trait) => trait.slot === slot);
  if (!group.length) return null;
  return (
    <div>
      {slot !== "features" && (
        <h5 className="trait-label">
          {slot === "primary" ? "Primary Trait" : "Secondary Trait"}
        </h5>
      )}
      {group.map((trait) =>
        "card" in trait ? (
          <AbilityCard key={trait.id} {...trait.card} />
        ) : (
          <Fragment key={trait.id}>
            <FeatureHeading as={slot === "features" ? "h5" : "h6"}>
              {trait.name}
            </FeatureHeading>
            <AncestryTraitBody trait={trait} />
          </Fragment>
        ),
      )}
    </div>
  );
}

export default function Ancestries() {
  const { key, hash } = useLocation();
  return <Collection key={key + hash} />;
}

function Collection() {
  const target = useCollectionTarget();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = ancestries.filter(({ name }) =>
    name.toLowerCase().includes(query),
  );
  return (
    <div className="ancestries">
      <div className="ancestries-content">
        <h1 id="rules">Ancestries</h1>
        <p>
          Your ancestry represents who your hero’s people are, whether they be
          humans or elves. Ancestries give your hero starting features and
          powers typical of their people. Each ancestry has one{" "}
          <b>primary trait</b> and one <b>secondary trait</b>.
        </p>

        <h2 id="rules/languages">Languages</h2>
        <p>
          Legends Rise assumes everyone speaks the common language, and that
          sign language is widely understood throughout most communities.
          Discuss with your table and GM if your hero knows more specific
          languages that are appropriate for their hero. An elven hero that grew
          up among elves likely knows the elven language, but might know the
          dwarven language if they were adopted by dwarves at an early age.
          Meanwhile an arcanist likely knows the ancient language of magic.
        </p>

        <h2>List of Ancestries</h2>
        <p>
          You can choose from a large list of ancestries, including mixed
          ancestry (combination of two ancestries).
        </p>
        <InfoAccordion
          id="rules/mixed-ancestry"
          title="Mixed Ancestry"
          content={
            <div>
              <p>
                You were born with parents from two different ancestries, such
                as an elven father and human mother. If you would like to play a
                hero with two different ancestries, choose an ancestry for each
                of your hero’s parents. You can mix and match your visual
                appearance, as well as the features you gain from your mixed
                ancestry, including secondary and primary ancestral traits.
              </p>
              <ul>
                <li>
                  <span>
                    <b>Size:</b> Choose a size from one of your parental
                    ancestries.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Traits:</b> Choose a primary trait from one of your
                    parental ancestries and the secondary trait from your other
                    parental ancestry.
                  </span>
                </li>
              </ul>
            </div>
          }
        />

        <CollectionSearch
          label="Search ancestries"
          value={search}
          onChange={setSearch}
          empty={false}
        />
        <p role="status" className="ancestry-count">
          {matches.length} of {ancestries.length} ancestries.
          {!matches.length && " No matches found."}
        </p>
        {matches.map(({ anchor: id, name, description, size, traits }) => {
          return (
            <PowerAccordion
              key={id}
              id={id}
              title={name}
              variant="info"
              stacked
              lazy
              target={target}
              content={
                <div className="choice-body ancestry-entry">
                  {description}
                  <p>
                    <strong>Size:</strong> {size}
                  </p>
                  <Traits traits={traits} slot="features" />
                  <Traits traits={traits} slot="secondary" />
                  <Traits traits={traits} slot="primary" />
                </div>
              }
            />
          );
        })}
      </div>
    </div>
  );
}
