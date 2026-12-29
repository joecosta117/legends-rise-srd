import { useState, type ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type {
  ActionType,
  CardData,
  CustomFeature,
} from "../../character/model";
import AbilityCard from "../AbilityCard";
import Dropdown from "../Dropdown";
import ConfirmationDialog from "../ConfirmationDialog";
import "./index.scss";

const types: (ActionType | "Passive")[] = [
  "Action",
  "Maneuver",
  "Reaction",
  "Free Action",
  "Ritual",
  "Passive",
];
export function FeaturePreview({
  custom,
  accordion,
}: {
  custom: CustomFeature["custom"];
  accordion?: boolean;
}) {
  return (
    <div className="custom-text">
      <AbilityCard
        name={custom.name || "Untitled Feature"}
        actType={custom.type ?? "Trait"}
        {...(typeof custom.body === "string"
          ? { descriptor: "", effect: custom.body }
          : custom.body)}
        accordion={accordion}
        custom
      />
    </div>
  );
}

function AbilityForm({
  initial,
  save,
  cancel,
}: {
  initial?: CustomFeature;
  save: (feature: CustomFeature) => void;
  cancel: () => void;
}) {
  const current = initial?.custom;
  const [name, setName] = useState(current?.name ?? "");
  const [type, setType] = useState<ActionType | undefined>(
    current ? current.type : "Action",
  );
  const [fields, setFields] = useState<CardData>(
    typeof current?.body === "string"
      ? { descriptor: "", effect: current.body }
      : (current?.body ?? { descriptor: "" }),
  );
  const [attack, setAttack] = useState(!!fields.defense);
  const ritual = type === "Ritual";
  const frequency = fields.frequency ?? "At-will";
  const roll = type && !ritual && attack;
  const outcomes = roll || (ritual && fields.cast?.trim());
  const { effect, defense } = fields;
  const body: CardData = { descriptor: fields.descriptor };
  function include(...keys: Exclude<keyof CardData, "effectTiers">[]) {
    for (const key of keys) {
      const value = fields[key];
      if (value?.trim()) body[key] = value;
    }
  }
  include("effect", "keywords", "requirement");
  if (type) {
    include("duration", "target", "mana");
    if (type === "Free Action" || type === "Reaction") include("trigger");
    if (ritual) include("cast");
    else body.frequency = frequency;
    if (roll) include("defense", "damage", "partialOrLower");
    if (ritual && outcomes) include("partial");
    if (outcomes) include("critical", "success", "failure");
  }
  const custom = {
    name: name.trim(),
    type,
    encounter: !!type && !ritual && frequency === "Encounter",
    body,
  };
  function field(
    key: Exclude<keyof CardData, "effectTiers">,
    label: string,
    rows?: number,
  ) {
    const props = {
      className: "field-control",
      value: fields[key] ?? "",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => setFields({ ...fields, [key]: e.target.value }),
    };
    return (
      <label>
        <span className="field-label">{label}</span>
        {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
      </label>
    );
  }
  return (
    <div className="ability-fields">
      <label>
        <span className="field-label">Ability Name</span>
        <input
          autoFocus
          className="field-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <div className="gear-fields">
        <Dropdown
          label="Ability Type"
          type="custom-type"
          selected={type ?? "Passive"}
          startLabel="Choose Type"
          items={types.map((label) => ({
            label,
            onClick: () => setType(label === "Passive" ? undefined : label),
          }))}
        />
        {type && !ritual && (
          <Dropdown
            label="Frequency"
            type="custom-frequency"
            selected={frequency}
            startLabel="Choose Frequency"
            items={["At-will", "Encounter", "Once per scene", "Spell"].map(
              (label) => ({
                label,
                onClick: () => setFields({ ...fields, frequency: label }),
              }),
            )}
          />
        )}
      </div>
      {field("effect", "Effect", 3)}
      {type === "Reaction" && field("trigger", "Trigger", 2)}
      <details open={!!initial}>
        <summary>Optional Details</summary>
        <div className="gear-fields">
          {field("keywords", "Keywords (Comma Separated)")}
          {field("requirement", "Requirements", 2)}
          {type && (
            <>
              {type === "Free Action" && field("trigger", "Trigger", 2)}
              {field("target", "Target or Range")}
              {field("duration", "Duration")}
              {field("mana", "Mana Cost")}
            </>
          )}
        </div>
        {field("descriptor", "Flavor Text", 2)}
      </details>
      {ritual
        ? field("cast", "Cast Time (Enables Ritual Roll)")
        : type && (
            <label className="gear-check">
              <input
                type="checkbox"
                checked={attack}
                onChange={(e) => setAttack(e.target.checked)}
              />
              Include Attack Roll
            </label>
          )}
      {roll && (
        <div className="gear-fields">
          {field("defense", "Attack vs. Defense")}
          {field("damage", "Damage")}
        </div>
      )}
      {outcomes && (
        <div className="gear-fields">
          {field("critical", "Critical", 2)}
          {field("success", "Success", 2)}
          {field(
            ritual ? "partial" : "partialOrLower",
            "Partial Success (skill rolls only)",
            2,
          )}
          {field("failure", "Failure", 2)}
        </div>
      )}
      <h4>Live Preview</h4>
      <FeaturePreview custom={custom} />
      <div className="gear-actions">
        <button className="button button--tertiary" onClick={cancel}>
          Cancel Ability
        </button>
        <button
          className="button button--primary"
          disabled={
            !custom.name ||
            (!effect?.trim() &&
              !body.damage &&
              !body.success &&
              !body.failure &&
              !body.critical &&
              !body.partial &&
              !body.partialOrLower) ||
            !!(roll && !defense?.trim())
          }
          onClick={() =>
            save({ id: initial?.id ?? "custom:" + crypto.randomUUID(), custom })
          }
        >
          Save Ability
        </button>
      </div>
    </div>
  );
}

export default function CustomFeatures({
  features,
  change,
  render,
  onEditing,
}: {
  features: CustomFeature[];
  change: (list: CustomFeature[]) => void;
  render?: (feature: CustomFeature) => ReactNode;
  onEditing?: (busy: boolean) => void;
}) {
  const [editing, setEditing] = useState<CustomFeature | "new">();
  const [remove, setRemove] = useState<CustomFeature>();
  function edit(value?: CustomFeature | "new") {
    setEditing(value);
    onEditing?.(!!value);
  }
  return (
    <>
      {features.map((f) => (
        <div key={f.id}>
          {render?.(f)}
          <div className="gear-line">
            {render ? <span /> : <strong>{f.custom.name}</strong>}
            <button
              disabled={!!editing}
              className="button button--tertiary"
              aria-label={"Edit " + f.custom.name}
              onClick={() => edit(f)}
            >
              <Pencil size={17} />
            </button>
            <button
              disabled={!!editing}
              className="button button--tertiary"
              aria-label={"Remove " + f.custom.name}
              onClick={() => setRemove(f)}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ))}
      {editing ? (
        <AbilityForm
          initial={editing === "new" ? undefined : editing}
          cancel={() => edit()}
          save={(next) => {
            change(
              editing === "new"
                ? [...features, next]
                : features.map((f) => (f.id === next.id ? next : f)),
            );
            edit();
          }}
        />
      ) : (
        <button
          className="button button--secondary"
          onClick={() => edit("new")}
        >
          {render ? "Add Custom Feature" : "Add Granted Ability"}
        </button>
      )}
      {remove && (
        <ConfirmationDialog
          title="Remove Ability?"
          onCancel={() => setRemove(undefined)}
          onConfirm={() => {
            change(features.filter((f) => f.id !== remove.id));
            setRemove(undefined);
          }}
        >
          Remove {remove.custom.name}?
        </ConfirmationDialog>
      )}
    </>
  );
}
