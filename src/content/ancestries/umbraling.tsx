import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const umbraling = {
  id: "ancestry.umbraling",
  anchor: "umbraling",
  name: "Umbraling",
  description: (
    <p>
      Umbralings are humanoids that have been touched by the shadow realm’s
      ebony power. Some communities of umbralings even live in the dreaded
      realm.
    </p>
  ),
  size: "Small or medium depending on the umbraling’s parents. An umbraling born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.umbraling.dark-sight",
      benefit: { nightVision: true },
      slot: "secondary",
      name: "Dark Sight",
      body: (
        <p>
          You gain <ToolTip preset="night" />.
        </p>
      ),
    },
    {
      id: "ancestry.umbraling.umbral-magic",
      frequency: "Once per scene",
      slot: "primary",
      name: "Umbral Magic",
      spellGrants: [{ contentId: "spell.shadow.darkness" }],
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#shadow-darkness">
            darkness
          </Link>{" "}
          battle spell even if you don’t know the shadow tradition. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast this spell at a spell tier equal to your tier without
          spending mana.
        </p>
      ),
    },
  ],
} as const satisfies Ancestry;
