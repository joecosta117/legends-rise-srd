import { useCollectionTarget } from "../../utils/useCollectionTarget";
import "./index.scss";
import RulesHeader from "../../components/RulesHeader";
import { Link } from "react-router-dom";

function RulesPage() {
  useCollectionTarget();
  return (
    <div className="general">
      <div className="general-content">
        <RulesHeader />
        <h1 id="rules">Game Rules</h1>
        <p>
          Legends Rise has game rules to help adjudicate different situations.
          However, the game are only has a couple general rules, but remember
          specific rules always override general ones.
        </p>
        <h2 id="rules/always-round-down">Always Round Down</h2>
        <p>
          If you normally deal 3 fire damage with an ability, but get a partial
          success on your{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>
          , which halves the damage. You instead deal 1 fire damage.
        </p>
        <h2 id="rules/multiple-effects-dont-stack">Multiple Effects Don’t Stack</h2>
        <p>
          You can’t benefit or suffer from the same effect multiple times at
          once. For example, you can’t wear two rings of heroism to raise your
          proficiency bonus twice, nor can heroes benefit from multiple clerics'
          opening prayer features, and if you're hindered from two different
          sources, you only apply the penalty once. Use the higher bonus or
          penalty if you have multiple sources of the same effect.
        </p>
        <h2 id="rules/game-masters-gm-word-is-law">Game Master's (GM) Word is Law</h2>
        <p>The GM always has the final call on a ruling dispute.</p>
      </div>
    </div>
  );
}

export default RulesPage;
