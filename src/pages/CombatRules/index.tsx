import { defeat, gamble, sacrifice } from "../../content/combat/death";
import "./index.scss";
import RulesHeader from "../../components/RulesHeader";
import Modifier from "../../components/Modifier";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import { useNavigate } from "react-router-dom";

function CombatRules() {
  useCollectionTarget();
  const navigate = useNavigate();
  function handleLink(link: string) {
    navigate(`/${link}`);
  }

  return (
    <div className="general">
      <div className="general-content">
        <RulesHeader />
        <h1 id="rules">Combat Rules</h1>
        <p>
          When heroes engage monsters and villains in a narratively significant
          combat, follow these rules. For minor squabbles, instead rely on skill
          rolls such as utilizing a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#progress-countdowns"
          >
            countdown
          </Link>
          .
        </p>
        <h2>Table of Contents</h2>
        <ul style={{ marginTop: "0" }}>
          <li>
            <a href="#organization">
              <span>
                <b>Combat Organization</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#zones">
              <span>
                <b>Zones and Movement</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#attack-roll">
              <span>
                <b>Attack Rolls</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#hp-damage">
              <span>
                <b>Hit Points and Damage</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#dying">
              <span>
                <b>Death</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#overcome">
              <span>
                <b>Overcome Rolls</b>
              </span>
            </a>
          </li>
          {/* <li>
            <a href="#momentum">
              <span>
                <b>Momentum Die</b>
              </span>
            </a>
          </li> */}
          <li>
            <a href="#size">
              <span>
                <b>Creature Sizes</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#skill-rolls">
              <span>
                <b>Skill Rolls in Combat</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#stealth">
              <span>
                <b>Cover and Stealth</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#mount">
              <span>
                <b>Mounted Combat</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#underwater">
              <span>
                <b>Underwater Combat</b>
              </span>
            </a>
          </li>
        </ul>

        <h2 id="organization">Combat Organization</h2>
        <p>
          Combats are organized in <b>rounds</b> and <b>turns</b>. Each creature
          in combat normally gets one turn per round. A round lasts six seconds
          long, so ten rounds equals one minute. You can expect most combats to
          last three to four rounds, with easier combats being shorter and more
          difficult encounters lasting longer.
        </p>
        <h3 id="rules/turns" className="header">
          Turns
        </h3>
        <p>
          Each player and enemy gets a turn during each round of combat. On your
          turn, you can use two maneuvers, or one maneuver and one action.
          Unless otherwise specified, a creature can use only one reaction per
          round, regardless of how many turns it takes.
        </p>
        <h3 id="rules/steps-in-combat" className="header">
          Steps in Combat
        </h3>
        <p>Here is the flow of every combat.</p>
        <ol>
          <li id="rules/determine-surprise">
            <span>
              <b>Determine Surprise:</b> The GM determines whether anyone starts
              the combat surprised. Surprised creatures are{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              in the first round.
            </span>
          </li>
          <li>
            <span>
              <b>Establish Positions and Round:</b> The GM decides the location
              of the heroes and enemies at the start of combat.
            </span>
          </li>
          <li>
            <span>
              <b>First Player Goes:</b> The players decide amongst one another
              which one of them will take the first turn.
            </span>
          </li>
          <li>
            <span>
              <b>Enemy Goes Next:</b> The GM decides which enemy will then take
              their turn.
            </span>
          </li>
          <li>
            <span>
              <b>Second Player Goes:</b> Once again, the players decide who will
              take the next turn as long as no one repeats a turn within the
              same round.
            </span>
          </li>
          <li>
            <span>
              <b>Second Enemy Next:</b> The GM again decides which enemy takes
              the next turn as long as the enemy didn’t already take a turn this
              round.
            </span>
          </li>
          <li>
            <span>
              <b>Repeat:</b> After the second enemy, the turn order goes back
              and forth between the heroes and the enemies until everyone has
              taken a turn.
            </span>
          </li>
          <li>
            <span>
              <b>Begin the Next Round:</b> When everyone has had a turn, the
              round ends. Repeat steps 3-8 until the fighting ends!
            </span>
          </li>
        </ol>

        <h2 id="zones">Zones and Movement</h2>
        <p>
          The battlefield is divided into zones. Zones can have certain traits
          like difficult, dangerous, and others that affect anyone within the
          zone.
        </p>
        <h3 id="rules/positioning" className="header">
          Positioning
        </h3>
        <p>
          Instead of counting squares on a grid, zones provide abstract
          positioning. When you and an enemy share a zone, you’re both close to
          each other (within 10 to 20 feet). If someone is in a nearby zone,
          then they’re close enough to run up to them in a turn.
        </p>
        <h4 className="header" id="engaged">
          Engaged
        </h4>
        <p>
          If you are close enough to a creature to hit them with a sword, then
          you’re <b>engaged</b> to them. If you’re using miniatures or tokens on
          a battle map, engaged can be represented by two miniatures touching.
          While a creature is engaged by two or more enemies, it is{" "}
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>
          .
        </p>
        <h3 id="rules/zone-border" className="header">
          Zone Border
        </h3>
        <p>
          Normally the edges of zones are abstract, but certain mechanics
          reference a zone’s border.
        </p>
        <h3 id="rules/moving-with-zones" className="header">
          Moving With Zones
        </h3>
        <p>
          When you use the{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          maneuver, you can stride anywhere within your zone or up to a number
          of zones equal to your speed. Most heroes and monsters have a speed of
          1, so they can move up to an adjacent zone. There are other types of
          speeds too:
        </p>
        <ul>
          <li id="rules/moving-with-zones/burrow">
            <span>
              <b>Burrow:</b> You can move through the ground. Only a creature
              with a burrow speed can do this quickly enough.
            </span>
          </li>
          <li id="rules/moving-with-zones/climb">
            <span>
              <b>Climb:</b> You climb vertical surfaces easily, which is treated
              as a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              unless you have a climb speed. A GM might require a{" "}
              <Link className="internal-link" to="/rules/skills">
                skill roll
              </Link>{" "}
              to climb if you lack reasonable means of ascending or descending,
              such as a ladder, rope, or handholds.
            </span>
          </li>
          <li id="rules/moving-with-zones/fly">
            <span>
              <b>Fly:</b> You can fly through the air through wings or magic.
              Only creatures with a fly speed can fly.
            </span>
          </li>
          <li id="rules/moving-with-zones/swim">
            <span>
              <b>Swim:</b> You move through the water easily, which is treated
              as a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              unless you have a swim speed. A GM might require a{" "}
              <Link className="internal-link" to="/rules/skills">
                skill roll
              </Link>{" "}
              to move if the waters are particularly rough.
            </span>
          </li>
        </ul>
        <h4 id="rules/speed-0" className="header">
          Speed 0
        </h4>
        <p>
          If your speed ever becomes 0, then you can only{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          within your zone, or to an adjacent zone if you’re at a zone’s border.
          If you’re in a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zone
          </Link>
          , then you can’t move at all.
        </p>
        <h4 className="header" id="special-movement">
          Special Types of Movement
        </h4>
        <p>
          Some abilities or features can grant you special types of movement.
        </p>
        <ul>
          <li id="rules/special-types-of-movement/forced-movement">
            <span>
              <b>Forced Movement:</b> When you are shoved or pulled by another
              force, this movement doesn’t trigger reactions. When forcibly
              moved, if the effect specifies within a zone, then you can be
              moved to an adjacent zone if you’re already at the zone’s border.
            </span>
          </li>
          <li id="rules/special-types-of-movement/phasing">
            <span>
              <b>Phasing:</b> Your form is less substantial. You can stride
              freely through obstacles, and you ignore{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zones and impassable zones
              </Link>
              .
            </span>
          </li>
          <li id="rules/special-types-of-movement/teleportation">
            <span>
              <b>Teleportation:</b> You can disappear and reappear in an
              unoccupied location, ignoring any obstacles without triggering
              reactions for moving. Unless otherwise specified, teleportation
              follows these rules:
            </span>
            <ul style={{ marginTop: "0", marginLeft: "10px" }}>
              <li>
                <span>You need to see your destination to teleport.</span>
              </li>
              <li>
                <span>
                  If you are{" "}
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                  , then you are still prone after teleporting.
                </span>
              </li>
              <li>
                <span>
                  If a creature is teleported against their will to a
                  destination that would cause them to fall, they can succeed on
                  an{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>{" "}
                  for the teleportation to fail.
                </span>
              </li>
            </ul>
          </li>
        </ul>
        <h3 className="header" id="zone-types">
          Types of Zones
        </h3>
        <p>
          There are different types of zones that affect anyone within them.
        </p>
        <ul>
          <li id="rules/types-of-zones/dangerous-zone">
            <span>
              <b>Dangerous Zone:</b> If a zone is dangerous, magic or natural
              obstacles make it harmful to be in the area. When you first enter
              or start your turn within a dangerous zone, you take the specified
              damage.
            </span>
          </li>
          <li id="rules/types-of-zones/defensive-zone">
            <span>
              <b>Defensive Zone:</b> These zones typically have an abundance of
              cover such as a graveyard with tall tombs, foggy terrain, or many
              stalagmites in a cave. Creatures within the defensive zone have
              cover against creatures outside of the zone.
            </span>
          </li>
          <li id="rules/types-of-zones/difficult-zone">
            <span>
              <b>Difficult Zone:</b> If a zone is difficult, magic or natural
              obstacles make it hard to easily traverse through the area.
              Difficult zones count as two zones for the purpose of moving
              through them. If your speed is 1, then when you{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              to enter or exit a difficult zone, you only get to the border of
              the zone, and next time you move, you can fully enter or exit the
              zone.
            </span>
          </li>
          <li id="rules/types-of-zones/elevated-zone">
            <span>
              <b>Elevated Zone:</b> The zone is either higher or lower than
              surrounding zones. If you’re in a lower zone, then you take{" "}
              <Modifier type="mf" count="1" /> to attack rolls from a range
              ability against targets on higher ground. If you’re in a higher
              zone, then you gain <Modifier type="f" count="1" /> to attack
              rolls from range abilities against targets on lower ground.
            </span>
          </li>
          <li id="rules/types-of-zones/impassable-zone">
            <span>
              <b>Impassable Zone:</b> These zones are impossible to cross either
              from a large tower, wall, or other obstacle blocking movement. You
              can’t stride through this zone.
            </span>
          </li>
        </ul>

        <h2 id="attack-roll">Attack Rolls</h2>
        <b style={{ textAlign: "left" }}>
          1d20 + proficiency bonus vs specific defense
        </b>
        <p>
          During combat, when you use a hostile ability or ability contested by
          another, such as attacking with a weapon or shooting a fireball, you
          make an attack roll. When a feature calls for an attack roll, it
          specifies the defense being targeted.
        </p>
        <h3 id="rules/resolving-an-attack-roll" className="header">
          Resolving an Attack Roll
        </h3>
        <p>
          Compare your attack roll to the target’s specified defense. Abilities
          often have other effects that happen on certain roll results. If the
          ability deals damage, then the roll results are always the same:
        </p>
        <ul>
          <li id="rules/critical-success">
            <span>
              <b>Critical Success:</b> Your result is 5 or more above the
              target's defense. You deal full damage from your ability plus
              additional damage equal to your proficiency bonus.
            </span>
          </li>
          <li id="rules/success">
            <span>
              <b>Success:</b> Your result meets or exceeds the target's defense.
              You deal full damage from your ability.
            </span>
          </li>
          <li id="rules/failure">
            <span>
              <b>Failure:</b> Your result is less than the target's defense, and
              you deal no damage.
            </span>
          </li>
        </ul>
        <h4 id="rules/glancing-blows" className="header">
          Glancing Blows
        </h4>
        <p>
          In combat, heroes are always contributing, even when their attacks
          don’t fully connect.{" "}
          <b>
            When a hero gets a failure on an attack roll, they still deal half
            damage
          </b>
          , representing a glancing strike or partial effect of their attack.
          Creatures controlled or summoned by heroes also benefit from glancing
          damage. This ensures every turn feels impactful and cinematic, letting
          players feel heroic and keep the action flowing. From a meta
          perspective, missing isn't fun for players, especially after waiting
          for their turn.
        </p>
        <p>
          Monsters, on the other hand, only deal damage on successful attacks.
          Only major or boss monsters deal half damage on a miss, reflecting
          their villainous threat. This distinction preserves the tension of
          enemy attacks missing or hitting, while keeping hero turns fast,
          exciting, and meaningful.
        </p>
        <h4 id="rules/attack-rolls/different-tiers" className="header">
          Different Tiers
        </h4>
        <p>
          When a crature makes an attack roll against a creature of a different
          tier, then the attack's roll result is adjusted. When attacking a
          lower tier foe, the roll result is upgraded, but downgraded when
          attacking a higher tier foe. For example, a tier 1 hero rolls a
          success on their attack roll against a tier 2 demon, but their roll
          result is instead downgraded to a failure.
        </p>
        {/* <h4 className="header">No Whiffs</h4>
        <p>
          Unlike{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>
          , attack rolls treat partial successes and failures as the same.
          Legends Rise is a heroic game, where heroes are assumed to be highly
          competent and enemies deadly. This keeps combat's tension always on
          and deadly.
        </p>
        <p>
          From a meta perspective, missing isn't fun for anyone, especially
          after waiting for your turn. For abilities with attack rolls, you can
          assume any effect on a partial success also happens on a failure,
          unless otherwise specified. For example, if an arcanist gets a failure
          on their terrify spell, then the target is still hindered (next turn ends),
          which is the partial success effect.
        </p> */}
        <h3 id="rules/weapon-attacks" className="header">
          Weapon Attacks
        </h3>
        <p>
          Normally, you add your proficiency bonus to attack rolls, including
          with weapons. However, if you aren’t trained in a weapon you’re using,
          then you don’t add your proficiency bonus to the attack roll. The
          exception is natural melee weapons, which everyone is trained in.{" "}
        </p>
        <h3 id="rules/targeting-multiple-creatures" className="header">
          Targeting Multiple Creatures
        </h3>
        <p>
          If an ability targets multiple creatures, then you make a single
          attack roll and compare your result against the defense of each
          target. If the attack has a bonus or penalty to the attack roll, then
          apply the modifier to all targets, unless specified otherwise.
        </p>

        <h2 id="hp-damage">Hit Points and Damage</h2>
        <p>
          Every creature has hit points, which represents their stamina and
          health to stay in the fight. When you take damage, subtract it from
          your current hit points.
        </p>
        <h3 id="rules/damage-types" className="header">
          Damage Types
        </h3>
        <p>
          There are different damage types, depending on the source of the
          damage. The damage type doesn’t affect the amount of damage, but
          certain damage types might trigger features. Natural damage types are
          elemental. Mystical damage types often come from magical effects.
        </p>
        <ul>
          <li>
            <span>
              <b>Mystical:</b> arcane, holy, necrotic, psychic, and unholy
            </span>
          </li>
          <li>
            <span>
              <b>Natural:</b> cold, fire, lightning, physical, and toxic
            </span>
          </li>
        </ul>
        <InfoAccordion
          id="rules/damage-types-in-detail"
          title="Damage Types in Detail"
          content={
            <div>
              <p id="rules/damage-types-in-detail/arcane">
                <b>Arcane:</b> Raw, magical damage that blasts apart your very
                essence.
              </p>
              <p id="rules/damage-types-in-detail/cold">
                <b>Cold:</b> Freezing damage from ice or snow.
              </p>
              <p id="rules/damage-types-in-detail/holy">
                <b>Holy:</b> Sacred energy from the gods that scorches the soul.
                Divine energy can look different depending on the source.
                Channeling holy energy from a fire god might appear as holy
                flames while holy energy of the storm god might appear as sacred
                lightning.
              </p>
              <p id="rules/damage-types-in-detail/fire">
                <b>Fire:</b> Heat and burning damage from flames.
              </p>
              <p id="rules/damage-types-in-detail/lightning">
                <b>Lightning:</b> Electrical damage that shocks.
              </p>
              <p id="rules/damage-types-in-detail/necrotic">
                <b>Necrotic:</b> Magical death energy that decays and damages
                your essence.
              </p>
              <p id="rules/damage-types-in-detail/physical">
                <b>Physical:</b> Damage from weapons, a fist, rocks, wind,
                thunderous boom, or other natural hazards.
              </p>
              <p id="rules/damage-types-in-detail/psychic">
                <b>Psychic:</b> Mental damage that harms the mind.
              </p>
              <p id="rules/damage-types-in-detail/toxic">
                <b>Toxic:</b> Harmful chemicals or gas that can be caustic or
                hindering.
              </p>
              <p id="rules/damage-types-in-detail/unholy">
                <b>Unholy:</b> The opposite of holy damage, unholy is profane
                energy that corrupts the soul. Similar to holy damage, unholy
                energy can appear differently depending on the source.
              </p>
            </div>
          }
        />
        <h3 className="header" id="ongoing-damage">
          Ongoing Damage
        </h3>
        <p>
          When you make a foe suffer a bleeding wound or set them ablaze, you
          are dealing ongoing damage. Instead of taking that damage immediately,
          creatures take ongoing damage at the end of each of their turns. After
          taking the damage, the creature makes an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          to end the effect on a success.
        </p>
        <h4 id="rules/multiple-ongoing-damage-effects" className="header">
          Multiple Ongoing Damage Effects
        </h4>
        <p>
          You can suffer ongoing damage from more than one source. Each instance
          of ongoing damage from a different damage type requires its own{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          to end. Ongoing damage of the same damage type doesn't stack, and you
          only suffer the damage from the highest damaging effect.
        </p>
        <p>
          For example, you take ongoing necrotic damage, but you are already
          taking ongoing fire damage. At the end of your turns, you take damage
          from each effect. Then you make a separate overcome roll against each
          ongoing effect.
        </p>
        <h3 className="header" id="resistances-and-weaknesses">
          Resistances and Weaknesses
        </h3>
        <p>
          When a creature has <b>resistance</b> to a damage type, the severity
          of incoming damage is reduced.
        </p>
        <ul>
          <li>
            If the damage is caused by an attack roll, the roll result is
            downgraded.
          </li>
          <li>If the damage does not involve an attack roll, it is halved.</li>
        </ul>
        <p>
          When a creature has <b>weakness</b> to a damage type, the severity of
          incoming damage is increased.
        </p>
        <ul>
          <li>
            If the damage is caused by an attack roll, the roll result is
            upgraded.
          </li>
          <li>If the damage does not involve an attack roll, it is doubled.</li>
        </ul>
        <p>
          If a creature has both resistance and weakness to a damage type, the
          two cancel each other out, and the creature takes normal damage.
          Resistances and weaknesses are calculated before damage is reduced by
          other means.
        </p>

        <h3 className="header" id="direct-damage">
          Direct Damage
        </h3>
        <p>
          Certain abilities deal <b>direct damage</b>, which ignores
          resistances, immunities, temporary hit points, and any other means of
          reducing damage.{" "}
        </p>
        <h3 className="header" id="shaken">
          Shaken
        </h3>
        <p>
          When your current hit points equals half or less of your maximum hit
          points, then you are <b>shaken</b>. Certain features trigger off your
          hero being shaken or reference your shaken value, which equals half
          your maximum hit points.
        </p>
        <h3 id="rules/healing" className="header">
          Healing
        </h3>
        <p>
          When you heal, you add the regained hit points to your current hit
          points, which is referred to as <b>heal</b> with the amount specified.
          The total can’t exceed your maximum amount of hit points, which is
          your normal hit points without any damage.
        </p>
        <h4 className="header" id="temporary-hit-points">
          Temporary Hit Points
        </h4>
        <p>
          Some features or spells grant you temporary hit points, which aren’t
          actual hit points, but serve as a buffer against future damage. When
          you have temporary hit points and take damage, remove the{" "}
          <b>temporary hit points</b> first, and any leftover damage is taken
          out of your hit points as normal.
        </p>
        <ul>
          <li>
            <span>
              Temporary hit points can exceed your maximum hit points.
            </span>
          </li>
          <li>
            <span>Healing can’t make you regain temporary hit points.</span>
          </li>
          <li>
            <span>
              Resistances reduce damage before reducing temporary hit points.
            </span>
          </li>
          <li>
            <span>
              If you gain temporary hit points while already having temporary
              hit points, the two don’t stack, and you instead gain the higher
              number.
            </span>
          </li>
          <li>
            <span>
              Unless the feature specifies, temporary hit points last until
              after a{" "}
              <Link className="internal-link" to="/rules/adventuring#resting">
                safe rest
              </Link>
              .
            </span>
          </li>
        </ul>
        <h4 id="rules/recoveries" className="header">
          Recoveries
        </h4>
        <p>
          Heroes can attempt to pull themselves together during combat or out of
          combat by using <b>recoveries</b>. Each class gives you a certain
          amount of recoveries.
        </p>
        <p>
          You can spend a single recovery by using the{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          action or from other abilities. When you spend a recovery, you heal
          equal to your <ToolTip preset="shakenVal" />.
        </p>
        <h4 id="rules/healing-npcs" className="header">
          Healing NPCs
        </h4>
        <p>
          Most NPCs have 1 recovery, but unlike heroes, they cannot use the{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          action. This recovery allows them to benefit from healing abilities,
          which can be particularly useful when healing summoned creatures,
          familiars,{" "}
          <Link className="internal-link" to="/mounts">
            mounts
          </Link>
          , or other allies.
        </p>
        <p>
          Outside of combat, the GM can resolve healing through the fiction when
          tracking hit points and recoveries is unnecessary.
        </p>
        <p>
          Like heroes, NPCs regain spent recoveries after a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          .{" "}
          <Link className="internal-link" to="/companions">
            Adventuring companions
          </Link>{" "}
          have additional recoveries and can use the rally action.
        </p>
        <h4 id="rules/regeneration" className="header">
          Regeneration
        </h4>
        <p>
          Some effects might give you <b>regeneration</b>, which lets you heal
          at the start of your turn equal to the amount stated if you aren't
          defeated or dead.
        </p>

        <h2 id="dying">Death</h2>
        <p>
          When your hit points are reduced to 0, you risk dying and must make a
          death action:
        </p>
        <ul>
          <li id="rules/death/defeat">
            <span>
              <b>{defeat.name}:</b> {defeat.body}
            </span>
          </li>
          <li id="rules/death/gamble">
            <span>
              <b>{gamble.name}:</b> {gamble.body}
            </span>
          </li>
          <li id="rules/death/sacrifice">
            <span>
              <b>{sacrifice.name}:</b> {sacrifice.body}
            </span>
          </li>
        </ul>
        {/* <p>
          While dying, you are{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>
          . You are no longer dying if you <ToolTip preset="heal" />.
        </p>

        <h3 className="header">Wounds</h3>
        <p>
          At the end of your turn while dying, make an overcome roll to see if
          you inch closer to death. On a failure, you take a <b>wound</b>. If
          you take damage while dying, you also take a wound, or two wounds if
          the damage came from a critical success.
        </p>
        <p>
          Wounds represent how close your hero is to death after sustaining
          massive injuries. Wounds always reset to 0 after a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          .
        </p>
        <h3 className="header">Defeat</h3>
        <p>
          If your hero ever accumulates 3 wounds, then you are <b>defeated</b>.
          When this happens you have two options:
        </p>
        <ul>
          <li>
            <span>
              <b>Vanquished:</b> You fall unconscious and are narratively
              removed from the scene. You return to consciousness fully restored
              after your fellow heroes take a{" "}
              <Link className="internal-link" to="/rules/adventuring#resting">
                safe rest
              </Link>
              .
            </span>
          </li>
          <li>
            <span>
              <b>Last Stand:</b> You choose to go out in a blaze of glory. You
              immediately can use an action or maneuver as narratively
              appropriate. If the ability requires a roll, you automatically get
              a critical success. After your last stand is over, you die.
            </span>
          </li>
        </ul> */}
        <h3 id="rules/npc-death" className="header">
          NPC Death
        </h3>
        <p>
          When an NPC drops to 0{" "}
          <Link className="internal-link" to="/rules/combat#hp-damage">
            hit points
          </Link>
          , they typically die. For enemies, the hero who deals the finishing
          blow can instead choose to knock the foe unconscious.
        </p>
        <p>
          For important NPCs, the GM can allow them to use a{" "}
          <Link className="internal-link" to="/rules/combat#dying">
            death action
          </Link>
          . For special villains, the GM might have them make a dramatic escape
          instead of dying.
        </p>

        <h2 id="overcome">Overcome Rolls</h2>
        <b style={{ textAlign: "left" }}>1d20 vs TN 10</b>
        <p>
          Overcome rolls represent your ability to resist ongoing harmful
          effects, such as poison or escaping a grapple. The TN for overcome
          rolls is always 10, and unlike normal rolls, there are only two roll
          results: failure and success. You make the roll without adding your
          proficiency bonus and succeed on a 10 or higher. On a success, the
          effect ends, but on a failure, the effect continues. Most ongoing
          effects will specify you can make an overcome roll with “(overcome
          ends)” mentioned at the end.
        </p>
        <h3 id="rules/overcome-rolls/different-tiers" className="header">
          Different Tiers
        </h3>
        <p>
          When a creature needs to make an overcome roll against an effect of a
          different tier, no roll is needed. When overcoming a lower tier
          effect, the result is automatically a success, or a failure when
          overcoming a higher tier effect. For example, a tier 1 hero needs to
          make an overcome roll against a magical effect from a tier 2 demon, so
          the hero automatically fails their overcome roll.
        </p>

        {/* <h2 id="momentum">Momentum Die</h2>
        <p>
          As the heroes achieve victories, they gain momentum to help push them
          to greater heroics in combat, which is represented by a d4 die called
          the <b>momentum die</b>. After each victory in a skill encounter,
          combat encounter, or important role playing scenes (determined by the
          GM), the heroes increase the momentum die's value by 1 to a maximum of
          4. Heroes add the momentum die's value to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>
          . Your momentum die always resets to 0 once you start a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          .
        </p>
        <p>
          For example, the heroes defeated a small group of demons, increasing
          their momentum die from 0 to 1. In the next battle, the heroes all
          gain +1 to all their rolls. After winning that second battle, their
          momentum increases to 2. The heroes then approach a fearsome demon
          warlord, who although normally evil, is the sworn enemy to the dragons
          the heroes hope to vanquish. Through a negotiation skill encounter,
          the heroes convince the demonic warlord to help their cause,
          increasing their momentum to 3.
        </p>
        <h3 className="header">Bag of Rats Problem</h3>
        <p>
          Cunning players might try to abuse the momentum die by pursuing minor
          threats in an attempt to easily increase the momentum die without
          risk, such as killing a bag of rats. This isn't heroic. The momentum
          die only increases after a heroic victory whether in combat or out of
          combat. Minor victories against challenges that don't pose a threat to
          the heroes don't count.
        </p> */}

        <h2 id="size">Creature Sizes</h2>
        <p>
          Creatures can have certain sizes which can affect their presence in
          combat.
        </p>
        <ul>
          <li id="rules/creature-sizes/tiny">
            <span>
              <b>Tiny:</b> A creature as tiny as a house cat, small bird, or
              pixie
            </span>
          </li>
          <li id="rules/creature-sizes/small">
            <span>
              <b>Small:</b> A creature between 2 to 4 feet tall such as a
              goblin, kobold, or human child.
            </span>
          </li>
          <li id="rules/creature-sizes/medium">
            <span>
              <b>Medium:</b> A creature between 5 to 8 feet tall such as most
              standard humanoids.
            </span>
          </li>
          <li id="rules/creature-sizes/large">
            <span>
              <b>Large:</b> A creature between 9 to 16 feet tall, such as an
              ogre, small giant, or minotaur.
            </span>
          </li>
          <li id="rules/creature-sizes/huge">
            <span>
              <b>Huge:</b> A creature between 17 to 32 feet tall, such as a
              dragon or giant. Huge creatures are{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              to all creatures within their zone.
            </span>
          </li>
          <li id="rules/creature-sizes/colossal">
            <span>
              <b>Colossal:</b> A towering creature bigger than a huge creature.
              Colossal creatures are{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              to all creatures within 1 zone.
            </span>
          </li>
        </ul>

        <h2 id="skill-rolls">Skill Rolls in Combat</h2>
        <p>
          Combat requires quick resolution. When a creature makes a skill roll
          during combat, a success or higher generally accomplishes the task,
          while a partial success or failure does not. The GM should avoid
          introducing complications unless they meaningfully contribute to the
          encounter.
        </p>
        <p>
          When an NPC makes a skill roll, the GM can add the NPC's proficiency
          bonus if the task falls within their expertise or natural
          capabilities. A wolf would add their proficiency bonus when trying to
          sniff out a hidden hero, but a lumbering animated skeleton might not.
        </p>

        <h2 id="stealth">Cover and Stealth</h2>
        <p>
          Depending on the battlefield, creatures might try hiding or using the
          terrain to gain cover.
        </p>
        <h3 className="header" id="cover">
          Cover
        </h3>
        <p>
          A creature blocked by an obstacle or obscured by environmental effects
          like thick fog has <b>cover</b>. Creatures take{" "}
          <Modifier type="mf" count="1" /> on rolls that require sight against a
          covered target.
        </p>
        <h3 className="header" id="hidden">
          Stealth and Hiding
        </h3>
        <p>
          Creatures might attempt to sneak to go unnoticed. You can become{" "}
          <b>hidden</b> if you use the{" "}
          <Link className="internal-link" to="/combat-abilities#hide">
            hide
          </Link>{" "}
          maneuver while having cover.
        </p>
        <p>
          While hidden, you gain a <Modifier type="f" count="1" /> on rolls
          against creatures that you are hidden from, but that you can also see.
          You become visible if you use a hostile ability, your cover
          disappears, or you are spotted.
        </p>
        <h4 id="rules/spotting-hidden-creatures" className="header">
          Spotting Hidden Creatures
        </h4>
        <p>
          A creature can make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          to spot nearby hidden creatures. The difficulty is easy if the hidden
          creature is of a lower tier, normal if of the same tier, or hard if of
          a higher tier.
        </p>
        <p>
          During combat, you can use a maneuver to search for hidden creatures
          within 1 zone. Make a single skill roll and resolve it against the
          difficulty for each hidden creature. A success or higher is required
          to spot a hidden creature.
        </p>
        <p>
          Once a hidden creature is spotted, they are no longer hidden, as the
          spotter usually informs their allies of the sneaking enemy.
        </p>

        <h4 id="rules/blinded" className="header">
          Blinded
        </h4>
        <p>Creatures unable to see treat other creatures as hidden.</p>
        <h4 id="rules/invisibility" className="header">
          Invisibility
        </h4>
        <p>
          Invisible creatures always are hidden to creatures that can't see
          through invisibility.
        </p>

        <h2 id="mount">Mounted Combat</h2>
        <p>
          Sometimes creatures might be in combat while riding a mount, such as a
          horse or even a dragon! Follow the below rules for fighting on a
          mount:
        </p>
        <ul>
          <li>
            <span>
              On your turn, a rider can use a maneuver to command their mount to
              use a maneuver or action. Otherwise the mount doesn’t get a turn.
            </span>
          </li>
          <li>
            <span>
              Any ability that targets only one creature can only target the
              rider or their mount, not both.
            </span>
          </li>
          <li>
            <span>Mounts must be at least one size larger than the rider.</span>
          </li>
          <li>
            <span>
              When a mount dies, the rider falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          </li>
        </ul>

        <button
          className="button button--secondary"
          onClick={() => handleLink("mounts")}
        >
          Mount Options
        </button>

        <h2 id="underwater">Underwater Combat</h2>
        <p>
          When fighting underwater, certain actions are more difficult. If you
          don’t have a swim speed, then you take{" "}
          <Modifier type="mf" count="1" /> on weapon abilities and your speed is
          halved . Any creature fully immersed in water gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to fire damage.
        </p>

        <h3 id="rules/drowning" className="header">
          Drowning
        </h3>
        <p>
          A creature can hold their breath for a number of rounds equal to
          double their tier. When a creature runs out of breath, the creature
          drops to 0 hit points at the start of their next turn. The creature
          can’t <ToolTip preset="heal" /> until they can breath again.
        </p>
      </div>
    </div>
  );
}

export default CombatRules;
