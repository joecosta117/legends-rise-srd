import { Upload } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  decodePortrait,
  PortraitError,
  processPortrait,
} from "../../character/portraitUpload";
import HeroPortrait from "../../components/HeroPortrait";
import AdjustPortrait from "./AdjustPortrait";

export default function PortraitEditor({
  value,
  disabled,
  change,
}: {
  value?: string;
  disabled: boolean;
  change: (portrait?: string) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const pending = useRef<AbortController | undefined>(undefined);
  const [source, setSource] = useState<ImageBitmap>();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  // Name edits and manual saves during decoding must keep their latest draft
  // and save baseline. A different hero gets a separate, keyed editor.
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
        const portrait = await processPortrait(input, request.signal);
        if (!request.signal.aborted) commit.current(portrait);
      }
    } catch (error) {
      if (!request.signal.aborted)
        setError(
          error instanceof PortraitError
            ? error.message
            : "Couldn’t process this image. Try another JPEG, PNG or WebP file.",
        );
    } finally {
      if (!request.signal.aborted) setProcessing(false);
    }
  }

  return (
    <div className="portrait-editor" role="group" aria-label="Portrait">
      {source && !disabled && (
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
        <HeroPortrait value={value} preview />
      </div>
      <div>
        <span className="field-label">Portrait (optional)</span>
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
            {value ? "Replace" : "Upload Portrait"}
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
          {value && (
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
      </div>
      <small id="portrait-guide">
        Static JPEG, PNG or WebP up to 12 MiB, 25 megapixels and 8,192 pixels
        per side. Stored with your hero and included in JSON backups.
      </small>
      <small role="status">{processing && "Processing portrait…"}</small>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
