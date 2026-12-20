import { Fragment } from "react";
import AbilityCard from "../AbilityCard";
import type { ClassFeature, Upgrade } from "../../content/classes/types";

export function ClassFeatureBody({
  entry,
}: {
  entry: Extract<ClassFeature, { body: React.ReactElement }> | Upgrade;
}) {
  return (
    <>
      {entry.body}
      {"creature" in entry && entry.creature}
      {"supplement" in entry && entry.supplement}
      {"suits" in entry && entry.suits && (
        <ul>
          {entry.suits.map((s) => (
            <Fragment key={s.id}>
              {s.description}
              <AbilityCard {...s.ability.card} />
            </Fragment>
          ))}
        </ul>
      )}
      {"wielderAbility" in entry && entry.wielderAbility && (
        <AbilityCard {...entry.wielderAbility.card} />
      )}
    </>
  );
}
