import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSharedSheet } from "../../character/api";
import { signInWithGoogle } from "../../character/authClient";
import { useSheetSession } from "../../character/sheetSession";
import { ReadOnlySheet } from "../CharacterSheet";
import "./index.scss";

type SharedData = Awaited<ReturnType<typeof getSharedSheet>>;

type SharedState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; data: SharedData };

export default function SharedSheet() {
  const { shareId } = useParams<{ shareId: string }>();
  const session = useSheetSession();
  const [state, setState] = useState<SharedState>({ status: "loading" });
  const [signingIn, setSigningIn] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
  const waiting = session.status === "pending" || !session.ready;

  useEffect(() => {
    if (waiting) return;
    if (!shareId) {
      setState({ status: "unavailable" });
      return;
    }
    let cancelled = false;
    setState({ status: "loading" });
    getSharedSheet(shareId).then(
      (data) => {
        if (!cancelled) setState({ status: "ready", data });
      },
      () => {
        if (!cancelled) setState({ status: "unavailable" });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [shareId, waiting]);

  if (waiting || state.status === "loading")
    return (
      <main className="sheet">
        <p role="status">Loading sheet…</p>
      </main>
    );

  if (state.status === "unavailable")
    return (
      <main className="sheet shared-sheet">
        <h1>Sheet not available</h1>
        <p>
          This sheet isn’t available. If a friend shared it with you, sign in
          with the email they added.
        </p>
        <div className="shared-sheet__actions">
          {session.status === "signedOut" && (
            <button
              className="button button--secondary"
              disabled={signingIn}
              onClick={async () => {
                setSigningIn(true);
                setSignInFailed(false);
                try {
                  await signInWithGoogle(window.location.pathname);
                } catch {
                  setSignInFailed(true);
                  setSigningIn(false);
                }
              }}
            >
              Sign In
            </button>
          )}
          <Link className="button button--tertiary" to="/">
            Home
          </Link>
          <Link className="button button--tertiary" to="/hero-editor">
            Hero Editor
          </Link>
        </div>
        {signInFailed && (
          <p role="alert">Couldn’t start sign-in. Try again.</p>
        )}
      </main>
    );

  const { data } = state;
  const resolvedShareId = data.shareId || shareId || "";
  return (
    <>
      {data.canEdit && (
        <div className="shared-sheet__bar">
          <Link
            className="button button--primary"
            to={"/character-sheet?hero=" + encodeURIComponent(data.sheet.id)}
          >
            Edit Hero
          </Link>
        </div>
      )}
      <ReadOnlySheet draft={data.sheet} shareId={resolvedShareId} />
    </>
  );
}
