import { PrintModifiers } from "../../components/Modifier/printContext";
import { lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSheetSession } from "../../character/sheetSession";
import { Core, BlankReference, PrintButton } from "./Paper";
import "./print.scss";

const BasicCombat = lazy(() => import("./BasicCombat"));
const Populated = lazy(() => import("./Populated"));
const pages = [
  ["", "Blank Character Sheet"],
  ["abilities", "Ability Reference"],
  ["companion", "Companion"],
  ["combat", "Basic Combat Reference"],
];

export default function PrintableSheets() {
  const [params] = useSearchParams();
  const session = useSheetSession();
  const saved = params.get("hero");
  const id = saved ?? params.get("pregen");
  const pregenerated = saved === null && id !== null;
  const page = pages.find(([key]) => key === params.get("page"))?.[0] ?? "";
  const mode = session.mode === "cloud" ? "cloud" : "local";
  const waiting =
    !pregenerated &&
    id !== null &&
    (session.status === "pending" || !session.ready);
  return (
    <main className="print-sheets">
      <style>{"@page { size: portrait; margin: 12mm; }"}</style>
      <h1>Printable Character Sheets</h1>
      {pregenerated ? (
        <p>
          Print without saving a copy, or return to{" "}
          <Link
            className="internal-link"
            to={"/pregenerated-heroes#" + encodeURIComponent(id)}
          >
            Pregenerated Heroes
          </Link>
          .
        </p>
      ) : (
        <p>
          Choose a standalone page below, or open a hero’s{" "}
          <Link
            className="internal-link"
            to={
              id !== null
                ? "/character-sheet?hero=" + encodeURIComponent(id)
                : "/hero-editor"
            }
          >
            {id !== null ? "character sheet" : "sheet from the Hero Editor"}
          </Link>{" "}
          and choose Print Character Sheet.
        </p>
      )}
      <nav aria-label="Printable pages">
        {pages.map(([key, label]) => {
          const selected = id === null && page === key;
          return (
            <Link
              key={key}
              aria-current={selected ? "page" : undefined}
              className={
                selected ? "button button--primary" : "button button--secondary"
              }
              to={key ? "?page=" + key : "/printable-character-sheets"}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <p>
        Use Letter or A4, portrait, 100% scale and default margins. Turn off
        browser headers and footers. Check page breaks in the print dialog.
      </p>
      <PrintModifiers.Provider value={true}>
        <Suspense fallback={<p role="status">Preparing sheet…</p>}>
          {id !== null ? (
            waiting ? (
              <p role="status">Preparing sheet…</p>
            ) : (
              <Populated
                key={(pregenerated ? "pregen:" : mode + ":") + id}
                id={id}
                mode={pregenerated ? "local" : mode}
                pregenerated={pregenerated}
              />
            )
          ) : page === "combat" ? (
            <BasicCombat />
          ) : (
            <>
              <PrintButton />
              {page ? (
                <BlankReference companion={page === "companion"} />
              ) : (
                <Core />
              )}
            </>
          )}
        </Suspense>
      </PrintModifiers.Provider>
    </main>
  );
}
