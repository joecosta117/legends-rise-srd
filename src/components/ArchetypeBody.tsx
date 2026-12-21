import { Fragment } from "react";
import type {
  HeroicArchetype,
  LegendaryArchetype,
} from "../content/archetypes/types";
import AbilityCard from "./AbilityCard";
import { FeatureHeading } from "./FeatureHeading";

export function ArchetypeBody({
  owner,
  compact = false,
  level = 10,
  branch,
}: {
  compact?: boolean;
  level?: number;
  branch?: string;
  owner: HeroicArchetype | LegendaryArchetype;
}) {
  const multiclass = "secondClass" in owner;
  return (
    <div className="choice-body">
      {!compact && owner.description}
      {!compact && !multiclass && (
        <h3 className="header">Archetype Features</h3>
      )}
      {!compact && owner.introduction}
      {owner.features
        .filter((f) => f.level <= level)
        .map((feature) => {
          const name = "card" in feature ? feature.card.name : feature.name;
          return (
            <Fragment key={feature.id}>
              {compact && "card" in feature ? (
                <small>Level {feature.level}</small>
              ) : multiclass ? (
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
              {feature.choices
                ?.filter((c) => !branch || c.id === branch)
                .map((choice) => (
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
