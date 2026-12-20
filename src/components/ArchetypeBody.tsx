import { Fragment } from "react";
import type {
  HeroicArchetype,
  LegendaryArchetype,
} from "../content/archetypes/types";
import AbilityCard from "./AbilityCard";
import { FeatureHeading } from "./FeatureHeading";

export function ArchetypeBody({
  owner,
}: {
  owner: HeroicArchetype | LegendaryArchetype;
}) {
  const multiclass = "secondClass" in owner;
  return (
    <div className="choice-body">
      {owner.description}
      {!multiclass && <h3 className="header">Archetype Features</h3>}
      {owner.introduction}
      {owner.features.map((feature) => {
        const name = "card" in feature ? feature.card.name : feature.name;
        return (
          <Fragment key={feature.id}>
            {multiclass ? (
              <h3 className="header">{name}</h3>
            ) : (
              <FeatureHeading
                as="h4"
                className="header"
              >{`${name} (${feature.level}th-Level Feature)`}</FeatureHeading>
            )}
            {"card" in feature ? (
              <AbilityCard {...feature.card} />
            ) : (
              feature.body
            )}
            {feature.choices?.map((choice) => (
              <Fragment key={choice.id}>
                <FeatureHeading as="h5">{choice.name}</FeatureHeading>
                {choice.body}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </div>
  );
}
