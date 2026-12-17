import "./index.scss";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Dices,
  Feather,
  Map,
  ShieldPlus,
  Sparkles,
  Swords,
  Target,
  WandSparkles,
} from "lucide-react";
import arcanist from "../../assets/homepage/arcanist.jpg";
import rogue from "../../assets/homepage/rogue.jpg";
import swordmage from "../../assets/homepage/swordmage.jpg";
import furyspawn from "../../assets/homepage/furyspawn.jpg";
import paladin from "../../assets/homepage/paladin.jpg";

const classes = [
  ["Arcanist", arcanist],
  ["Rogue", rogue],
  ["Swordmage", swordmage],
  ["Furyspawn", furyspawn],
  ["Paladin", paladin],
] as const;

const features = [
  [
    Sparkles,
    "Deep Character Customization",
    "Combine ancestries, classes, subclasses, fighting styles, magic traditions, and talents to create a hero that feels uniquely yours.",
  ],
  [
    Target,
    "Tactical, Cinematic Combat",
    "Fight across dynamic zones, make meaningful tactical decisions, and unleash powerful abilities without counting squares.",
  ],
  [
    WandSparkles,
    "Distinctive Magic",
    "Discover diverse magical traditions that shape how your hero casts spells, fights, and interacts with the world.",
  ],
  [
    Swords,
    "Exciting Martial Heroes",
    "Master fighting styles and powerful techniques that make martial heroes every bit as exciting to play as spellcasters.",
  ],
  [
    Dices,
    "Streamlined Mechanics",
    "Resolve attacks with a single roll, keeping combat moving while preserving meaningful choices and dramatic outcomes.",
  ],
  [
    Feather,
    "Narrative Freedom",
    "Tell cinematic stories with flexible narrative mechanics and tools that help game masters focus on the adventure.",
  ],
] as const;

const paths = [
  {
    to: "/hero-creation-steps",
    label: "Create a Hero",
    title: "Create Your Hero",
    icon: ShieldPlus,
    description:
      "Discover ancestries, explore classes, and build the hero you want to play.",
  },
  {
    to: "/rules",
    label: "Explore the Rules",
    title: "Learn the Game",
    icon: BookOpen,
    description:
      "Explore the core mechanics, combat rules, magic, and everything you need to begin playing.",
  },
  {
    to: "/gm-advice",
    label: "Run the Game",
    title: "Run the Game",
    icon: Map,
    description:
      "Build encounters, discover monsters and hazards, and find tools for running memorable adventures.",
  },
];

export default function HomePage() {
  return (
    <main className="homepage">
      <header className="home-hero">
        <h1>LEGENDS RISE</h1>
        <em>Forge your hero. Become a legend.</em>
        <p>
          A heroic fantasy tabletop roleplaying game that combines deep
          character customization, cinematic storytelling, and tactical combat
          without unnecessary complexity.
        </p>
        <div className="home-actions">
          {paths.map(({ to, label }, i) => (
            <Link
              key={to}
              to={to}
              className={`button button--${i === 0 ? "primary" : "secondary"}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </header>
      <nav aria-label="Featured classes">
        <div className="portraits">
          {classes.map(([name, art]) => (
            <Link key={name} to={`/classes/${name.toLowerCase()}`}>
              <img src={art} alt="" />
              <span>{name}</span>
            </Link>
          ))}
        </div>
        <Link className="all-classes" to="/classes">
          Explore All 15 Classes <ArrowRight size={18} aria-hidden />
        </Link>
      </nav>
      <section>
        <h2>What Makes Legends Rise Different?</h2>
        <div className="home-grid">
          {features.map(([Icon, title, description]) => (
            <article key={title}>
              <Icon aria-hidden />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Start Your Adventure</h2>
        <div className="home-grid adventures">
          {paths.map(({ to, title, icon: Icon, description }) => (
            <Link key={to} to={to}>
              <Icon aria-hidden />
              <ArrowRight aria-hidden size={20} />
              <h3>{title}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="philosophy">
        <h2>Built for Heroic Fantasy</h2>
        <p>
          Legends Rise embraces powerful heroes, dangerous monsters, spectacular
          magic, and cinematic adventures. Its rules balance tactical depth with
          narrative freedom, focusing on exciting decisions rather than
          simulation or bookkeeping.
        </p>
        <ul>
          {["High Fantasy", "Heroic", "Tactical", "Cinematic", "Legendary"].map(
            (word) => (
              <li key={word}>{word}</li>
            ),
          )}
        </ul>
      </section>
      <footer>
        An independently designed tabletop RPG by Joe Costa.
        <br />
        Original character artwork by Joe Costa.
      </footer>
    </main>
  );
}
