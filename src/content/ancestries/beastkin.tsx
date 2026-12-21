import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const beastkin = {
  id: "ancestry.beastkin",
  anchor: "beastkin",
  name: "Beastkin",
  description: (
    <p>
      Animal-like humanoids, beastkin all differ widely depending on their
      animal likeness. Originally creatures from the green realm, beastkin have
      formed communities in the mortal world.
    </p>
  ),
  size: "Choose small or medium, as beastkin typically are between 4 to 7 feet tall.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.beastkin.primal-connection",
      slot: "secondary",
      name: "Primal Connection",
      body: (
        <p>
          You can communicate with animals that resemble you, such as a bird
          beastkin communicating with birds.
        </p>
      ),
    },
    {
      id: "ancestry.beastkin.animal-characteristics",
      slot: "primary",
      name: "Animal Characteristics",
      choose: 2,
      choices: [
        {
          id: "ancestry.beastkin.aquatic",
          benefit: { speed: "Swim" },
          name: "Aquatic",
          body: <>You can breathe underwater and gain a swim speed of 1.</>,
        },
        {
          id: "ancestry.beastkin.behemoth",
          benefit: { large: true },
          name: "Behemoth",
          body: <>Your size increases to large.</>,
        },
        {
          id: "ancestry.beastkin.climber",
          benefit: { speed: "Climb" },
          name: "Climber",
          body: <>You gain a climb speed of 1.</>,
        },
        {
          id: "ancestry.beastkin.hunter",
          benefit: { nightVision: true },
          name: "Hunter",
          body: (
            <>
              You gain <ToolTip preset="night" />.
            </>
          ),
        },
        {
          id: "ancestry.beastkin.natural-weapons",
          name: "Natural Weapons",
          body: (
            <>
              You have claws, sharp teeth, horns, or other means of hurting
              foes. Your natural melee weapons deal 3 physical damage.
            </>
          ),
        },
        {
          id: "ancestry.beastkin.scales",
          name: "Scales",
          benefit: { guardUnarmored: 1 },
          body: <>Your Guard increases by +1 while unarmored.</>,
        },
        {
          id: "ancestry.beastkin.wings",
          benefit: { speed: "Fly", hpPerProficiency: -1 },
          name: "Wings",
          body: (
            <>
              You gain a fly speed of 1. However, your hollow bones make you
              fragile, so your maximum hit points decrease by your proficiency
              bonus.
            </>
          ),
        },
        {
          id: "ancestry.beastkin.venomous",
          name: "Venomous",
          body: (
            <>
              On a critically successful{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with a natural melee weapon, the target is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends).
            </>
          ),
        },
      ],
      body: <p>Choose two characteristics from the following list.</p>,
    },
  ],
} as const satisfies Ancestry;
