import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const goblin = {
  id: "ancestry.goblin",
  anchor: "goblin",
  name: "Goblin",
  description: (
    <p>
      Small people, goblins are survivors, rumored to once have come from the
      green realm along with gnomes. Unlike gnomes, goblins possess a tricky
      gift for getting out of trouble.
    </p>
  ),
  size: "Small",
  traits: [
    {
      id: "ancestry.goblin.tricksy-eyes",
      benefit: { nightVision: true },
      slot: "secondary",
      name: "Tricksy Eyes",
      body: (
        <p>
          You gain <ToolTip preset="night" />.
        </p>
      ),
    },
    {
      id: "ancestry.goblin.not-today",
      slot: "primary",
      card: {
        name: "Not Today!",
        actType: "Reaction",
        descriptor: "As you see an attack coming, you dart away.",
        frequency: "Encounter",
        trigger: (
          <span>
            You see a creature make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
            . If your movement puts you out of range of the triggering attack
            roll, then the roll has no effect on you.
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
