import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const elf = {
  id: "ancestry.elf",
  anchor: "elf",
  name: "Elf",
  description: (
    <p>
      The long lived and nimble elves are outsiders that escaped a calamity on
      their homeworld by traveling to this world.
    </p>
  ),
  size: "Medium",
  traits: [
    {
      id: "ancestry.elf.elven-heritage",
      heritage: ["Light Elf", "Dark Elf"],
      slot: "features",
      name: "Elven Heritage",
      body: (
        <p>
          Choose whether you are a light elf or dark elf. Light elves are most
          well known to other surface dwellers, and often make wondrous cities
          within nature. Dark elves often live underground in the night lands,
          and have adapted to their subterranean home.
        </p>
      ),
    },
    {
      id: "ancestry.elf.subterranean-sight-dark-elf-only",
      requiresHeritage: "Dark Elf",
      benefit: { nightVision: true },
      slot: "secondary",
      name: "Subterranean Sight (Dark Elf Only)",
      body: (
        <p>
          You gain <ToolTip preset="night" />.
        </p>
      ),
    },
    {
      id: "ancestry.elf.nimble-steps-light-elf-only",
      requiresHeritage: "Light Elf",
      slot: "secondary",
      name: "Nimble Steps (Light Elf Only)",
      body: (
        <p>
          When you{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>
          , you don't trigger reactions.
        </p>
      ),
    },
    {
      id: "ancestry.elf.elven-accuracy",
      slot: "primary",
      card: {
        name: "Elven Accuracy",
        actType: "Free",
        descriptor:
          "Relying on your heightened senses and agility, you strike true.",
        frequency: "Encounter",
        trigger: (
          <span>
            You see the result of your{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
          </span>
        ),
        effect:
          "Reroll the triggering attack roll, and take the higher\n                      result",
      },
    },
  ],
} as const satisfies Ancestry;
