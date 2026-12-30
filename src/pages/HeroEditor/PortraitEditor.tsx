import { Upload } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  decodePortrait,
  PortraitError,
  processPortraitBlob,
} from "../../character/portraitUpload";
import { maxArtBytes } from "../../character/portrait";
import { ApiError, uploadSheetPortrait } from "../../character/api";
import HeroPortrait from "../../components/HeroPortrait";
import AdjustPortrait from "./AdjustPortrait";

function uploadError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return "Your session expired. Sign in again to upload a portrait.";
    if (error.status === 413)
      return "Couldn’t fit this portrait into 150 KiB. Choose a simpler image.";
  }
  return "Couldn’t upload this portrait. Check your connection and try again.";
}

export default function PortraitEditor({
  value,
  sheetId,
  accountId,
  signedIn,
  disabled,
  change,
}: {
  value?: string;
  sheetId: string;
  accountId?: string;
  signedIn: boolean;
  disabled: boolean;
  change: (portrait?: string) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const pending = useRef<AbortController | undefined>(undefined);
  const [source, setSource] = useState<ImageBitmap>();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const portrait = signedIn ? value : undefined;
  // Edits and manual saves during decoding must keep their latest draft and
  // save baseline. A different hero gets a separate, keyed editor.
  const commit = useRef(change);
  useLayoutEffect(() => {
    commit.current = change;
  }, [change]);
  useLayoutEffect(() => {
    if (disabled) {
      setProcessing(false);
      setSource(undefined);
    }
    return () => pending.current?.abort();
  }, [disabled]);

  function cancel() {
    pending.current?.abort();
    setSource(undefined);
    setProcessing(false);
    setError("");
  }

  async function process(input: File | HTMLCanvasElement) {
    // The decode request owns the full bitmap until the dialog is dismissed
    // or hands off a freshly rendered square for encoding.
    cancel();
    const request = new AbortController();
    pending.current = request;
    setProcessing(true);
    try {
      if (input instanceof File) {
        const bitmap = await decodePortrait(input, request.signal);
        if (!request.signal.aborted) setSource(bitmap);
      } else {
        if (!signedIn || !accountId) return;
        const blob = await processPortraitBlob(input, request.signal);
        if (blob.size > maxArtBytes)
          throw new PortraitError(
            "Couldn’t fit this portrait into 150 KiB. Choose a simpler image.",
          );
        const { portrait: token } = await uploadSheetPortrait(
          sheetId,
          blob,
          accountId,
        );
        if (!request.signal.aborted) commit.current(token);
      }
    } catch (reason) {
      if (!request.signal.aborted)
        setError(
          reason instanceof PortraitError
            ? reason.message
            : reason instanceof ApiError
              ? uploadError(reason)
              : "Couldn’t process this image. Try another JPEG, PNG or WebP file.",
        );
    } finally {
      if (!request.signal.aborted) setProcessing(false);
    }
  }

  return (
    <div className="portrait-editor" role="group" aria-label="Portrait">
      {source && !disabled && signedIn && (
        <AdjustPortrait
          source={source}
          cancel={cancel}
          confirm={process}
          fail={() => {
            cancel();
            setError("Couldn’t prepare this portrait. Try another image.");
          }}
        />
      )}
      <div className="preview">
        <HeroPortrait value={portrait} sheetId={sheetId} preview />
      </div>
      <div>
        <span className="field-label">Portrait (optional)</span>
        {signedIn ? (
          <div className="actions">
            <button
              ref={choose}
              type="button"
              className="button button--secondary"
              disabled={disabled}
              aria-haspopup="dialog"
              aria-describedby="portrait-guide"
              onClick={() => file.current?.click()}
            >
              <Upload size={17} aria-hidden />
              {portrait ? "Replace" : "Upload Portrait"}
            </button>
            <input
              hidden
              disabled={disabled}
              ref={file}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const selected = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (selected) void process(selected);
              }}
            />
            {portrait && (
              <button
                type="button"
                className="button button--tertiary"
                disabled={disabled}
                onClick={() => {
                  cancel();
                  change();
                  choose.current?.focus();
                }}
              >
                Remove
              </button>
            )}
          </div>
        ) : (
          <small className="portrait-sign-in">
            Sign in to add a portrait to your hero.
          </small>
        )}
      </div>
      {signedIn && (
        <small id="portrait-guide">
          Static JPEG, PNG or WebP up to 12 MiB, 25 megapixels and 8,192 pixels
          per side. Uploaded to your account when you confirm.
        </small>
      )}
      <small role="status">{processing && "Processing portrait…"}</small>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
