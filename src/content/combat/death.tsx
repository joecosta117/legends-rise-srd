import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { TextFeature } from "../abilities";

export const defeat = {
  id: "death.defeat",
  name: "Defeat",
  body: (
    <>
      You fall unconscious and are{" "}
      <Link className="internal-link" to="/conditions#prone">
        prone
      </Link>
      . While unconscious, you can’t be targeted by an ability that deals
      damage. Unless healed by another ability, you can only{" "}
      <Link className="internal-link" to="/combat-abilities#rally">
        rally
      </Link>{" "}
      once the scene is over and the danger has passed.
    </>
  ),
} as const satisfies TextFeature;

export const gamble = {
  id: "death.gamble",
  name: "Gamble",
  body: (
    <>
      Make an overcome roll. On a success, you <ToolTip preset="heal" /> equal
      to your shaken value as you stay on your feet with a surge of power. On a
      failure, you fall unconscious, can't take additional damage, and can't
      heal until you take a{" "}
      <Link className="internal-link" to="/rules/adventuring#resting">
        safe rest
      </Link>{" "}
      as you sustain massive injuries, enter a coma, or are cursed.
    </>
  ),
} as const satisfies TextFeature;

export const sacrifice = {
  id: "death.sacrifice",
  name: "Sacrifice",
  body: (
    <>
      You sacrifice your life to take a heroic last stand. You immediately take
      a turn even if you already went this round. If you use any ability that
      requires a roll, you automatically get a critical success. After your turn
      is over, you die.
    </>
  ),
} as const satisfies TextFeature;
