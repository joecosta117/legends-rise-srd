import { use, useRef } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import {
  acquiredExperiences,
  ordinaryExperiences,
  type HeroDraft,
} from "../../character/drafts";
import {
  experienceAllowance,
  experienceGrants,
} from "../../character/experiences";
import { checkAncestry } from "../../character/references";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { backgroundInfo } from "../../content/experiences";

type Props = {
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  remove: (value: string, commit: () => void) => void;
};

function Fields({
  values,
  label,
  limit,
  update,
  remove,
}: {
  values: string[];
  label: string;
  limit?: number;
  update: (values: string[]) => void;
  remove: Props["remove"];
}) {
  const group = useRef<HTMLDivElement>(null);
  function focus(index: number) {
    requestAnimationFrame(() => {
      const fields = group.current?.querySelectorAll("input");
      (
        fields?.[index] ?? group.current?.querySelector(".add-experience")
      )?.focus();
    });
  }
  return (
    <div ref={group}>
      {values.map((value, i) => (
        <div className="experience-row" key={i}>
          <label>
            <span className="field-label">
              {label} {i + 1}
            </span>
            <input
              className="field-control"
              value={value}
              onChange={(event) => {
                const next = [...values];
                next[i] = event.target.value;
                update(next);
              }}
            />
          </label>
          <button
            className="button button--tertiary"
            aria-label={`Remove ${label} ${i + 1}`}
            onClick={() =>
              remove(value, () => {
                update(values.filter((_, index) => index !== i));
                focus(Math.min(i, values.length - 2));
              })
            }
          >
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      ))}
      {(limit === undefined || values.length < limit) && (
        <button
          className="button button--secondary add-experience"
          onClick={() => {
            update([...values, ""]);
            focus(values.length);
          }}
        >
          <Plus size={17} aria-hidden />
          Add {label}
        </button>
      )}
    </div>
  );
}

export default function ExperienceEditor({ draft, save, remove }: Props) {
  const ancestry = draft.ancestry && use(checkAncestry(draft.ancestry)).details;
  const grants = [
    ...(draft.sheet ? use(experienceGrants(draft.sheet.abilities)) : []),
    ...(ancestry ? use(experienceGrants(ancestry.abilities)) : []),
  ];
  const limit = experienceAllowance(draft.level, grants);
  const values = ordinaryExperiences(draft);
  const count = values.filter((v) => v.trim()).length;
  const extra = acquiredExperiences(draft).length - count;
  return (
    <div className="experience-editor">
      <div className="experience-summary">
        <strong role="status">
          {count} of {limit} acquired · {Math.max(0, limit - count)} available
          {extra > 0 && ` · ${extra} additional`}
        </strong>
        <div>Choose two at level 1 and one more at levels 5 and 8.</div>
        {grants.map((grant, i) => (
          <div key={i}>
            {grant.name} · +{grant.experienceChoices}
          </div>
        ))}
        {count > limit && (
          <div>
            Above the current allowance. Your experiences are kept for review
            with your GM.
          </div>
        )}
      </div>
      <Fields
        values={values}
        label="Experience"
        limit={limit}
        remove={remove}
        update={(experiences) =>
          save(
            draft.sheet
              ? { ...draft, sheet: { ...draft.sheet, experiences } }
              : { ...draft, experiences },
          )
        }
      />
      {draft.notes.experiences && (
        <p className="previous-notes">
          Previous notes · {draft.notes.experiences}
        </p>
      )}
      <InfoAccordion
        title="Creating Your Experiences"
        content={backgroundInfo}
      />
      <InfoAccordion
        title="Downtime Training"
        content={
          <>
            <p>
              Record an experience earned through the{" "}
              <a
                className="internal-link"
                href="/rules/skills#rules/train"
                target="_blank"
                rel="noopener noreferrer"
              >
                Train activity{" "}
                <ExternalLink size={14} aria-label="opens in a new tab" />
              </a>
              . Resolve the roll and any gold cost during play.
            </p>
            <Fields
              label="Trained Experience"
              values={draft.trainedExperiences ?? []}
              remove={remove}
              update={(trainedExperiences) =>
                save({ ...draft, trainedExperiences })
              }
            />
          </>
        }
      />
      <InfoAccordion
        title="GM-Approved Exceptions"
        content={
          <>
            <p>
              Record extra experiences approved by your GM. These leave your
              regular selections available.
            </p>
            <Fields
              label="GM-Approved Experience"
              values={draft.gmExperiences ?? []}
              remove={remove}
              update={(gmExperiences) => save({ ...draft, gmExperiences })}
            />
          </>
        }
      />
      <p>
        Invoke one relevant experience per skill roll to add your proficiency
        bonus. Your GM decides whether it applies.
      </p>
    </div>
  );
}
