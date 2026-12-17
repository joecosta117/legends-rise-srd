import { useRef } from "react";
import { Search, X } from "lucide-react";
import "./index.scss";

interface SearchProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  empty: boolean;
}
export default function CollectionSearch({
  label,
  value,
  onChange,
  empty,
}: SearchProps) {
  const input = useRef<HTMLInputElement>(null);
  function clear() {
    onChange("");
    input.current?.focus();
  }
  return (
    <>
      <div className="collection-search">
        <Search aria-hidden size={18} />
        <input
          className="field-control"
          ref={input}
          aria-label={label}
          placeholder={label + "..."}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") clear();
          }}
        />
        {value && (
          <button
            className="button button--tertiary"
            type="button"
            aria-label="Clear search"
            onClick={clear}
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </div>
      <div role="status">
        {empty && (
          <p>No matches found. Try another name or clear your filters.</p>
        )}
      </div>
    </>
  );
}
