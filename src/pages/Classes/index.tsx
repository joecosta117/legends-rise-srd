import { useCollectionTarget } from "../../utils/useCollectionTarget";
import ScrollableTable from "../../components/ScrollableTable";
import "./index.scss";
import { Link, useNavigate } from "react-router-dom";
import ClassHeader from "../../components/ClassHeader";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";

function Classes() {
  useCollectionTarget();
  const navigate = useNavigate();
  function handleLink(link: string) {
    navigate(`/${link}`);
  }

  return (
    <div className="classes">
      <div className="classes-content">
        <ClassHeader />
        <h1 id="rules">Classes</h1>
        <p>
          Your Class represents your training and talents as an adventurer, as a
          hero. If you live long enough, your mighty deeds will become legend.
        </p>
        <h2 id="rules/choosing-a-class">Choosing a Class</h2>
        <p>
          At 1st level, you choose a class that represents your profession and
          talents. Each class also has a subclass you choose at 1st level, which
          specializes your hero. For example, your hero might choose the paladin
          class, and then choose the guardian subclass to focus on protecting
          their friends.
        </p>
        <InfoAccordion
          title="All Classes"
          content={
            <ul style={{ marginTop: "0" }}>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/arcanist">
                      Arcanist
                    </Link>
                    :
                  </b>{" "}
                  You are a mage that has learned arcane magic.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/bard">
                      Bard
                    </Link>
                    :
                  </b>{" "}
                  You are a performer that weaves magic through art.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/cleric">
                      Cleric
                    </Link>
                    :
                  </b>{" "}
                  You are a priest blessed with divine magic from your faith.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/commander">
                      Commander
                    </Link>
                    :
                  </b>{" "}
                  You marshall your allies to victory in battle.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/druid">
                      Druid
                    </Link>
                    :
                  </b>{" "}
                  You are attuned to the magic of the natural world.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/furyspawn">
                      Furyspawn
                    </Link>
                    :
                  </b>{" "}
                  Unleash the monster within yourself.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/magesmith">
                      Magesmith
                    </Link>
                    :
                  </b>{" "}
                  You tinker with magical items.
                </span>
              </li>

              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/occultist">
                      Occultist
                    </Link>
                    :
                  </b>{" "}
                  You tap into dark and forbidden magic.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/paladin">
                      Paladin
                    </Link>
                    :
                  </b>{" "}
                  You are a divinely empowered warrior.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/ranger">
                      Ranger
                    </Link>
                    :
                  </b>{" "}
                  You are a survivalist that stalks monsters.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/rogue">
                      Rogue
                    </Link>
                    :
                  </b>{" "}
                  You are a skillful and cunning combatant.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/seeker">
                      Seeker
                    </Link>
                    :
                  </b>{" "}
                  You are a mystical warrior that seeks harmony within
                  themselves and the world.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/summoner">
                      Summoner
                    </Link>
                    :
                  </b>{" "}
                  By binding yourself to the outer realms, you can summon
                  creatures to aid you.
                </span>
              </li>
              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/swordmage">
                      Swordmage
                    </Link>
                    :
                  </b>{" "}
                  You blend magic with fighting.
                </span>
              </li>

              <li>
                <span>
                  <b>
                    <Link className="internal-link" to="/classes/warrior">
                      Warrior
                    </Link>
                    :
                  </b>{" "}
                  You are tough and deadly in combat.
                </span>
              </li>
            </ul>
          }
        />
        <h3 className="header">Themes</h3>
        <p>
          Each class grants access to one or more themes, which determine what
          theme talents you can choose at later levels.
        </p>
        <button
          className="button button--secondary"
          onClick={() => handleLink("theme-talents")}
        >
          Theme Talents
        </button>
        <h3 id="rules/level-progression" className="header" style={{ marginTop: "25px" }}>
          Level Progression
        </h3>
        <p>
          Most heroes start off at 1st level, and as you progress, you become
          more powerful. You can see the below level progression table to see
          what you gain at each level.
        </p>
        <p>
          At levels 5 and 8, you enter a new tier of play. At both levels, you
          gain a new experience. At 5th level, you choose a heroic archetype, or
          a legendary archetype at 8th level.
        </p>
        {/* <Accordion
          title="Background Expands Rules"
          content={
            <div>
              <p>
                As your hero gains experience, so too does their skillset. When
                your tier increases at 5th and 8th levels, you can add to your
                background. You can expand your background by adding a small
                phrase detailing your hero’s continued journey.
              </p>
              <p>
                For example, at 1st level Damarin chooses the “Orphaned Rogue
                from the Capital'' as his background. At 5th level, when
                Damarin’s tier becomes 2, he expands his background to “Orphaned
                Rogue from the Capital that is hunting demons'' to better
                reflect the knowledge he’s gained on fiends during his past
                adventure. At 8th level, when Damarin’s tier becomes 3, he
                further expands his background to “Orphaned Rogue from the
                Capital that hunts demons and travels to otherworldly realms” to
                represent his time spent traversing other realms during his
                adventures.
              </p>
            </div>
          }
        /> */}
        <InfoAccordion id="rules/leveling-up"
          title="Leveling Up"
          content={
            <div>
              <p>
                In Legends Rise, character advancement is driven by story, not
                experience points. The GM determines when the party levels up,
                typically after achieving a significant narrative milestone.
                These moments often mark the conclusion of a major story beat or
                the party’s meaningful progress in a campaign arc. A common rule
                of thumb is to level up every 3 to 4 sessions, but this can vary
                depending on the pacing and stakes of your campaign.
              </p>
              <p>
                Narrative leveling keeps the focus on heroic moments and
                narrative accomplishments. For example, completing a dangerous
                journey through an undead-infested swamp to recover a lost
                relic, uncovering the traitor behind a noble house’s fall, or
                defeating the warlord terrorizing a region might all warrant a
                level up. Similarly, forging a political alliance, gaining the
                favor of a powerful patron, or surviving a harrowing trial in
                the green realm could mark a significant victory that leads to a
                stronger, wiser group of heroes. GMs are encouraged to use
                narrative leveling to reinforce the tone and themes of their
                campaign, rewarding character-driven growth and world-shaping
                choices as much as combat prowess.
              </p>
            </div>
          }
        />
        <h4 id="progression-table">Level Progression Table</h4>
        <ScrollableTable label="Level progression" className="progression">
          <thead>
            <tr>
              <th>Level</th>
              <th>Features</th>
              <th>Tier</th>
              <th>Proficiency Bonus</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>ancestry, class, subclass</td>
              <td>1</td>
              <td>+2</td>
            </tr>
            <tr>
              <td>2</td>
              <td>class talent, theme talent</td>
              <td>1</td>
              <td>+2</td>
            </tr>
            <tr>
              <td>3</td>
              <td>class feature</td>
              <td>1</td>
              <td>+2</td>
            </tr>
            <tr>
              <td>4</td>
              <td>class talent, theme talent</td>
              <td>1</td>
              <td>+2</td>
            </tr>
            <tr>
              <td>5</td>
              <td>heroic archetype, new experience</td>
              <td>2</td>
              <td>+4</td>
            </tr>
            <tr>
              <td>6</td>
              <td>class talent, theme talent</td>
              <td>2</td>
              <td>+4</td>
            </tr>
            <tr>
              <td>7</td>
              <td>heroic archetype feature</td>
              <td>2</td>
              <td>+4</td>
            </tr>
            <tr>
              <td>8</td>
              <td>legendary archetype, new experience</td>
              <td>3</td>
              <td>+6</td>
            </tr>
            <tr>
              <td>9</td>
              <td>class talent, theme talent</td>
              <td>3</td>
              <td>+6</td>
            </tr>
            <tr>
              <td>10</td>
              <td>legendary archetype feature</td>
              <td>3</td>
              <td>+6</td>
            </tr>
          </tbody>
        </ScrollableTable>
        <h3 id="rules/class-basics" className="header">Class Basics</h3>
        <p>
          Once you pick a class at 1st level, your class determines the
          following:
        </p>
        <ul>
          <li>
            <span>Theme</span>
          </li>
          <li>
            <span>Defense bonuses</span>
          </li>
          <li>
            <span>Starting hit points and number of recoveries</span>
          </li>
          <li>
            <span>Training for armor and weapons</span>
          </li>
          <li>
            <span>Starting equipment</span>
          </li>
          <li>
            <span>Class features such as magic or combat skills</span>
          </li>
          <li>
            <span>
              A subclass, which represents further specialization of your class
            </span>
          </li>
          <li>
            <span>
              Class talents, which are features you can choose from at later
              levels
            </span>
          </li>
        </ul>
        <h3 id="rules/advancing-tiers" className="header">Advancing Tiers</h3>
        <p>When your hero's tier increases, remember to:</p>
        <ul>
          <li>Update your proficiency bonus and defenses.</li>
          <li>Update your maximum HP and other scaling class statistics.</li>
          <li>
            Update abilities that scale with your tier or PB, such as your
            weapon damage.
          </li>
          <li>Increase your relic alignment limit.</li>
          <li>Choose a new experience and archetype.</li>
          <li>Update your available spell tiers and mana, if applicable.</li>
        </ul>

        <h3 id="rules/optional-rule-mythic-levels" className="header">Optional Rule: Mythic Levels</h3>
        <p>
          Most adventures end at 10th level, but with GM's permission, heroes
          can continue to grow in power beyond this point. Starting at 11th
          level and at each higher level, instead of gaining new class features,
          you gain a mythical talent. Your tier does not increase at these
          levels, and your proficiency bonus does not automatically increase.
        </p>
        <InfoAccordion id="rules/mythical-talents"
          title="Mythical Talents"
          content={
            <div>
              <p>
                Starting at levels 11 and at each higher level, you gain a
                mythical talent. You can choose from any of the below talents.
                You can choose each mythical talent only once unless otherwise
                specified.
              </p>
              <h3 id="rules/mythical-talents/mythical-flight" className="header">Mythical Flight</h3>
              <p>You gain a fly speed equal to your land speed.</p>

              <h3 id="rules/mythical-talents/mythical-fortitude" className="header">Mythical Fortitude</h3>
              <p>Your hit points increase by +12 and recoveries by +1.</p>

              <h3 id="rules/mythical-talents/mythical-hero" className="header">Mythical Hero</h3>
              <p>
                You gain a class talent or theme talent. You can take this
                mythical talent multiple times.
              </p>

              <h3 id="rules/mythical-talents/mythical-luck" className="header">Mythical Luck</h3>
              <p>
                You start off each game session with two additional hero points.
              </p>

              <h3 id="rules/mythical-talents/mythical-magic" className="header">Mythical Magic</h3>
              <p>
                You learn a battle spell from any magic tradition. Once per
                scene, you can cast this spell at spell tier equal to your tier
                without spending mana.
              </p>

              <h3 id="rules/mythical-talents/mythical-mana" className="header">Mythical Mana</h3>
              <p>Your mana increases by +1.</p>

              <h3 id="rules/mythical-talents/mythical-proficiency" className="header">Mythical Proficiency</h3>
              <p>Your proficiency bonus increases by +1.</p>

              <h3 id="rules/mythical-talents/mythical-relic-user" className="header">Mythical Relic User</h3>
              <p>
                Your{" "}
                <Link className="internal-link" to="/relics">
                  align limit
                </Link>{" "}
                for relics increases by +1. You can take this mythical talent
                multiple times.
              </p>

              <h3 id="rules/mythical-talents/mythical-resistance" className="header">Mythical Resistance</h3>
              <p>
                You gain resistance to two damage types of your choice (except
                for physical). You can take this mythical talent multiple times.
              </p>

              <h3 id="rules/mythical-talents/mythical-sight" className="header">Mythical Sight</h3>
              <p>
                You gain night vision and can see through magical darkness. You
                can also see any invisible creatures or objects.
              </p>

              <h3 id="rules/mythical-talents/mythical-speed" className="header">Mythical Speed</h3>
              <p>Increase all of your speeds by +1.</p>
            </div>
          }
        />
      </div>
    </div>
  );
}

export default Classes;
