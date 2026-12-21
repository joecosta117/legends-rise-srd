import type { AncestryText } from "../content/ancestries/types";
import { FeatureHeading } from "./FeatureHeading";

export function AncestryTraitBody({ trait }: { trait: AncestryText }) {
  return (
    <>
      {trait.body}
      {trait.choices && (
        <ul>
          {trait.choices.map(({ id, name, body }) => (
            <li key={id}>
              <span>
                <FeatureHeading as="b">{name + ":"}</FeatureHeading> {body}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
