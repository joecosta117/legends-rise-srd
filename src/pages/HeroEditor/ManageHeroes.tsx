import { classIdentity } from "../../character/model";
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { Copy, Download, Trash2, X } from "lucide-react";
import {
  deleteDraft,
  duplicateDraft,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import { download, downloadJSON } from "../../character/download";
import { displayName } from "../../content/classStats";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import "./manage.scss";

type Props = {
  currentId: string;
  unsaved: boolean;
  load: (hero: HeroDraft) => void;
  close: () => void;
  reset: () => void;
};
function heroName(hero: HeroDraft) {
  return hero.name.trim() || "Unnamed Hero";
}
function description(hero: HeroDraft) {
  const source = hero.sources.find((s) => s.kind === "Class");
  const id = hero.classChoice?.id ?? source?.contentId;
  return [
    "Level " + hero.level,
    hero.classChoice?.dual
      ? classIdentity(hero)
      : source?.name || (id ? displayName(id) : undefined),
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function ManageHeroes({
  currentId,
  unsaved,
  load,
  close,
  reset,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const [library, setLibrary] = useState(() => {
    const saved = readDrafts();
    saved.drafts.sort(
      (a, b) =>
        Number(b.id === currentId) - Number(a.id === currentId) ||
        (b.modifiedAt ?? "").localeCompare(a.modifiedAt ?? ""),
    );
    return saved;
  });
  const [deleting, setDeleting] = useState<HeroDraft>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    dismiss.current?.focus();
    return () => modal.close();
  }, []);
  function duplicate(hero: HeroDraft) {
    setMessage("");
    try {
      const copy = duplicateDraft(hero, library.drafts);
      setLibrary({ ...library, drafts: [copy, ...library.drafts] });
      setMessage("Created " + heroName(copy) + ".");
      setError("");
    } catch {
      setError(
        "Couldn’t duplicate this hero. Check browser storage or export a JSON backup.",
      );
    }
  }
  function remove(hero: HeroDraft) {
    setDeleting(undefined);
    setMessage("");
    try {
      deleteDraft(hero);
      setLibrary({
        ...library,
        drafts: library.drafts.filter((d) => d.id !== hero.id),
      });
      if (hero.id === currentId) reset();
      setMessage("Deleted " + heroName(hero) + ".");
      setError("");
      requestAnimationFrame(() => dismiss.current?.focus());
    } catch {
      setError(
        "Couldn’t delete this hero. Check browser storage and reopen Manage Heroes to see the latest saved copies.",
      );
    }
  }
  return createPortal(
    <>
      <dialog
        className="manage-heroes"
        ref={dialog}
        aria-labelledby="manage-heading"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key !== "Tab") return;
          const buttons =
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              "button:enabled",
            );
          const first = buttons[0],
            last = buttons[buttons.length - 1];
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }}
      >
        <header>
          <h2 id="manage-heading">Manage Heroes</h2>
          <button
            className="button button--tertiary"
            ref={dismiss}
            aria-label="Close"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <p>Heroes saved in this browser. Export JSON to keep a backup.</p>
        {library.warning && <p role="alert">{library.warning}</p>}
        {error && <p role="alert">{error}</p>}
        <div role="status">{message}</div>
        {library.unreadable.length > 0 && (
          <>
            <p>
              These records cannot be opened safely. Export the original file,
              correct a copy and import it as a separate hero.
            </p>
            <ul>
              {library.unreadable.map(({ id, json }) => (
                <li key={id}>
                  <strong>Unreadable record · {id || "Missing ID"}</strong>
                  <button
                    className="button button--secondary"
                    onClick={() => downloadJSON("Unreadable hero", json)}
                  >
                    Export Original JSON
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {library.repairs.length > 0 && (
          <>
            <p>
              Keep the original backup. Edit the indicated field in a copy of
              the JSON file, then use Import JSON to save a separate hero. The
              original stays unchanged.
            </p>
            <ul>
              {library.repairs.map(({ id, name, issue, json }) => (
                <li key={id}>
                  <strong>{name.trim() || "Unnamed Hero"}</strong>
                  <p>{issue}</p>
                  <button
                    className="button button--secondary"
                    onClick={() => downloadJSON(name, json)}
                  >
                    Export Original JSON
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {!library.drafts.length ? (
          !library.unreadable.length &&
          !library.repairs.length && <p>No saved heroes yet.</p>
        ) : (
          <ul>
            {library.drafts.map((hero) => {
              const current = hero.id === currentId;
              return (
                <li key={hero.id} aria-current={current || undefined}>
                  <div className="hero-name">
                    <h3>{heroName(hero)}</h3>
                    {current && <span>Currently Open</span>}
                  </div>
                  <div className="hero-details">
                    <span>{description(hero)}</span>
                    {hero.modifiedAt && (
                      <time dateTime={hero.modifiedAt}>
                        Modified{" "}
                        {new Date(hero.modifiedAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </time>
                    )}
                  </div>
                  {current && unsaved && (
                    <p>
                      These actions use the saved copy. Export unsaved edits
                      from the editor.
                    </p>
                  )}
                  <div
                    className="hero-actions"
                    role="group"
                    aria-label={heroName(hero)}
                  >
                    <button
                      className="button button--secondary"
                      disabled={current && !unsaved}
                      onClick={() => load(hero)}
                    >
                      Load
                    </button>
                    <Link
                      className="button button--secondary"
                      to={
                        "/character-sheet?hero=" + encodeURIComponent(hero.id)
                      }
                      target={unsaved ? "_blank" : undefined}
                      rel="noopener"
                    >
                      Open Sheet{unsaved && " in New Tab"}
                    </Link>
                    <button
                      className="button button--secondary"
                      onClick={() => duplicate(hero)}
                    >
                      <Copy size={15} aria-hidden />
                      Duplicate
                    </button>
                    <button
                      className="button button--tertiary"
                      onClick={() => download(hero)}
                    >
                      <Download size={15} aria-hidden />
                      Export JSON
                    </button>
                    <button
                      className="button button--tertiary delete-hero"
                      onClick={() => {
                        setMessage("");
                        setDeleting(hero);
                      }}
                    >
                      <Trash2 size={15} aria-hidden />
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </dialog>
      {deleting && (
        <ConfirmationDialog
          title="Delete Hero?"
          onCancel={() => setDeleting(undefined)}
          onConfirm={() => remove(deleting)}
        >
          <p>
            Permanently delete <strong>{heroName(deleting)}</strong> (
            {description(deleting)}) from this browser? This can’t be undone.
          </p>
          {deleting.id === currentId && (
            <p>
              The editor will open a new blank hero.
              {unsaved ? " Unsaved changes will also be lost." : ""}
            </p>
          )}
        </ConfirmationDialog>
      )}
    </>,
    document.body,
  );
}
