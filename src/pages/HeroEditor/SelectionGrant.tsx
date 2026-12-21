import { useState } from "react";
import Dropdown from "../../components/Dropdown";
export default function SelectionGrant<Option>({
  label,
  title,
  options,
  action,
  grant,
}: {
  label: (o: Option) => string;
  title: string;
  options: Option[];
  action: string;
  grant: (o: Option) => void;
}) {
  const [id, setId] = useState("");

  const selected = options.find((o) => label(o) === id);
  if (!options.length) return <p>{title} · None available</p>;
  return (
    <div className="talent-grant">
      <Dropdown
        label={title}
        type={action.toLowerCase().replace(" ", "-")}
        selected={selected ? id : "Choose"}
        startLabel="Choose"
        items={options.map((o) => ({
          label: label(o),
          onClick: () => setId(label(o)),
        }))}
      />
      <button
        className="button button--secondary"
        disabled={!selected}
        onClick={() => {
          if (selected) grant(selected);
          setId("");
        }}
      >
        {action}
      </button>
    </div>
  );
}
