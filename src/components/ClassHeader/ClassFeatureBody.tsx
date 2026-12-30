import { Fragment, useContext, type ReactNode } from "react";
import AbilityCard from "../AbilityCard";
import { PrintModifiers } from "../Modifier/printContext";
import type { ClassFeature, Upgrade } from "../../content/classes/types";

// Keep illustrative material in the rulebook and digital sheet only.
export function ClassExample({ children }: { children: ReactNode }) {
  return useContext(PrintModifiers) ? null : children;
}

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
