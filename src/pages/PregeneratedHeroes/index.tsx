import { lazy, Suspense, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BowArrow,
  ShieldCheck,
  ShieldPlus,
  Sword,
  Swords,
  WandSparkles,
} from "lucide-react";
import { pregeneratedHeroes } from "../../character/pregeneratedHeroes";
import { displayName } from "../../content/classStats";
import "./index.scss";

const HeroPanel = lazy(() => import("./HeroPanel"));
const path = "/pregenerated-heroes";
type Hero = (typeof pregeneratedHeroes)[number];

const icons = {
  "class.warrior": Swords,
  "class.cleric": ShieldPlus,
  "class.paladin": ShieldCheck,
  "class.arcanist": WandSparkles,
  "class.rogue": Sword,
  "class.ranger": BowArrow,
};

function Identity({ hero, details }: { hero: Hero; details?: boolean }) {
  const { ancestry, build } = hero;
  const Icon = icons[build.classId];
  return (
    <div className="pregen-identity">
      <strong>
        <Icon size={22} aria-hidden />
        {displayName(build.classId)}
      </strong>
      <span>{displayName(build.subclassId)}</span>
      <span>
        {details && hero.gender + " "}
        {"elven" in ancestry ? ancestry.elven : displayName(ancestry.primary)}
      </span>
    </div>
  );
}

function Details({ hero }: { hero: Hero }) {
  return (
    <article className="pregen-details">
      <Link to={path} className="button button--tertiary">
        <ArrowLeft size={18} aria-hidden /> Pregenerated Heroes
      </Link>
      <h1 id={hero.id} tabIndex={-1}>
        {hero.name}
      </h1>
      <div className="pregen-columns">
        <div>
          <Identity hero={hero} details />
          <p className="pregen-title">{hero.title}</p>
          <h2>Backstory</h2>
          <p>{hero.backstory}</p>
          <h2>Personality</h2>
          <p>{hero.personality}</p>
          <h2>Experiences</h2>
          <ul>
            {hero.experiences.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          <h2>Roleplaying Inspiration</h2>
          <p>{hero.roleplaying}</p>
        </div>
        <section className="pregen-panel">
          <h2>Playstyle</h2>
          <p>{hero.playstyle}</p>
          <Suspense fallback={<p role="status">Preparing hero…</p>}>
            <HeroPanel id={hero.id} />
          </Suspense>
        </section>
      </div>
    </article>
  );
}

export default function PregeneratedHeroes() {
  const { hash } = useLocation();
  const selected = pregeneratedHeroes.find((hero) => hero.id === hash.slice(1));
  const last = useRef<Hero["id"]>(undefined);
  useEffect(() => {
    if (selected) {
      last.current = selected.id;
      document.getElementById(selected.id)?.focus({ preventScroll: true });
    } else if (last.current) {
      // Restore the card after the route's scroll reset, including on Back.
      const link = document.getElementById(last.current);
      const frame = requestAnimationFrame(() => link?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [selected]);

  return (
    <main className="pregen">
      {selected ? (
        <Details key={selected.id} hero={selected} />
      ) : (
        <>
          <h1>Pregenerated Heroes</h1>
          {hash && (
            <p role="alert">That hero is unavailable. Choose a hero below.</p>
          )}
          <p>
            Ready to begin your adventure? Choose one of these six complete
            level 1 heroes and start playing.
          </p>
          <div className="pregen-grid">
            {pregeneratedHeroes.map((hero) => (
              <article key={hero.id}>
                <Identity hero={hero} />
                <h2>{hero.name}</h2>
                <p className="pregen-title">{hero.title}</p>
                <Link
                  id={hero.id}
                  to={"#" + hero.id}
                  aria-label={"View Hero – " + hero.name}
                  className="button button--secondary"
                >
                  View Hero <ArrowRight size={17} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
