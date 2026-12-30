import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { getSheetAccess, uploadArt } from "../../character/api";
import { downsamplePortrait, portraitUrl } from "../../character/portrait";
import { useSheetSession } from "../../character/sheetSession";
import "./index.scss";

export default function PortraitEditor({
  portrait,
  sheetId,
  onChange,
}: {
  portrait?: string;
  sheetId: string;
  onChange: (portrait: string | undefined) => void;
}) {
  const session = useSheetSession();
  const signedIn = session.status === "signedIn";
  const [shareId, setShareId] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!signedIn) {
      setShareId(undefined);
      return;
    }
    let cancelled = false;
    setShareId(undefined);
    getSheetAccess(sheetId).then(
      (access) => {
        if (!cancelled) setShareId(access.shareId);
      },
      () => {
        // Upload still works without a share link; only the preview is omitted.
      },
    );
    return () => {
      cancelled = true;
    };
  }, [signedIn, sheetId]);

  if (!signedIn) return null;

  const preview = portraitUrl(portrait, shareId);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setFailed(false);
    setBusy(true);
    try {
      const blob = await downsamplePortrait(file);
      const result = await uploadArt(sheetId, blob);
      onChange(result.portrait);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portrait-editor" aria-busy={busy}>
      {preview && <img className="portrait" src={preview} alt="Current portrait" />}
      <div className="portrait-editor__actions">
        <input
          hidden
          ref={fileInput}
          type="file"
          accept="image/*"
          onChange={choose}
        />
        <button
          type="button"
          className="button button--secondary"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
        >
          <Upload size={17} aria-hidden />
          Upload Portrait
        </button>
        {portrait && (
          <button
            type="button"
            className="button button--tertiary"
            disabled={busy}
            onClick={() => onChange(undefined)}
          >
            Remove Portrait
          </button>
        )}
        {busy && <span role="status">Uploading portrait…</span>}
      </div>
      {failed && (
        <p role="alert">
          Couldn’t upload this portrait. Choose a smaller image and try again.
        </p>
      )}
    </div>
  );
}
