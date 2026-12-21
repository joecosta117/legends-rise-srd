import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Ancestry } from "./types";

export const gnome = {
  id: "ancestry.gnome",
  anchor: "gnome",
  name: "Gnome",
  description: (
    <p>
      Gnomes originated from the magical green realm, and still retain fae magic
      as well as a supernatural drive for whimsy and novelty.
    </p>
  ),
  size: "Small",
  traits: [
    {
      id: "ancestry.gnome.faerie-trickery",
      benefit: { tradition: "illusion" },
      slot: "secondary",
      name: "Faerie Trickery",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#illusion">
            illusion tradition
          </Link>
          .
        </p>
      ),
    },
    {
      id: "ancestry.gnome.chaotic-whimsy",
      slot: "primary",
      name: "Chaotic Whimsy",
      body: (
        <>
          <p>
            At the start of an encounter, you can choose to roll a d6 for one of
            the following effects:
          </p>
          <ul>
            <li>
              <span>
                <b>1:</b> You immediately teleport up to 1 zone away.
              </span>
            </li>
            <li>
              <span>
                <b>2:</b> Your speeds increase by 1 (scene ends).
              </span>
            </li>
            <li>
              <span>
                <b>3:</b> You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your proficiency bonus (scene ends).
              </span>
            </li>
            <li>
              <span>
                <b>4:</b> You gain <Modifier type="f" count="1" /> to your first
                roll in this scene.
              </span>
            </li>
            <li>
              <span>
                <b>5:</b> Your size shrinks to tiny or grows to large (your
                choice) for the scene.
              </span>
            </li>
            <li>
              <span>
                <b>6:</b> You become invisible until after you use an action or
                the scene ends.
              </span>
            </li>
          </ul>
        </>
      ),
    },
  ],
} as const satisfies Ancestry;
