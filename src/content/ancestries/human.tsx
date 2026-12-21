import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const human = {
  id: "ancestry.human",
  anchor: "human",
  name: "Human",
  description: <p>Humans are the most common ancestry in Xorik.</p>,
  size: "Choose small or medium, as humans typically are between 4 to 7 feet tall.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.human.quick-learner",
      slot: "secondary",
      name: "Quick Learner",
      body: (
        <p>
          When you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          with no relevant experience, you still add half your proficiency bonus
          to the roll.
        </p>
      ),
    },
    {
      id: "ancestry.human.ambitious",
      talentOptions: ["Class Talent", "Theme Talent"],
      slot: "primary",
      name: "Ambitious",
      body: <p>You gain a tier 1 class talent or a tier 1 theme talent.</p>,
    },
  ],
} as const satisfies Ancestry;
