import { classIdentity } from "../../character/model";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { Copy, Download, Share2, Trash2, X } from "lucide-react";
import {
  deleteDraft,
  saveFailureReason,
  duplicateDraft,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import {
  createSheet,
  deleteSheet,
  getSheet,
  listShared,
  type SharedSummary,
  type SheetSummary,
} from "../../character/api";
import { download, downloadJSON } from "../../character/download";
import {
  copyLocalHero,
  listLocalCopyOffers,
  type LocalCopyOffer,
} from "../../character/localCopies";
import { useSheetSession } from "../../character/sheetSession";
import { displayName } from "../../content/classStats";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import ShareDialog from "./ShareDialog";
import "./manage.scss";

export type CloudLibraryApi = {
  summaries: SheetSummary[];
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  update: (updater: (summaries: SheetSummary[]) => SheetSummary[]) => void;
};

type Props = {
  currentId: string;
  accountId?: string;
  unsaved: boolean;
  load: (hero: HeroDraft) => void;
  close: () => void;
  reset: () => void;
  cloudLibrary?: CloudLibraryApi;
};
function heroName(hero: HeroDraft) {
  return hero.name.trim() || "Unnamed Hero";
}
function summaryName(summary: { title: string }) {
  return summary.title.trim() || "Unnamed Hero";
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
function formatTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function dialogFocusTrap(event: KeyboardEvent<HTMLDialogElement>) {
  event.stopPropagation();
  if (event.key !== "Tab") return;
  const buttons =
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled");
  const first = buttons[0],
    last = buttons[buttons.length - 1];
  if (event.target === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

export default function ManageHeroes({
  currentId,
  accountId,
  unsaved,
  load,
  close,
  reset,
  cloudLibrary,
}: Props) {
  const session = useSheetSession();
  if (session.mode === "cloud") {
    const activeAccount = accountId ?? session.user?.id;
    return cloudLibrary && activeAccount ? (
      <CloudManageHeroes
        currentId={currentId}
        accountId={activeAccount}
        unsaved={unsaved}
        load={load}
        close={close}
        reset={reset}
        library={cloudLibrary}
      />
    ) : null;
  }
  return (
    <LocalManageHeroes
      currentId={currentId}
      unsaved={unsaved}
      load={load}
      close={close}
      reset={reset}
    />
  );
}

function LocalManageHeroes({
  currentId,
  unsaved,
  load,
  close,
  reset,
}: Omit<Props, "cloudLibrary">) {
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
    } catch (error) {
      setError("Couldn’t duplicate this hero. " + saveFailureReason(error));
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
    } catch (error) {
      setError("Couldn’t delete this hero. " + saveFailureReason(error));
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
        onKeyDown={dialogFocusTrap}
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
                        Modified {formatTime(hero.modifiedAt)}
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

function CloudManageHeroes({
  currentId,
  accountId,
  unsaved,
  load,
  close,
  reset,
  library,
}: Omit<Props, "cloudLibrary" | "accountId"> & {
  accountId: string;
  library: CloudLibraryApi;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const [deleting, setDeleting] = useState<SheetSummary>();
  const [sharing, setSharing] = useState<SheetSummary>();
  const session = useSheetSession();
  const accountEmail = session.user?.email ?? "your account";
  const [shared, setShared] = useState<SharedSummary[]>([]);
  const [offers, setOffers] = useState<LocalCopyOffer[]>(() =>
    listLocalCopyOffers(accountId),
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [copying, setCopying] = useState<string>();

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    dismiss.current?.focus();
    return () => modal.close();
  }, []);

  const reload = library.reload;
  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    let cancelled = false;
    listShared().then(
      (items) => {
        if (!cancelled) setShared(items);
      },
      () => {
        if (!cancelled) setShared([]);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const summaries = [...library.summaries].sort(
    (a, b) =>
      Number(b.id === currentId) - Number(a.id === currentId) ||
      (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""),
  );

  async function loadHero(hero: SheetSummary) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const { draft } = await getSheet(hero.id);
      setBusy(false);
      load(draft);
    } catch {
      setBusy(false);
      setError("Couldn’t load this hero. Check your connection and try again.");
    }
  }

  async function duplicate(hero: SheetSummary) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const { draft } = await getSheet(hero.id);
      const copy = structuredClone(draft);
      copy.id = crypto.randomUUID();
      const name = draft.name.trim() || "Unnamed Hero";
      const names = new Set(
        library.summaries.map((item) => item.title.trim()),
      );
      copy.name = name + " (Copy)";
      for (let i = 2; names.has(copy.name); i++)
        copy.name = name + " (Copy " + i + ")";
      copy.modifiedAt = new Date().toISOString();
      const result = await createSheet(copy, accountId, { sheetId: hero.id });
      library.update((list) => [
        {
          id: result.id,
          title: copy.name,
          updatedAt: copy.modifiedAt ?? "",
          public: false,
          shareId: result.shareId,
        },
        ...list,
      ]);
      setMessage("Created " + heroName(copy) + ".");
    } catch {
      setError(
        "Couldn’t duplicate this hero. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyLocal(offer: LocalCopyOffer) {
    if (busy || copying) return;
    setCopying(offer.draft.id);
    setMessage("");
    setError("");
    try {
      await copyLocalHero(offer.draft, accountId);
      setOffers(listLocalCopyOffers(accountId));
      setMessage(
        "Copied " + heroName(offer.draft) + " to " + accountEmail + ".",
      );
      await reload();
    } catch {
      setError(
        "Couldn’t copy this local hero. Check your connection and try again.",
      );
    } finally {
      setCopying(undefined);
    }
  }

  async function exportHero(hero: SheetSummary) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const { draft } = await getSheet(hero.id);
      download(draft);
    } catch {
      setError(
        "Couldn’t export this hero. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(hero: SheetSummary) {
    setDeleting(undefined);
    setMessage("");
    setError("");
    setBusy(true);
    try {
      await deleteSheet(hero.id, accountId);
      library.update((list) => list.filter((d) => d.id !== hero.id));
      if (hero.id === currentId) reset();
      setMessage("Deleted " + summaryName(hero) + ".");
      requestAnimationFrame(() => dismiss.current?.focus());
    } catch {
      setError(
        "Couldn’t delete this hero. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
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
        onKeyDown={dialogFocusTrap}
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
        <p>Heroes saved in your account. Export JSON to keep a backup.</p>
        {library.error && <p role="alert">{library.error}</p>}
        {error && <p role="alert">{error}</p>}
        <div role="status">{message}</div>
        {library.loading && !summaries.length ? (
          <p role="status">Loading heroes…</p>
        ) : !summaries.length ? (
          <p>No saved heroes yet.</p>
        ) : (
          <ul>
            {summaries.map((hero) => {
              const current = hero.id === currentId;
              return (
                <li key={hero.id} aria-current={current || undefined}>
                  <div className="hero-name">
                    <h3>{summaryName(hero)}</h3>
                    {current && <span>Currently Open</span>}
                  </div>
                  <div className="hero-details">
                    <span>
                      {hero.public
                        ? "Anyone with the link can view"
                        : "Private"}
                    </span>
                    {hero.updatedAt && (
                      <time dateTime={hero.updatedAt}>
                        Modified {formatTime(hero.updatedAt)}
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
                    aria-label={summaryName(hero)}
                  >
                    <button
                      className="button button--secondary"
                      disabled={busy || (current && !unsaved)}
                      onClick={() => void loadHero(hero)}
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
                      disabled={busy}
                      onClick={() => void duplicate(hero)}
                    >
                      <Copy size={15} aria-hidden />
                      Duplicate
                    </button>
                    <button
                      className="button button--tertiary"
                      disabled={busy}
                      onClick={() => void exportHero(hero)}
                    >
                      <Download size={15} aria-hidden />
                      Export JSON
                    </button>
                    <button
                      className="button button--secondary"
                      disabled={busy}
                      onClick={() => {
                        setMessage("");
                        setSharing(hero);
                      }}
                    >
                      <Share2 size={15} aria-hidden />
                      Share
                    </button>
                    <button
                      className="button button--tertiary delete-hero"
                      disabled={busy}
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
        {offers.length > 0 && (
          <section
            className="local-copy-offers"
            aria-labelledby="local-offers-heading"
          >
            <h3 id="local-offers-heading">Local Heroes</h3>
            <p>
              Destination account: <strong>{accountEmail}</strong>. Heroes saved
              in this browser stay here when you copy them.
            </p>
            <ul>
              {offers.map((offer) => (
                <li key={offer.draft.id}>
                  <div className="hero-name">
                    <h3>{heroName(offer.draft)}</h3>
                    {offer.status === "changed" && (
                      <span>Changed since last copy</span>
                    )}
                  </div>
                  <div className="hero-details">
                    <span>{description(offer.draft)}</span>
                    {offer.draft.modifiedAt && (
                      <time dateTime={offer.draft.modifiedAt}>
                        Modified {formatTime(offer.draft.modifiedAt)}
                      </time>
                    )}
                  </div>
                  <div
                    className="hero-actions"
                    role="group"
                    aria-label={heroName(offer.draft)}
                  >
                    <button
                      type="button"
                      className="button button--secondary"
                      disabled={busy || copying !== undefined}
                      onClick={() => void copyLocal(offer)}
                    >
                      <Copy size={15} aria-hidden />
                      {copying === offer.draft.id
                        ? "Copying…"
                        : offer.status === "changed"
                          ? "Copy again"
                          : "Copy"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {shared.length > 0 && (
          <section className="shared-with-me" aria-labelledby="shared-heading">
            <h3 id="shared-heading">Shared with me</h3>
            <ul>
              {shared.map((item) => (
                <li key={item.shareId}>
                  <div className="hero-name">
                    <h3>{summaryName(item)}</h3>
                  </div>
                  <div className="hero-details">
                    <span>View only</span>
                    {item.updatedAt && (
                      <time dateTime={item.updatedAt}>
                        Modified {formatTime(item.updatedAt)}
                      </time>
                    )}
                  </div>
                  <div
                    className="hero-actions"
                    role="group"
                    aria-label={summaryName(item)}
                  >
                    <Link
                      className="button button--secondary"
                      to={"/share/" + encodeURIComponent(item.shareId)}
                    >
                      View Shared Sheet
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </dialog>
      {sharing && (
        <ShareDialog
          sheetId={sharing.id}
          accountId={accountId}
          title={summaryName(sharing)}
          onClose={() => setSharing(undefined)}
          onUpdated={(partial) =>
            library.update((list) =>
              list.map((item) =>
                item.id === sharing.id ? { ...item, ...partial } : item,
              ),
            )
          }
        />
      )}
      {deleting && (
        <ConfirmationDialog
          title="Delete Hero?"
          onCancel={() => setDeleting(undefined)}
          onConfirm={() => void remove(deleting)}
        >
          <p>
            Permanently delete <strong>{summaryName(deleting)}</strong> from
            your account? This can’t be undone.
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
