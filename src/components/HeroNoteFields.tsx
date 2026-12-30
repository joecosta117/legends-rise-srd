import type { GameplayState } from "../character/model";

const fields = [
  ["backstory", "Backstory"],
  ["campaignNotes", "Campaign Notes"],
] as const;

export default function HeroNoteFields({
  state,
  change,
  editor = false,
}: {
  state: GameplayState;
  change: (field: (typeof fields)[number][0], value: string) => void;
  editor?: boolean;
}) {
  return fields.map(([field, name]) => (
    <label key={field}>
      <span className={editor ? "field-label" : undefined}>{name}</span>
      <textarea
        aria-label={name}
        className="field-control"
        rows={editor ? 4 : 6}
        value={state[field]}
        onChange={(event) => change(field, event.target.value)}
      />
    </label>
  ));
}
