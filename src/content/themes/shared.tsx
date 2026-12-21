import { Link } from "react-router-dom";

export const rapidDowntime = (
  <span>
    During a{" "}
    <Link className="internal-link" to="/rules/adventuring#resting">
      safe rest
    </Link>
    , you can do a{" "}
    <Link className="internal-link" to="/rules/skills#downtime-activities">
      downtime activity
    </Link>
    , but you can't spend gold to attempt additional downtime activities during
    this rest.
  </span>
);

export const spellLearner = (
  <>
    During{" "}
    <Link className="internal-link" to="/rules/skills#downtime-activities">
      downtime
    </Link>
    , when you choose to train as your downtime activity, you can learn a{" "}
    <Link className="internal-link" to="/battle-spells">
      magic tradition
    </Link>
  </>
);
