import { InfoAccordion } from "../Accordion/InfoAccordion";
import { ClassFeatureBody } from "./ClassFeatureBody";
import { Fragment } from "react";
import AbilityCard from "../AbilityCard";
import { FeatureHeading } from "./ClassContent";
import type { ClassFeature } from "../../content/classes/types";
export function PublishedFeature({
  entry,
  subclass = false,
  embeddedGrant = false,
}: {
  entry: ClassFeature;
  subclass?: boolean;
  embeddedGrant?: boolean;
}) {
  if ("card" in entry) {
    const ownHeading =
      entry.grantedBy ||
      entry.heading ||
      entry.separateHeading ||
      entry.levelHeading;
    return (
      <Fragment key={entry.id}>
        {entry.separateHeading && <h3 className="header">{entry.card.name}</h3>}
        {!embeddedGrant && entry.levelHeading}
        {entry.heading && (
          <FeatureHeading as="h5">{entry.heading}</FeatureHeading>
        )}
        <AbilityCard
          featureHeading={ownHeading ? undefined : subclass ? 5 : true}
          {...entry.card}
          supplement={entry.creature}
        />
      </Fragment>
    );
  }
  if (entry.information)
    return (
      <InfoAccordion key={entry.id} title={entry.name} content={entry.body} />
    );
  return (
    <Fragment key={entry.id}>
      <FeatureHeading
        style={entry.headingStyle}
        as={subclass ? "h5" : "h3"}
        className={subclass ? undefined : "header"}
      >
        {entry.name}
      </FeatureHeading>
      {entry.grant ? (
        <p>
          {entry.body} {entry.grant.body}
        </p>
      ) : (
        <ClassFeatureBody entry={entry} />
      )}
    </Fragment>
  );
}
