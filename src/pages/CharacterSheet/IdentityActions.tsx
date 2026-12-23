import { Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { HeroDraft } from "../../character/drafts";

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
  save,
}: {
  draft: HeroDraft;
  saved: boolean;
  save: (next: HeroDraft) => HeroDraft | undefined;
}) {
  const navigate = useNavigate();
  const [preview, setPreview] =
    useState<Awaited<ReturnType<typeof loadAdvancement>>>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const editor = "/hero-editor?hero=" + encodeURIComponent(draft.id);
  return (
    <>
      <div className="identityActions">
        {saved ? (
          <Link className="button button--primary" to={editor}>
            Edit Hero
          </Link>
        ) : (
          <button
            className="button button--primary"
            onClick={() => {
              if (save(draft)) navigate(editor);
            }}
          >
            Edit Hero
          </button>
        )}
        {draft.level < Number.MAX_SAFE_INTEGER && (
          <button
            className="button button--secondary"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setFailed(false);
              try {
                setPreview(await loadAdvancement(draft));
              } catch {
                setFailed(true);
              } finally {
                setLoading(false);
              }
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
              setPreview(undefined);
              if (save(preview.change.updated))
                navigate(editor, { state: { advancement } });
            }}
          />
        </Suspense>
      )}
    </>
  );
}
