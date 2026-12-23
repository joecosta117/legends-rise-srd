import { Link } from "react-router-dom";
import type { ReactElement } from "react";

interface MythicalTalent {
  id: `mythical.${string}`;
  name: string;
  repeatable?: true;
  minimumMana?: number;
  body: ReactElement;
}

export const mythicalTalents = [
  {
    id: "mythical.flight",
    name: "Mythical Flight",
    body: <p>You gain a fly speed equal to your land speed.</p>,
  },
  {
    id: "mythical.fortitude",
    name: "Mythical Fortitude",
    body: <p>Your hit points increase by +12 and recoveries by +1.</p>,
  },
  {
    id: "mythical.hero",
    name: "Mythical Hero",
    repeatable: true,
    body: (
      <p>
        You gain a class talent or theme talent. You can take this mythical
        talent multiple times.
      </p>
    ),
  },
  {
    id: "mythical.luck",
    name: "Mythical Luck",
    body: (
      <p>You start off each game session with two additional hero points.</p>
    ),
  },
  {
    id: "mythical.magic",
    name: "Mythical Magic",
    body: (
      <p>
        Choose one of your known battle spells or learn a battle spell from any
        magic tradition. Once per scene, you can cast this spell at a spell tier
        equal to your tier without spending mana.
      </p>
    ),
  },
  {
    id: "mythical.mana",
    name: "Mythical Mana",
    minimumMana: 1,
    body: (
      <>
        <p>
          <b>Requirement:</b> Your maximum mana is 1 or higher.
        </p>{" "}
        <p>Your mana increases by +1.</p>
      </>
    ),
  },
  {
    id: "mythical.proficiency",
    name: "Mythical Proficiency",
    body: <p>Your proficiency bonus increases by +1.</p>,
  },
  {
    id: "mythical.relic-user",
    name: "Mythical Relic User",
    repeatable: true,
    body: (
      <p>
        Your{" "}
        <Link className="internal-link" to="/relics">
          align limit
        </Link>{" "}
        for relics increases by +1. You can take this mythical talent multiple
        times.
      </p>
    ),
  },
  {
    id: "mythical.resistance",
    name: "Mythical Resistance",
    repeatable: true,
    body: (
      <p>
        You gain resistance to two damage types of your choice (except for
        physical). You can take this mythical talent multiple times.
      </p>
    ),
  },
  {
    id: "mythical.sight",
    name: "Mythical Sight",
    body: (
      <p>
        You gain night vision and can see through magical darkness. You can also
        see any invisible creatures or objects.
      </p>
    ),
  },
  {
    id: "mythical.speed",
    name: "Mythical Speed",
    body: <p>Increase all of your speeds by +1.</p>,
  },
] as const satisfies readonly MythicalTalent[];

export type MythicalTalentId = (typeof mythicalTalents)[number]["id"];
