import "./index.scss";
import AbilityCard from "../../components/AbilityCard";
import { useState } from "react";
import fortune from "../../assets/fortune-icon-v2.png";
import misfortune from "../../assets/misfortune-icon-v2.png";
import ClassHeader from "../../components/ClassHeader";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";

function Bard() {
  const [isDetails, setDetails] = useState(true);
  const [isSubclasses, setSubclasses] = useState(false);
  const [isTalents, setTalents] = useState(false);
  const [isPerformances, setPerformances] = useState(false);

  const toggleDetails = () => {
    if (!isDetails) {
      setDetails(true);
      setSubclasses(false);
      setTalents(false);
      setPerformances(false);
    }
  };

  const toggleSubclasses = () => {
    if (!isSubclasses) {
      setSubclasses(true);
      setDetails(false);
      setTalents(false);
      setPerformances(false);
    }
  };

  const toggleTalents = () => {
    if (!isTalents) {
      setTalents(true);
      setSubclasses(false);
      setDetails(false);
      setPerformances(false);
    }
  };

  const togglePerformances = () => {
    if (!isPerformances) {
      setPerformances(true);
      setTalents(false);
      setSubclasses(false);
      setDetails(false);
    }
  };

  return (
    <div className="bard">
      <div className="bard-content">
        <ClassHeader />
        <div className="tab-items">
          <div
            onClick={toggleDetails}
            className="tab-items__tab"
            data-selected={isDetails}
          >
            Bard Details
          </div>
          <div className="tab-items__divider">|</div>
          <div
            onClick={toggleSubclasses}
            className="tab-items__tab"
            data-selected={isSubclasses}
          >
            Bard Subclasses
          </div>
          <div className="tab-items__divider">|</div>
          <div
            onClick={toggleTalents}
            className="tab-items__tab"
            data-selected={isTalents}
          >
            Bard Talents
          </div>
          <div className="tab-items__divider">|</div>
          <div
            onClick={togglePerformances}
            className="tab-items__tab"
            data-selected={isPerformances}
          >
            Bardic Performances
          </div>
        </div>
        {isDetails && (
          <div>
            <h1>Bard</h1>
            <p>
              Bards are performers who weave magic through words, music, and art
              to inspire allies, bewitch foes, and shape the battlefield. A bard
              might be a traveling artist, a charismatic swashbuckler, or a
              wandering scholar who has uncovered the ancient magic of song and
              storytelling. Bards complement their magical performances with
              spellcasting and martial prowess. Play a bard if you want to
              empower your allies and confound your enemies through magical
              performances.
            </p>
            <h2>Core Features</h2>
            <ul style={{ marginTop: "10px" }}>
              <li>
                <span>
                  <b>Theme:</b>{" "}
                  <Link className="internal-link" to="/theme-talents">
                    Arcane and Cunning
                  </Link>
                </span>
              </li>
              <li>
                <span>
                  <b>Defense Bonus:</b> +1 to Spirit
                </span>
              </li>
              <li>
                <span>
                  <b>Starting Hit Points:</b> 12
                </span>
              </li>
              <li>
                <span>
                  <b>Recoveries:</b> 7
                </span>
              </li>
              <li>
                <span>
                  <b>Training:</b> Mystic robes, light armor, shields, and all
                  weapons
                </span>
              </li>
              <li>
                <span>
                  <b>Starting Equipment:</b> You gain one armor, one weapon, and
                  an implement.
                </span>
                <ul className="secondary-list">
                  <li>
                    <span>
                      <i>Suggestion:</i> You gain light armor, a standard melee
                      blade, and a musical instrument as your implement.
                    </span>
                  </li>
                </ul>
              </li>
            </ul>

            <h2>1st Level Features</h2>
            <p>You gain the following features at 1st level.</p>
            <h3 className="header">Bardic Magic</h3>
            <p>You weave magic through words, dance, or music.</p>
            <ul>
              <li>
                <span>
                  <b>Mana:</b> 1, increasing to 3 at 5th level, and 5 at 8th
                  level
                </span>
              </li>
              <li>
                <span>
                  <b>Magic Tradition:</b> You learn one magic tradition from the
                  following list:{" "}
                  <Link className="internal-link" to="/battle-spells#arcane">
                    arcane
                  </Link>
                  ,{" "}
                  <Link
                    className="internal-link"
                    to="/battle-spells#enchantment"
                  >
                    enchantment
                  </Link>
                  ,{" "}
                  <Link className="internal-link" to="/battle-spells#illusion">
                    illusion
                  </Link>
                  ,{" "}
                  <Link className="internal-link" to="/battle-spells#life">
                    life
                  </Link>
                  ,{" "}
                  <Link
                    className="internal-link"
                    to="/battle-spells#protection"
                  >
                    protection
                  </Link>
                  . You learn a battle spell from your chosen tradition.
                </span>
                <ul className="secondary-list">
                  <li>
                    <span>
                      <i>Suggestion:</i> You learn the enchantment magic
                      tradition. From the enchantment tradition, you learn the
                      disrupt thoughts and charm battle spells.
                    </span>
                  </li>
                </ul>
              </li>
              <li>
                <span>
                  <b>Spells at Higher Levels:</b> At levels 3, 6, and 9, you
                  learn a battle spell or a magic tradition from the previous
                  list.
                </span>
              </li>
            </ul>

            <h3 className="header">Bardic Performance</h3>
            <p>
              You weave music, art, or dance to magically inspire allies or
              disrupt your foes with demonstrations called bardic performances.
              You learn the performance of courage bardic performance and one
              other bardic performance.
            </p>
            <AbilityCard
              name="Performance of Courage"
              actType="Action"
              descriptor="With an inspiring performance, your allies courageously push back against your enemies."
              frequency="At-will"
              keywords="Aura, Magical"
              duration="Scene ends or until you use another bardic performance"
              effect={
                <span>
                  <span>
                    You and allies within your zone gain{" "}
                    <Modifier type="f" count="1" /> to{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#attack-roll"
                    >
                      attack rolls.
                    </Link>
                  </span>
                </span>
              }
            />

            <h3 className="header">Subclass</h3>
            <p>
              Choose the muse of drama subclass, or another subclass of your
              choice. At 1st level, you gain features from your chosen subclass.
            </p>

            <h2>2nd Level Features</h2>
            <p>
              Starting at 2nd level, you gain one class talent from the list at
              the end of this class description. You gain another class talent
              at 4th, 6th, and 9th levels.
            </p>
            <p>
              You also gain a theme talent from your theme. You gain another
              theme talent at 4th, 6th, and 9th level.
            </p>

            <h2>3rd Level Features</h2>
            <p>You gain the following features at 3rd level.</p>
            <h3 className="header">Expanded Performances</h3>
            <p>You learn another bardic performance.</p>
          </div>
        )}

        {isSubclasses && (
          <div>
            <h1>Bard Subclasses</h1>
            <p>These are the subclass choices for the bard.</p>
            <h2>Muse of Drama</h2>
            <p>
              Your creativity gains inspiration from the magic of narration and
              storytelling. Your performances interject thrilling heroic
              moments, but not without the risk of danger.
            </p>
            <h3 className="header">Plot Twist (1st-Level Feature)</h3>
            <p>
              You know how to change the narrative when a good story is
              demanded. You start off each game session with an additional{" "}
              <Link className="internal-link" to="/rules/rolling#hero-point">
                hero point
              </Link>
              . After you see a hostile creature make a roll, and see the
              result, you can use a hero point for the GM to roll only the d20
              again, and take the lower result.
            </p>

            <h2>Muse of Lore</h2>
            <p>
              Unlike other bards, you focus your creativity on the history and
              the lore of the world around you, and use it to weave grand
              performances.
            </p>
            <h3 className="header">Student of Lore (1st-Level Feature)</h3>
            <p>You also gain the following ability:</p>
            <AbilityCard
              name="Lore Drop"
              actType="Reaction"
              descriptor="You weave together a tale of knowledge."
              frequency="At-will"
              trigger="You use a bardic performance or start your turn with an active bardic performance"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#study">
                    study
                  </Link>
                </span>
              }
            />

            <h2>Muse of Valor</h2>
            <p>
              You find artistic inspiration from the sounds and thrill of
              battle.
            </p>
            <h3 className="header">Bardic Warrior (1st-Level Feature)</h3>
            <p>
              You fight in the frontlines to support your allies and debilitate
              your foes. You gain the following benefits:
            </p>
            <ul>
              <li>
                <span>
                  Your starting hit points increase to 14, and your recoveries
                  increase to 8.
                </span>
              </li>
              <li>
                <span>You gain training in heavy armor.</span>
              </li>
            </ul>
          </div>
        )}

        {isTalents && (
          <div>
            <h1>Bard Class Talents</h1>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a class talent from the
              below list. You can only pick a class talent of your tier or
              lower.
            </p>
            <h2>Tier 1 Class Talents</h2>
            <h3 className="header">Expanded Bardic Magic</h3>
            <p>
              Learn a battle spell or{" "}
              <Link className="internal-link" to="/battle-spells">
                magic tradition
              </Link>{" "}
              from one listed in bardic magic. You can take this class talent
              multiple times.
            </p>
            <h3 className="header">Inspiring Spell</h3>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Inspiring Spell"
              actType="Reaction"
              descriptor="Your spell inspires your ally with courage."
              frequency="At-will"
              keywords="Spellshape"
              trigger="You cast a battle spell"
              effect={
                <span>
                  Choose one creature within 1 zone to gain{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#temporary-hit-points"
                  >
                    temporary hit points
                  </Link>{" "}
                  equal to the triggering spell tier (scene ends)
                </span>
              }
            />
            <h3 className="header">Many Performances</h3>
            <p>
              Learn a new bardic performance. You can take this class talent
              multiple times.
            </p>
            <h3 className="header">Running Performance</h3>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Running Performance"
              actType="Reaction"
              descriptor="You have mastered the art of moving and performing."
              frequency="At-will"
              trigger="You use a bardic performance"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>
                </span>
              }
            />
            <h3 className="header">Vicious Performance</h3>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Vicious Performance"
              actType="Reaction"
              descriptor="As you begin your performance, you viciously taunt a foe."
              frequency="At-will"
              trigger="You use a bardic performance"
              target="1 creature within 1 zone"
              effect="Deal psychic damage equal to your tier"
            />
            <h2>Tier 2 Class Talents</h2>
            <h3 className="header">Arcane Secrets</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of lore subclass
            </p>
            <p>
              You learn a battle spell from any{" "}
              <Link className="internal-link" to="/battle-spells">
                magic tradition
              </Link>
              , even if you don’t know the tradition. You can take this class
              talent multiple times.
            </p>
            <h3 className="header">Aggressive Performance</h3>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Aggressive Performance"
              actType="Reaction"
              descriptor="You begin your performance with an explosive attack."
              frequency="Encounter"
              trigger="You use a bardic performance"
              effect={
                <span>
                  You can{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  , or cast a tier 0 Battle spell.
                </span>
              }
            />
            <h3 className="header">Next Song</h3>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Next Song"
              actType="Reaction"
              descriptor="Time to switch up the music."
              frequency="At-will"
              trigger="You start your turn with an active bardic performance"
              effect={
                <span>
                  Change your active bardic performance to a different one you
                  know. The effect of the new bardic performance starts
                  immediately, and the old bardic performance ends before the
                  effect happens.
                </span>
              }
            />
            <h3 className="header">Inspiring Drama</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of drama subclass
            </p>
            <p>
              When you or an ally uses a{" "}
              <Link className="internal-link" to="/rules/rolling#hero-point">
                hero point
              </Link>
              , the user gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              equal to your proficiency bonus that last until the end of the
              session.
            </p>
            <h3 className="header">Violent Rewards</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of valor subclass
            </p>
            <p>You gain the following ability:</p>
            <AbilityCard
              name="Violent Rewards"
              actType="Reaction"
              descriptor="You reward your newest muse."
              frequency="At-will"
              keywords="Magical"
              trigger="You see a creature within 1 zone get a critical success on an attack roll"
              effect={
                <span>
                  Triggering creature gains{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#temporary-hit-points"
                  >
                    temporary hit points
                  </Link>{" "}
                  equal to your proficiency bonus (scene ends)
                </span>
              }
            />
            <h2>Tier 3 Class Talents</h2>
            <h3 className="header">Bloodlust Performance</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of valor subclass
            </p>
            <p>
              When you use a bardic performance or your turn starts with an
              active bardic performance, you and allies within your zone can add
              your tier to initial damage from{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack rolls
              </Link>{" "}
              until the start of your next turn.
            </p>
            <h3 className="header">Favorite Performance</h3>
            <p>
              Choose one bardic performance you know to be your favorite.
              Starting another bardic performance doesn't end your favorite
              performance, and starting your favorite performance doesn't end
              another active bardic performance. You can have up to two bardic
              performances active at once, one of which must be your favorite.
            </p>
            <h3 className="header">Greater Performance</h3>
            <p>
              Any bonus granted by a bardic performance increases to{" "}
              <b>
                +2 <img className="icon" src={fortune} alt="fortune icon" />
              </b>
              , and any penalty from a bardic performance increases to{" "}
              <b>
                +2{" "}
                <img className="icon" src={misfortune} alt="misfortune icon" />
              </b>
              . The{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              gained by performance of restoration equals your proficiency
              bonus, and the speed boost gained by performance of alacrity
              increases to +2.
            </p>
            <h3 className="header">Heroic Encore</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of drama subclass
            </p>
            <p>
              Once per session, when you or an ally spends a hero point, the
              spender immediately regains the hero point.
            </p>
            <h3 className="header">Loremaster</h3>
            <p style={{ marginBottom: 0 }}>
              <b>Requirement:</b> muse of lore subclass
            </p>
            <p>
              When you{" "}
              <Link className="internal-link" to="/combat-abilities#study">
                study
              </Link>
              , you can target a number of targets equal to your tier.
            </p>
          </div>
        )}

        {isPerformances && (
          <div>
            <h1>Bardic Performances</h1>
            <p>
              When you learn a bardic performance, you choose from the following
              options:
            </p>

            <div className="performances">
              <AbilityCard
                name="Performance of Alacrity"
                actType="Action"
                descriptor="With a hurried performance, you urge your allies to double time it."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends or until you use another bardic performance"
                effect="You and allies within your zone increase their speed by +1"
              />

              <AbilityCard
                name="Performance of Dread"
                actType="Action"
                descriptor="With an intimidating performance, you cause despair among your foes."
                frequency="At-will"
                duration="Scene ends or until you use another bardic performance"
                keywords="Aura, Magical"
                effect={
                  <span>
                    When you use this ability, all enemies within your zone are{" "}
                    <Link className="internal-link" to="/conditions#hindered">
                      hindered
                    </Link>{" "}
                    (next turn ends). An enemy that starts its turn within your
                    zone while this ability is active also becomes hindered
                    (next turn ends).
                  </span>
                }
              />

              <AbilityCard
                name="Performance of Discord"
                actType="Action"
                descriptor="With a chaotic performance, you cause foes' feet to move erratically and slow them down."
                frequency="At-will"
                duration="Scene ends or until you use another bardic performance"
                keywords="Aura, Magical"
                effect={
                  <span>
                    When you use this ability, all enemies within your zone have
                    their speeds halved (next turn ends). An enemy that starts
                    its turn within your zone while this ability is active also
                    has its speed halved (next turn ends).
                  </span>
                }
              />

              <AbilityCard
                name="Performance of Harmony"
                actType="Action"
                descriptor="With a harmonious performance, you call upon your allies to find clarity."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends or until you use another bardic performance"
                effect={
                  <span>
                    You and allies within your zone gain{" "}
                    <Modifier type="f" count="1" /> to{" "}
                    <Link className="internal-link" to="/rules/combat#overcome">
                      overcome rolls
                    </Link>
                    .
                  </span>
                }
              />

              <AbilityCard
                name="Performance of Restoration"
                actType="Action"
                descriptor="With an uplifting performance, you soothe your allies."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends or until you use another bardic performance"
                effect={
                  <span>
                    When you use this ability and at the start of your
                    subsequent turns while this ability is active, you and
                    allies within your zone gain{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#temporary-hit-points"
                    >
                      temporary hit points
                    </Link>{" "}
                    equal to your tier (scene ends).
                  </span>
                }
              />

              <AbilityCard
                name="Performance of Rock"
                actType="Action"
                descriptor="With a loud song or echoing instrumental beat, you blast nearby foes with sonic force."
                frequency="At-will"
                keywords="Aura, Magical"
                duration="Scene ends or until you use another bardic performance"
                effect={
                  <span>
                    When you use this ability and at the start of your
                    subsequent turns while it is active, choose 1d4+1 enemies
                    within your zone to take 1 physical damage per your tier.
                  </span>
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Bard;
