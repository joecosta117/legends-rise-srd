import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, RotateCw, X } from "lucide-react";
import {
  ApiError,
  getSheetAccess,
  inviteSheetEmail,
  revokeSheetEmail,
  setSheetAccess,
  type AccessUpdate,
  type SheetAccess,
  type SheetSummary,
} from "../../character/api";
import "./share.scss";

type Props = {
  sheetId: string;
  accountId: string;
  title: string;
  onClose: () => void;
  onUpdated?: (summary: Partial<SheetSummary>) => void;
};

function shareErrorMessage(reason: unknown): string {
  if (reason instanceof ApiError) {
    if (reason.status === 401)
      return "Your session expired. Sign in again and retry.";
    if (reason.status === 400)
      return "Check the email address and try again.";
    if (reason.status === 429)
      return "Too many requests. Wait a moment and try again.";
  }
  return "Couldn’t update sharing. Check your connection and try again.";
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export default function ShareDialog({
  sheetId,
  accountId,
  title,
  onClose,
  onUpdated,
}: Props) {
  const headingId = useId();
  const linkId = useId();
  const inviteId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const [access, setAccess] = useState<SheetAccess>();
  const [inviteEmail, setInviteEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    dismiss.current?.focus();
    return () => modal.close();
  }, []);

  useEffect(() => {
    let cancelled = false;
    getSheetAccess(sheetId).then(
      (next) => {
        if (cancelled) return;
        setAccess(next);
        setLoading(false);
      },
      () => {
        if (cancelled) return;
        setError(
          "Couldn’t load sharing settings. Check your connection and try again.",
        );
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [sheetId]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(
      () => setCopyState("idle"),
      copyState === "copied" ? 2500 : 4000,
    );
    return () => window.clearTimeout(timer);
  }, [copyState]);

  function applyAccess(next: SheetAccess) {
    setAccess(next);
    onUpdated?.({ shareId: next.shareId, public: next.public });
  }

  async function update(change: AccessUpdate, key: string, message: string) {
    if (busy) return;
    setBusy(key);
    setError("");
    setStatus("");
    try {
      const next = await setSheetAccess(sheetId, change, accountId);
      applyAccess(next);
      setStatus(message);
    } catch (reason) {
      setError(shareErrorMessage(reason));
    } finally {
      setBusy(undefined);
    }
  }

  async function invite() {
    if (busy) return;
    const email = normalizeEmail(inviteEmail);
    if (!email) {
      setError("Enter an email address to invite.");
      return;
    }
    setBusy("invite");
    setError("");
    setStatus("");
    try {
      const next = await inviteSheetEmail(sheetId, email, accountId);
      if (next) applyAccess(next);
      else
        setAccess((current) =>
          current
            ? { ...current, invites: [...new Set([...current.invites, email])] }
            : current,
        );
      setInviteEmail("");
      setStatus("Invited " + email + ".");
    } catch (reason) {
      setError(shareErrorMessage(reason));
    } finally {
      setBusy(undefined);
    }
  }

  async function revoke(email: string) {
    if (busy) return;
    setBusy("revoke:" + email);
    setError("");
    setStatus("");
    try {
      const next = await revokeSheetEmail(sheetId, email, accountId);
      if (next) applyAccess(next);
      else
        setAccess((current) =>
          current
            ? {
                ...current,
                invites: current.invites.filter((item) => item !== email),
                grants: current.grants.filter(
                  (item) => normalizeEmail(item.email) !== normalizeEmail(email),
                ),
              }
            : current,
        );
      setStatus("Revoked access for " + email + ".");
    } catch (reason) {
      setError(shareErrorMessage(reason));
    } finally {
      setBusy(undefined);
    }
  }

  async function copyLink() {
    if (!access) return;
    const link = `${window.location.origin}/share/${access.shareId}`;
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(link);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  const link = access
    ? `${window.location.origin}/share/${access.shareId}`
    : "";

  return createPortal(
    <dialog
      className="share-dialog"
      ref={dialog}
      aria-labelledby={headingId}
      aria-busy={busy !== undefined || loading}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key !== "Tab") return;
        const focusable = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (!focusable.length) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          event.target === event.currentTarget ||
          (event.shiftKey ? event.target === first : event.target === last)
        ) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
    >
      <header>
        <h2 id={headingId}>Share Hero</h2>
        <button
          type="button"
          className="button button--tertiary"
          ref={dismiss}
          aria-label="Close"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </header>
      <p className="share-title">{title}</p>
      {error && <p role="alert">{error}</p>}
      <div role="status">{status}</div>
      {loading ? (
        <p role="status">Loading sharing settings…</p>
      ) : access ? (
        <>
          <p>
            People you invite can view this hero after signing in with their
            email. Only you can edit it.
          </p>
          <section aria-labelledby={linkId}>
            <h3 id={linkId}>Share Link</h3>
            <div className="share-link">
              <input
                className="field-control"
                readOnly
                value={link}
                aria-label="Share link"
                onFocus={(event) => event.currentTarget.select()}
              />
              <button
                type="button"
                className="button button--secondary"
                onClick={() => void copyLink()}
              >
                {copyState === "copied" ? (
                  <Check size={15} aria-hidden />
                ) : (
                  <Copy size={15} aria-hidden />
                )}
                Copy Link
              </button>
            </div>
            <p className="share-copy-status" role="status">
              {copyState === "copied"
                ? "Link copied."
                : copyState === "failed"
                  ? "Couldn’t copy the link. Select it and copy manually."
                  : ""}
            </p>
            <button
              type="button"
              className="button button--secondary"
              disabled={busy !== undefined}
              onClick={() =>
                void update(
                  { rotateShareLink: true },
                  "rotate",
                  "Share link reset. The old link no longer works.",
                )
              }
            >
              <RotateCw size={15} aria-hidden />
              Reset Link
            </button>
          </section>
          <section>
            <label className="share-toggle">
              <input
                type="checkbox"
                checked={access.public}
                disabled={busy !== undefined}
                onChange={(event) =>
                  void update(
                    { public: event.currentTarget.checked },
                    "public",
                    event.currentTarget.checked
                      ? "Anyone with the link can view this hero."
                      : "The share link is private again.",
                  )
                }
              />
              <span>Anyone with the link can view</span>
            </label>
            {access.public ? (
              <p className="share-warning" role="alert">
                Warning: anyone with the public link can view the saved sheet
                without signing in. Backstory, campaign notes, planning notes and
                adjustment notes are hidden. Only share the link with people you
                trust.
              </p>
            ) : (
              <p className="share-help">
                The link is private. Only people you invite can view this hero.
              </p>
            )}
          </section>
          <section aria-labelledby={inviteId}>
            <h3 id={inviteId}>Invited People</h3>
            {!access.invites.length && !access.grants.length ? (
              <p>No one has been invited yet.</p>
            ) : (
              <ul className="share-people">
                {access.invites.map((email) => (
                  <li key={"invite:" + email}>
                    <span>{email}</span>
                    <span className="share-pending">Pending</span>
                    <button
                      type="button"
                      className="button button--tertiary"
                      disabled={busy !== undefined}
                      onClick={() => void revoke(email)}
                    >
                      Revoke
                    </button>
                  </li>
                ))}
                {access.grants.map((grant) => (
                  <li key={"grant:" + grant.userId}>
                    <span>{grant.email}</span>
                    <button
                      type="button"
                      className="button button--tertiary"
                      disabled={busy !== undefined}
                      onClick={() => void revoke(grant.email)}
                    >
                      Revoke
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="share-invite-form"
              onSubmit={(event) => {
                event.preventDefault();
                void invite();
              }}
            >
              <label className="field-label" htmlFor={inviteId + "-email"}>
                Invite Email
              </label>
              <div className="share-link">
                <input
                  id={inviteId + "-email"}
                  className="field-control"
                  type="email"
                  autoComplete="off"
                  value={inviteEmail}
                  disabled={busy !== undefined}
                  onChange={(event) => setInviteEmail(event.currentTarget.value)}
                />
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={busy !== undefined}
                >
                  Invite
                </button>
              </div>
            </form>
            <p className="share-help">
              They can view it after signing in with this email.
            </p>
          </section>
        </>
      ) : null}
    </dialog>,
    document.body,
  );
}
