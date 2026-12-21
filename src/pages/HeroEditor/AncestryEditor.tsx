import { Suspense, use } from "react";
import { defenses } from "../../character/defenses";
import { checkAncestry } from "../../character/references";
import { ArrowLeftRight } from "lucide-react";
import { Link } from "react-router-dom";
import AbilityCard from "../../components/AbilityCard";
import { AncestryTraitBody } from "../../components/AncestryTraitBody";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import Dropdown from "../../components/Dropdown";
import { ancestries } from "../../content/ancestries";
import type { AncestryTrait } from "../../content/ancestries/types";
import {
  ancestryDetails,
  ancestrySummary,
  changeAncestry,
  currentChoice,
  options,
  receives,
} from "../../character/ancestry";
import type { HeroDraft } from "../../character/drafts";
import type { AncestryChoices } from "../../character/model";
import "./ancestry.scss";

function title(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
function GrantedSpells({ choice }: { choice: AncestryChoices }) {
  const { details } = use(checkAncestry(choice));
  return details?.abilities.map((entry, i) =>
    "contentId" in entry && entry.contentId.startsWith("spell.") ? (
      <div key={entry.id}>Learned spell · {details.labels[i]}</div>
    ) : null,
  );
}

function Trait({ trait }: { trait: AncestryTrait }) {
  return (
    <div className="ancestry-trait">
      {trait.slot !== "features" && (
        <span className="trait-slot">{title(trait.slot)} Trait</span>
      )}
      {"card" in trait ? (
        <AbilityCard {...trait.card} />
      ) : (
        <>
          <h4>{trait.name}</h4>
          <AncestryTraitBody trait={trait} />
        </>
      )}
    </div>
  );
}

export default function AncestryEditor({
  draft,
  save,
  onChange,
}: {
  draft: HeroDraft;
  save: (hero: HeroDraft) => void;
  onChange: (change: ReturnType<typeof changeAncestry>) => void;
}) {
  const context = draft.sheet ? use(defenses(draft)) : undefined;
  const choice = currentChoice(draft) ?? { primary: "" };
  const { selected, sizes, souls, draconic, elven, talents, animals } = options(
    ancestries,
    choice,
  );
  const details = ancestryDetails(ancestries, choice);
  const picked = choice.characteristics ?? [];
  const first = ancestries.find((a) => a.id === choice.primary);
  const second = ancestries.find((a) => a.id === choice.secondary);

  function update(patch: Partial<AncestryChoices>) {
    onChange(
      changeAncestry(draft, ancestries, { ...choice, ...patch }, context),
    );
  }

  function select(
    label: string,
    field: "size" | "elven" | "draconic" | "soul" | "talent",
    values?: readonly string[],
  ) {
    if (!values?.length) return null;
    const value = choice[field];
    return (
      <Dropdown
        type={field}
        label={label}
        selected={
          value ? title(value) : field === "talent" ? "Automatic" : "Choose…"
        }
        startLabel="Choose…"
        items={[
          ...(field === "talent"
            ? [
                {
                  label: "Automatic",
                  onClick: () => update({ talent: undefined }),
                },
              ]
            : []),
          ...values.map((option) => ({
            label: title(option),
            onClick: () =>
              update(
                field === "size"
                  ? { size: option, automaticSize: undefined }
                  : { [field]: option },
              ),
          })),
        ]}
      />
    );
  }
  return (
    <div className="ancestry-editor">
      {draft.notes.ancestry && (
        <div className="legacy">
          <strong>Previous Ancestry Notes</strong>
          <div>{draft.notes.ancestry}</div>
        </div>
      )}
      <div className="ancestry-fields">
        <Dropdown
          type="parent"
          label={second ? "Primary Parent" : "Ancestry"}
          startLabel="Choose an Ancestry"
          selected={first?.name ?? "Choose an Ancestry"}
          items={ancestries
            .filter((owner) => owner !== second)
            .map((owner) => ({
              label: owner.name,
              onClick: () => update({ primary: owner.id }),
            }))}
        />
        {first && (
          <Dropdown
            type="second-parent"
            label={second ? "Secondary Parent" : "Mixed Ancestry (Optional)"}
            startLabel="None"
            selected={second?.name ?? "None"}
            items={[
              {
                label: "None",
                onClick: () => update({ secondary: undefined }),
              },
              ...ancestries
                .filter((owner) => owner !== first)
                .map((owner) => ({
                  label: owner.name,
                  onClick: () => update({ secondary: owner.id }),
                })),
            ]}
          />
        )}
      </div>
      {choice.primary && (!first || (choice.secondary && !second)) && (
        <p role="alert">
          An ancestry could not be loaded. Export your draft before replacing
          it.
        </p>
      )}
      {first && (
        <>
          {second && (
            <div className="parent-summary">
              <p>
                {first.name} grants the primary trait and {second.name} grants
                the secondary trait. Choose a size from either parent.{" "}
                <Link
                  className="internal-link"
                  to="/ancestries#rules/mixed-ancestry"
                  target="_blank"
                >
                  Mixed Ancestry Rules
                </Link>
              </p>
              <button
                className="button button--secondary"
                onClick={() =>
                  update({ primary: second.id, secondary: first.id })
                }
              >
                <ArrowLeftRight size={16} aria-hidden />
                Swap Traits
              </button>
            </div>
          )}
          <div className="ancestry-fields">
            {sizes.length > 1 && select("Size", "size", sizes)}
            {select("Elven Heritage", "elven", elven)}
            {select("Draconic Heritage", "draconic", draconic)}
            {select("Elemental Soul", "soul", souls)}
            {select("Ambitious", "talent", talents)}
          </div>
          <div className="ancestry-result" role="status">
            <strong>{selected.map((a) => a.name).join(" / ")}</strong>
            {draft.ancestry &&
              draft.ancestry.grantIds?.some((id) =>
                id.startsWith("spell."),
              ) && (
                <Suspense fallback={null}>
                  <GrantedSpells choice={draft.ancestry} />
                </Suspense>
              )}
            <div>{ancestrySummary(details, draft.overrides)}</div>
          </div>
          {selected.map((owner) => {
            const granted = owner.traits.filter((t) =>
              receives(choice, owner, t),
            );
            const other = owner.traits.filter(
              (t) => !receives(choice, owner, t),
            );
            return (
              <div className="parent-rules" key={owner.id}>
                <h3>{owner.name}</h3>
                {owner.description}
                <p>
                  <b>Size</b> · {owner.size}
                </p>
                {granted.map((trait) =>
                  "choices" in trait && trait.choices ? (
                    <fieldset key={trait.id}>
                      <legend>
                        {trait.name} · {picked.length} of {animals?.choose}
                      </legend>
                      {trait.body}
                      {trait.choices.map((option) => {
                        const checked = picked.includes(option.id);
                        return (
                          <div className="animal" key={option.id}>
                            <label>
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={
                                  !checked &&
                                  picked.length >= (trait.choose ?? Infinity)
                                }
                                onChange={() =>
                                  update({
                                    characteristics: checked
                                      ? picked.filter((id) => id !== option.id)
                                      : [...picked, option.id],
                                  })
                                }
                              />
                              {option.name}
                            </label>
                            <div>{option.body}</div>
                          </div>
                        );
                      })}
                    </fieldset>
                  ) : (
                    <Trait key={trait.id} trait={trait} />
                  ),
                )}
                {other.length > 0 && (
                  <InfoAccordion
                    title={"Other " + owner.name + " Traits"}
                    content={other.map((trait) => (
                      <Trait key={trait.id} trait={trait} />
                    ))}
                  />
                )}
              </div>
            );
          })}
          <InfoAccordion
            title="GM-Approved Exceptions"
            content={
              <>
                <p>Leave a field blank to use the ancestry default.</p>
                <div className="ancestry-fields">
                  {(["size", "creatureType"] as const).map((field) => (
                    <label key={field}>
                      <span className="field-label">
                        {field === "size"
                          ? "Size Override"
                          : "Creature Type Override"}
                      </span>
                      <input
                        className="field-control"
                        value={draft.overrides[field] ?? ""}
                        onChange={(e) => {
                          const overrides = { ...draft.overrides };
                          if (e.target.value) overrides[field] = e.target.value;
                          else delete overrides[field];
                          save({ ...draft, overrides });
                        }}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  <span className="field-label">Custom Ancestry Benefit</span>
                  <textarea
                    rows={3}
                    className="field-control"
                    value={choice.exception ?? ""}
                    onChange={(e) => update({ exception: e.target.value })}
                  />
                </label>
              </>
            }
          />
        </>
      )}
    </div>
  );
}
