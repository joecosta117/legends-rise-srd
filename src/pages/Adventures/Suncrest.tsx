import { useMemo, useState } from "react";
import { suncrest, suncrestSections } from "../../content/adventures/suncrest";
import {
  partySizes,
  suncrestSetup,
  type PartySize,
} from "../../content/adventures/suncrest/encounters";
import { AdventureReader } from "./AdventureReader";

export default function Suncrest() {
  const [heroes, setHeroes] = useState<PartySize>(4);
  const sections = useMemo(
    () => suncrestSections(suncrestSetup(heroes)),
    [heroes],
  );
  return (
    <AdventureReader
      adventure={suncrest}
      sections={sections}
      setup={
        <div className="adventure-party" role="group" aria-label="Party size">
          <strong>Heroes</strong>
          {partySizes.map((size) => (
            <button
              key={size}
              type="button"
              className={`button button--${heroes === size ? "primary" : "secondary"}`}
              aria-label={`${size} heroes`}
              aria-pressed={heroes === size}
              onClick={() => setHeroes(size)}
            >
              {size}
            </button>
          ))}
        </div>
      }
    />
  );
}
