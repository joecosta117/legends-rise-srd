import { Suspense, use, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import type { PregeneratedHeroId } from "../../character/pregeneratedHeroes";
import { createPregeneratedHero } from "../../character/createPregeneratedHero";
import type { HeroDraft } from "../../character/drafts";
import { download } from "../../character/download";
import { resolveHero } from "../../character/resolve";
import { useSheetSession } from "../../character/sheetSession";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";

async function summary(id: PregeneratedHeroId) {
  const { hero, missing } = await resolveHero(await createPregeneratedHero(id));
  if (!hero || missing.length) throw new Error("Incomplete hero");
  const { progression, resources, statistics } = hero;
  return {
    Level: progression.level,
    HP: resources.maxHP,
    Guard: statistics.guard,
    Spirit: statistics.spirit,
    Recoveries: resources.recoveries,
    ...(resources.mana !== undefined && { Mana: resources.mana }),
  };
}

export default function HeroPanel({ id }: { id: PregeneratedHeroId }) {
  const session = useSheetSession();
  const [pending] = useState(() => summary(id));
  if (session.status === "pending")
    return <p role="status">Preparing hero…</p>;
  const user = session.user;
  if (session.mode === "cloud" && !user)
    return <p role="status">Preparing hero…</p>;
  const cloud = session.mode === "cloud";
  const accountId = cloud && user ? user.id : undefined;
  return (
    <Suspense fallback={<p role="status">Preparing hero…</p>}>
      <Actions
        key={(cloud ? "cloud:" + accountId : "local") + ":" + id}
        id={id}
        pending={pending}
        cloud={cloud}
        accountId={accountId}
      />
    </Suspense>
  );
}

function Actions({
  id,
  pending,
  cloud,
  accountId,
}: {
  id: PregeneratedHeroId;
  pending: ReturnType<typeof summary>;
  cloud: boolean;
  accountId?: string;
}) {
  const stats = use(pending);
  const navigate = useNavigate();
  const storage = useHeroSave(accountId);
  const [unsaved, setUnsaved] = useState<HeroDraft>();
  const [creating, setCreating] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = useRef(false);
  useLayoutEffect(
    () => () => {
      active.current = false;
    },
    [],
  );

  async function play() {
    if (active.current) return;
    active.current = true;
    setCreating(true);
    setFailed(false);
    let draft: HeroDraft;
    try {
      draft = unsaved ?? (await createPregeneratedHero(id));
    } catch {
      setFailed(true);
      setCreating(false);
      active.current = false;
      return;
    }
    // The player may have opened another hero during creation.
    if (!active.current) return;
    const saved = await storage.save(draft, undefined);
    if (!active.current) return;
    if (saved) {
      navigate("/character-sheet?hero=" + encodeURIComponent(saved.id));
      return;
    }
    setUnsaved(draft);
    setCreating(false);
    active.current = false;
  }

  const saving = creating || storage.status === "saving";
  return (
    <>
      <dl>
        {Object.entries(stats).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        Play Hero saves your own editable copy{" "}
        {cloud ? "to your account" : "in this browser"}. You can print without
        saving.
      </p>
      {failed && (
        <p role="alert">
          Couldn’t create this hero. Check your connection and try Play Hero
          again.
        </p>
      )}
      {storage.error && <p role="alert">{storage.error}</p>}
      <button
        type="button"
        className="button button--primary"
        onClick={() => void play()}
        disabled={saving}
      >
        {saving ? "Saving…" : unsaved || storage.status === "failed" ? "Retry Save" : "Play Hero"}
      </button>
      {unsaved && (
        <button
          type="button"
          className="button button--secondary"
          onClick={() => download(unsaved)}
        >
          Export JSON
        </button>
      )}
      <Link
        className="button button--secondary"
        to={"/printable-character-sheets?pregen=" + id}
      >
        <Printer size={18} aria-hidden /> Print Character Sheet
      </Link>
    </>
  );
}
