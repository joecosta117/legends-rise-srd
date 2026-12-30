import { Suspense, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { HeroDraft } from "../../character/drafts";
import ConfirmationDialog from "../../components/ConfirmationDialog";

async function loadAdvancement(draft: HeroDraft) {
  const [{ default: Dialog }, { preview }] = await Promise.all([
    import("./LevelUp"),
    import("./advancement"),
  ]);
  return { Dialog, change: await preview(draft) };
}

export default function IdentityActions({
  draft,
  saved,
  cloud = false,
  saving = false,
  save,
}: {
  draft: HeroDraft;
  saved: boolean;
  cloud?: boolean;
  saving?: boolean;
  save: (next: HeroDraft) => Promise<HeroDraft | undefined>;
}) {
  const navigate = useNavigate();
  const [preview, setPreview] =
    useState<Awaited<ReturnType<typeof loadAdvancement>>>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmLevel, setConfirmLevel] = useState(false);
  const active = useRef(true);
  const running = useRef(false);
  useEffect(
    () => () => {
      active.current = false;
    },
    [],
  );
  const editorFor = (id: string) =>
    "/hero-editor?hero=" + encodeURIComponent(id);

  async function run(task: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await task();
    } finally {
      running.current = false;
      if (active.current) setBusy(false);
    }
  }

  function openLevelPreview() {
    setFailed(false);
    void run(async () => {
      try {
        const next = await loadAdvancement(draft);
        if (active.current) setPreview(next);
      } catch {
        if (active.current) setFailed(true);
      }
    });
  }

  function editHero() {
    void run(async () => {
      const result = await save(draft);
      if (active.current && result) navigate(editorFor(result.id));
    });
  }

  function saveAndLevel() {
    setConfirmLevel(false);
    void run(async () => {
      const result = await save(draft);
      if (!active.current || !result) return;
      try {
        const next = await loadAdvancement(result);
        if (active.current) setPreview(next);
      } catch {
        if (active.current) setFailed(true);
      }
    });
  }

  return (
    <>
      {confirmLevel && (
        <ConfirmationDialog
          title="Save Unsaved Changes?"
          onCancel={() => setConfirmLevel(false)}
          onConfirm={saveAndLevel}
        >
          Leveling up will save your unsaved gameplay changes first.
        </ConfirmationDialog>
      )}
      <div className="identityActions">
        {saved ? (
          <Link className="button button--primary" to={editorFor(draft.id)}>
            Edit Hero
          </Link>
        ) : (
          <button
            className="button button--primary"
            disabled={busy || saving}
            onClick={editHero}
          >
            {busy ? "Saving…" : "Edit Hero"}
          </button>
        )}
        {draft.level < Number.MAX_SAFE_INTEGER && (
          <button
            className="button button--secondary"
            disabled={busy || saving}
            onClick={() => {
              if (cloud && !saved) {
                setConfirmLevel(true);
                return;
              }
              openLevelPreview();
            }}
          >
            Level Up
          </button>
        )}
        {draft.sheet && (
          <Link
            className="button button--secondary"
            target="_blank"
            rel="noopener"
            to={
              "/printable-character-sheets?hero=" + encodeURIComponent(draft.id)
            }
          >
            Print Character Sheet
          </Link>
        )}
        {failed && (
          <span role="alert">Couldn’t preview advancement. Try again.</span>
        )}
      </div>
      {preview && preview.change.draft === draft && (
        <Suspense fallback={<p role="status">Loading advancement…</p>}>
          <preview.Dialog
            change={preview.change}
            cancel={() => setPreview(undefined)}
            confirm={(advancement) => {
              const updated = preview.change.updated;
              setPreview(undefined);
              void run(async () => {
                const result = await save(updated);
                if (active.current && result)
                  navigate(editorFor(result.id), { state: { advancement } });
              });
            }}
          />
        </Suspense>
      )}
    </>
  );
}
