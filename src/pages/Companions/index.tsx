import { Link } from "react-router-dom";
import { monsterStats } from "../../components/Monster/monsterStats";
import { deara } from "../../content/adventuringCompanions";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import MonsterGenerator from "../BuildingMonsters/MonsterGenerator";
import "./index.scss";

export default function Companions() {
  useCollectionTarget();
  return (
    <div className="adventuring-companions">
      <div className="adventuring-companions-content">
        <h1 id="rules">Adventuring Companions</h1>
        <p>
          Throughout their adventures, the heroes might be joined by NPCs who
          accompany them and fight alongside them. These NPCs, known as
          adventuring companions, might be fellow adventurers, mercenaries,
          rescued prisoners, or allies with a shared goal.
        </p>
        <p>
          An adventuring companion might accompany the heroes for a single
          adventure or remain with them throughout a campaign. Unlike creatures
          granted by a hero's abilities, such as familiars and summoned
          creatures, adventuring companions are independent characters with
          their own motivations and goals.
        </p>
        <h2 id="creating-companions">Creating Companions</h2>
        <p>
          When creating an adventuring companion, use the{" "}
          <Link className="internal-link" to="/building-threats#monsters">
            monster creation rules
          </Link>{" "}
          rather than the{" "}
          <Link className="internal-link" to="/hero-creation-steps">
            hero creation rules
          </Link>
          . Companions don't need the same number of abilities or character
          options as heroes, and keeping their statistics simple makes them
          easier to run alongside the other creatures in an encounter.
        </p>
        <p>
          Start by choosing a{" "}
          <Link
            className="internal-link"
            to="/building-threats#rules/monster-tiers"
          >
            tier
          </Link>{" "}
          and{" "}
          <Link
            className="internal-link"
            to="/building-threats#rules/monster-roles"
          >
            role
          </Link>{" "}
          for the companion, using the statistics of a standard monster as a
          starting point. You can adjust their statistics and abilities to
          better represent the character you have in mind.
        </p>
        <p>
          Unlike{" "}
          <Link className="internal-link" to="/rules/combat#rules/healing-npcs">
            most NPCs
          </Link>
          , adventuring companions can use the{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          action and have 5 recoveries, adjusted by their role:
        </p>
        <ul>
          <li>
            <span>
              <b>Artillery:</b> 4 recoveries.
            </span>
          </li>
          <li>
            <span>
              <b>Bruiser or Tank:</b> 6 recoveries.
            </span>
          </li>
          <li>
            <span>
              <b>All other roles:</b> 5 recoveries.
            </span>
          </li>
        </ul>
        <p>
          Like heroes, adventuring companions regain their spent recoveries
          after a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          .
        </p>
        <p>
          Give the companion a few distinctive abilities that represent their
          capabilities. You can draw inspiration from existing{" "}
          <Link className="internal-link" to="/monsters">
            monsters
          </Link>
          ,{" "}
          <Link className="internal-link" to="/classes">
            class features
          </Link>
          ,{" "}
          <Link className="internal-link" to="/battle-spells">
            battle spells
          </Link>
          , and{" "}
          <Link className="internal-link" to="/fighting-styles">
            techniques
          </Link>{" "}
          when designing these abilities.
        </p>
        <h3 id="companion-stat-generator" className="header">
          Companion Stat Generator
        </h3>
        <p>
          Use the following tool to generate a companion's base statistics.
          These statistics are a starting point and can be adjusted to suit your
          companion.
        </p>
        <MonsterGenerator companion />
        <h2 id="running-companions">Running Companions</h2>
        <p>
          Adventuring companions are supporting characters in the heroes' story.
          When running a companion, consider the following advice.
        </p>
        <p>
          <b>Keep It Simple.</b> A companion only needs a few abilities to
          contribute meaningfully to an encounter. Avoid giving them so many
          abilities that their turns take longer than those of the heroes.
        </p>
        <p>
          <b>Let the Heroes Lead.</b> Companions can offer advice, share
          knowledge, and assist the heroes, but let the players make the
          important decisions. Avoid using a companion to solve every problem
          the heroes encounter.
        </p>
        <p>
          <b>Give Them a Personality.</b> Companions have their own beliefs,
          ambitions, and flaws. They don't have to agree with every decision the
          heroes make. A companion's conflicting motivations can lead to
          interesting roleplaying opportunities.
        </p>
        <p>
          <b>Consider Encounter Difficulty.</b> A companion fighting alongside
          the heroes can make combat encounters easier. Consider their
          contribution when{" "}
          <Link className="internal-link" to="/encounters#encounter-points">
            designing encounters
          </Link>
          , especially if they accompany the heroes for an extended period.
          However, don't feel obligated to make every encounter harder simply
          because the heroes earned the assistance of an ally.
        </p>
        <p>
          <b>Know When to Leave.</b> Not every companion needs to remain with
          the heroes indefinitely. A companion might leave once their goals are
          fulfilled, when their beliefs conflict with those of the heroes, or
          when their injuries become too severe to continue adventuring.
        </p>
        <h2 id="example-companions">Example Companions</h2>
        <p>
          The following companions can be used in your adventures or serve as
          inspiration when creating your own.
        </p>
        <h3 id="deara" className="header">
          Deara
        </h3>
        <p>
          Deara is an orc adventurer belonging to the Crimson Shield, an
          adventuring guild with a dark reputation. A devoted follower of
          Apophis, the Destroyer, she combines martial prowess with destructive
          and restorative divine magic.
        </p>
        <p>
          Gruff and bloodthirsty, Deara is a capable ally, but her methods and
          beliefs might put her at odds with more compassionate heroes.
        </p>
        {monsterStats(deara)}
      </div>
    </div>
  );
}
