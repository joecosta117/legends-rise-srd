import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageFooter, PrintButton } from "../../components/Print";
import { PrintModifiers } from "../../components/Modifier/printContext";
import { StaticTooltips } from "../../components/ToolTip/labels";
import type { Adventure } from "../../content/adventures";
import "./print.scss";

interface Props {
  adventure: Adventure;
  sections: readonly { id: string; title: string; content: ReactNode }[];
}

const sizes = ["Letter", "A4"] as const;

export default function PrintableAdventure({ adventure, sections }: Props) {
  const [size, setSize] = useState<(typeof sizes)[number]>("Letter");
  // Browsers use the document title for the suggested PDF filename.
  useEffect(() => {
    const previous = document.title;
    document.title = adventure.title + " - Legends Rise";
    return () => {
      document.title = previous;
    };
  }, [adventure.title]);

  return (
    <main className="print-adventure" data-paper={size}>
      <style>{`@page { size: ${size} portrait; margin: 12mm; }`}</style>
      <PageFooter name={adventure.title} />
      <div className="adventure-print-tools">
        <Link
          className="button button--tertiary"
          to={"/adventures/" + adventure.id}
        >
          <ArrowLeft size={18} aria-hidden /> Back to Adventure
        </Link>
        <div role="group" aria-label="Paper size">
          {sizes.map((paper) => (
            <button
              key={paper}
              type="button"
              className={`button button--${paper === size ? "primary" : "secondary"}`}
              aria-pressed={paper === size}
              onClick={() => setSize(paper)}
            >
              {paper === "Letter" ? "US Letter" : paper}
            </button>
          ))}
        </div>
        <PrintButton />
        <p>
          Use portrait, 100% scale and default margins. Turn off browser headers
          and footers. Check page breaks in the print dialog.
        </p>
      </div>
      <PrintModifiers.Provider value={true}>
        <StaticTooltips.Provider value={true}>
          <article className="adventure-paper">
            <header>
              <div>
                Legends Rise <span>{adventure.designation}</span>
              </div>
              <h1>{adventure.title}</h1>
              <p>
                Level {adventure.level} · {adventure.party} ·{" "}
                {adventure.duration}
              </p>
            </header>
            {sections.map(({ id, title, content }) => (
              <section key={id} id={id}>
                <h2>{title}</h2>
                {content}
              </section>
            ))}
          </article>
        </StaticTooltips.Provider>
      </PrintModifiers.Provider>
    </main>
  );
}
