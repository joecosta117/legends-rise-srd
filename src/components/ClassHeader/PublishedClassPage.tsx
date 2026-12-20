import { InfoAccordion } from "../Accordion/InfoAccordion";
import { ReferenceNavigation } from "./referenceNavigation";
import { ClassFeatureBody } from "./ClassFeatureBody";
import { Fragment } from "react";
import { ClassHeading } from "../ClassComplexity";
import { AbilityTalent } from "../Accordion/AbilityTalent";
import { TalentAccordion } from "../Accordion/TalentAccordion";
import AbilityCard from "../AbilityCard";
import { useClassSection } from "./useClassSection";
import { ClassContent, FeatureHeading } from "./ClassContent";
import { SubclassAccordion } from "../Accordion/SubclassAccordion";
import { ClassTabs } from "./ClassTabs";
import ClassHeader from ".";
import {
  talentLevels,
  type PublishedClass,
  type ClassFeature,
} from "../../content/classes/types";

function feature(entry: ClassFeature, subclass = false) {
  if ("card" in entry) {
    const ownHeading =
      entry.grantedBy ||
      entry.heading ||
      entry.separateHeading ||
      entry.levelHeading;
    return (
      <Fragment key={entry.id}>
        {entry.separateHeading && <h3 className="header">{entry.card.name}</h3>}
        {entry.levelHeading}
        {entry.heading && (
          <FeatureHeading as="h5">{entry.heading}</FeatureHeading>
        )}
        <AbilityCard
          featureHeading={ownHeading ? undefined : subclass ? 5 : true}
          {...entry.card}
        />
        {entry.creature}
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

export default function PublishedClassPage({
  owner,
  className,
}: {
  className?: string;
  owner: PublishedClass;
}) {
  const [section, setSection] = useClassSection(!!owner.reference);
  const slug = className ?? owner.id.slice(6);
  const [first, second, third, last] = talentLevels;
  const atLevel = (level: number) =>
    owner.features.filter((f) => f.level === level).map((f) => feature(f));
  return (
    <ClassContent section={section} className={slug}>
      <div className={slug + "-content"}>
        <ClassHeader />
        <ClassTabs
          reference={owner.reference?.name}
          name={owner.name}
          section={section}
          onChange={setSection}
        />
        {section === "details" && (
          <div>
            <ClassHeading name={owner.name} />
            {owner.description}
            {owner.core}
            <h2>1st Level Features</h2>
            <ReferenceNavigation.Provider value={setSection}>
              {atLevel(1)}
            </ReferenceNavigation.Provider>
            <h3 className="header">Subclass</h3>
            {owner.subclassIntro}
            {owner.subclasses.map((s) => (
              <SubclassAccordion
                key={s.id}
                title={s.name}
                subtitle={s.subtitle}
              >
                {s.description}
                {s.features.map((f) => feature(f, true))}
              </SubclassAccordion>
            ))}
            <h2>2nd Level Features</h2>
            <p>
              {`Starting at ${first}nd level, you gain one class talent from the`}{" "}
              <button
                type="button"
                className="class-section-link"
                onClick={() => setSection("talents")}
              >
                {`${owner.name} Talents`}
              </button>{" "}
              {`tab. You gain another class talent at ${second}th, ${third}th, and ${last}th levels.`}
            </p>
            <p>
              {`You also gain a theme talent from your theme. You gain another theme talent at ${second}th, ${third}th, and ${last}th level.`}
            </p>
            <h2>3rd Level Features</h2>
            {atLevel(3)}
          </div>
        )}
        {section === "talents" && (
          <div>
            <h1>{`${owner.name} Class Talents`}</h1>
            <p>
              {`At ${first}nd, ${second}th, ${third}th, and ${last}th level, choose a class talent from the below list. You can only pick a class talent of your tier or lower.`}
            </p>
            {[1, 2, 3].map((tier) => (
              <Fragment key={tier}>
                <h2>{`Tier ${tier} Class Talents`}</h2>
                {owner.talents
                  .filter((t) => t.tier === tier)
                  .map((t) =>
                    "card" in t ? (
                      <AbilityTalent
                        key={t.id}
                        anchor={t.anchor}
                        prerequisite={t.prerequisite}
                        {...t.card}
                      />
                    ) : (
                      <TalentAccordion
                        key={t.id}
                        anchor={t.anchor}
                        title={t.name}
                        prerequisite={t.prerequisite}
                      >
                        {t.body}
                      </TalentAccordion>
                    ),
                  )}
              </Fragment>
            ))}
          </div>
        )}
        {section === "reference" && owner.reference && (
          <div>
            <h1>{owner.reference.name}</h1>
            {owner.reference.intro}
            {"performances" in owner.reference
              ? owner.reference.performances.map((p) => (
                  <AbilityTalent key={p.id} {...p.card} />
                ))
              : owner.reference.upgrades.map((u) => (
                  <TalentAccordion
                    key={u.id}
                    title={u.name}
                    prerequisite={u.prerequisite}
                  >
                    <ClassFeatureBody entry={u} />
                  </TalentAccordion>
                ))}
          </div>
        )}
      </div>
    </ClassContent>
  );
}
