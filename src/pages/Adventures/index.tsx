import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { adventures } from "../../content/adventures";
import { AdventureFacts } from "./AdventureFacts";

export default function Adventures() {
  return (
    <main className="adventures">
      <h1>Adventures</h1>
      <div className="adventure-library">
        {adventures.map((adventure) => (
          <article key={adventure.id}>
            <h2>{adventure.title}</h2>
            <AdventureFacts adventure={adventure} />
            <p>{adventure.description}</p>
            <Link
              className="button button--secondary"
              to={"/adventures/" + adventure.id}
              aria-label={"View Adventure – " + adventure.title}
            >
              View Adventure <ArrowRight size={17} aria-hidden />
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
