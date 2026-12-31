import { useCollectionTarget } from "../../utils/useCollectionTarget";
import ScrollableTable from "../../components/ScrollableTable";
import Modifier from "../../components/Modifier";
import "./index.scss";
import { Link } from "react-router-dom";
import {
  adjustmentRows,
  roleNames,
  tierRows,
} from "../../content/monsterCreation";
import MonsterGenerator from "./MonsterGenerator";
import SuggestedFeatures from "./SuggestedFeatures";

function BuildingMonsters() {
  useCollectionTarget();
  return (
    <div className="building-threats">
      <div className="building-threats-content">
        <h1 id="rules">Building Threats</h1>
        <p>
          Although Legends Rise has plenty of{" "}
          <Link className="internal-link" to="/monsters">
            monsters
          </Link>{" "}
          and{" "}
          <Link className="internal-link" to="/hazards">
            hazards
          </Link>{" "}
          to choose from for building combat encounters, you can also create
          your own too or modify existing threats! One of the goals of Legends
          Rise is to make homebrewing your own content really simple. There are
          even guidance on converting monsters from other popular games.
        </p>
        <h2>Table of Contents</h2>
        <ul style={{ marginTop: "0" }}>
          <li>
            <a href="#monsters">
              <span>
                <b>Building Monsters</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#upgrade">
              <span>
                <b>Adjusting Monsters by Threat or Tier</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#hazards">
              <span>
                <b>Building Hazards</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#upgrade-hazards">
              <span>
                <b>Adjusting Hazards by Threat or Tier</b>
              </span>
            </a>
          </li>
          {/* <li>
            <a href="#converting">
              <span>
                <b>Converting Monsters</b>
              </span>
            </a>
          </li> */}
        </ul>
        <h2 id="monsters">Building Monsters</h2>
        <p>
          Althought Legends Rise has nearly 250{" "}
          <Link className="internal-link" to="/monsters">
            monsters
          </Link>
          , sometimes there is a monster you want to throw at your players that
          doesn't have a statblock. For this problem, there are two solutions:
        </p>
        <ul>
          <li>
            <span>
              <b>Reflavor: </b> The simplest solution is take an existing
              monster and simply change the name and lore of the monster to suit
              your needs. A flame drake can be transformed into a large fire bat
              by just changing the name and maybe the names of abilities. You
              can also do some simple modifications that fit your monster
              concept. For example, perhaps you want a giant polar bear so you
              take the giant bear statblock and give it cold resistance.
            </span>
          </li>
          <li>
            <span>
              <b>Custom Monster:</b> Reflavoring and small modifications can
              only take you so far, and sometimes a monster concept calls for a
              custom statblock. This is the more complex solution, but easily
              doable. Read the following guidance to make your own monsters!
            </span>
          </li>
        </ul>
        <p>
          Use the monster stat generator below to quickly establish your
          monster's statistics and damage guidelines. The following sections
          explain how to customize your monster further.
        </p>
        <MonsterGenerator
          renderFeatures={(stats) => <SuggestedFeatures stats={stats} />}
        />
        <h3
          id="rules/building-monsters/monster-name-and-type"
          className="header"
        >
          Monster Name and Type
        </h3>
        <p>
          The first step of creating a new monster is coming up with a concept.
          Maybe your new monster is based off a monster from folklore, or is a
          monster from another game you played. Create a name for your monster
          and determine its creature type from aberration, angel, beast,
          construct, dragon, elemental, faerie, fiend, giant, humanoid,
          monstrosity, ooze, plant, or undead. Some monsters might have two
          creature types if thematically appropriate such as the infernal dragon
          being a dragon and fiend.
        </p>

        <h3
          id="rules/building-monsters/determine-the-monster-tier"
          className="header"
        >
          Determine the Monster Tier
        </h3>
        <p>
          The first step is determining what tier is your new monster. Usually
          the tier matches the same tier as your heroes. A monster's tier
          determines their base hit points, defenses, proficiency bonus, and
          average damage.
        </p>
        <ScrollableTable
          id="rules/monster-tiers"
          label="Monster tiers"
          className="threat-stats"
        >
          <thead>
            <tr>
              <th>Tier</th>
              <th>HP</th>
              <th>Defenses</th>
              <th>PB</th>
              <th>Damage</th>
            </tr>
          </thead>
          <tbody>
            {tierRows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </ScrollableTable>
        <h4
          id="rules/building-monsters/defenses"
          className="header"
          style={{ marginTop: "20px" }}
        >
          Defenses
        </h4>
        <p>
          Most monsters typically have a weak defense and strong defense
          depending on their thematics. In general, most monsters have higher
          Guard with a weaker Spirit, especially melee focused monsters. For
          example, a lumbering zombie giant's strongest defense is Guard, but
          the mindless nature of the zombie makes Spirit their lowest defense.
          Meanwhile, a villanous mage would have a strong Spirit but low Guard.
        </p>
        <h4 id="rules/building-monsters/damage" className="header">
          Damage
        </h4>
        <p>Monsters tend to have three types of attacks that deal damage:</p>
        <ul>
          <li>
            <span>
              <b>Melee: </b> Melee attacks deal the most damage. For recharge
              (encounter) abilities, use the higher number.
            </span>
          </li>
          <li>
            <span>
              <b>Range: </b> Range attacks deal slightly less damage. For
              recharge (encounter) abilities, use the higher number.
            </span>
          </li>
          <li>
            <span>
              <b>Multi: </b> Multi attacks target multiple heroes, such as a
              dragon's breath weapon or a lich's necrotic blast. For recharge
              (encounter) abilities, use the higher number.
            </span>
          </li>
        </ul>
        <p>
          The listed numbers assume the monster is using an action ability. For
          maneuver or reaction abilities that deal damage, you can halve the
          listed numbers. For example, if a tier 1 demon gets a reaction that
          hurts an engaged hero when attacked, then halve the melee damage. If
          this is an at-will ability, then the demon's reaction ability deals 1
          damage.
        </p>
        <p>
          Minions and minor monsters should generally avoid at-will attacks that
          deal damage to multiple targets. Subtracting their tier from the base
          damage for these attacks leaves zero damage.
        </p>
        <p>
          Threat adjustments also apply to automatic damage, including dangerous
          zones and ongoing damage. Start with the monster's tier. Standard and
          major monsters deal that much damage, while bosses deal twice their
          tier. For example, a tier 2 standard frost giant's field of ice deals
          2 cold damage.
        </p>
        <p>
          For minions and minor monsters, subtracting their tier leaves zero, so
          automatic damage is generally not recommended. These guidelines allow
          exceptions, such as a minion that explodes when it dies.
        </p>
        <h3
          id="rules/building-monsters/determine-the-threat-level"
          className="header"
        >
          Determine the Threat Level
        </h3>
        <p>
          Now that you determined your monster's tier and their base statistics,
          determine your monster's threat level. The monster's threat level
          affects their hit points, damage, and other factors.
        </p>
        <ScrollableTable
          id="rules/threat-levels"
          label="Threat levels"
          className="threat-stats"
        >
          <thead>
            <tr>
              <th>Threat</th>
              <th>HP</th>
              <th>Damage</th>
              <th>Other</th>
            </tr>
          </thead>
          <tbody>
            {adjustmentRows["rules/threat-levels"].map((row) => (
              <tr
                key={row[0]}
                id={"rules/threat-levels/" + row[0].toLowerCase()}
              >
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </ScrollableTable>
        <h4 id="rules/building-monsters/minions" className="header">
          Minions
        </h4>
        <p>
          Minions generally don't have recharge abilities or multi-target
          abilities so they are simple to use, and they deal the same damage for
          melee and range abilities.
        </p>
        <h4 id="rules/building-monsters/boss-resilience" className="header">
          Boss Resilience
        </h4>
        <p>
          Unlike normal monsters, bosses can shake off conditions and effects
          that would normally last longer. At the end of a boss monster's turn,
          they can take direct damage equal to double their proficiency bonus to
          end one effect on them, such a spell effect, condition, or ongoing
          damage.
        </p>
        <h4 id="rules/building-monsters/boss-actions" className="header">
          Boss Actions
        </h4>
        <p>
          Boss monsters can use special abilities called <b>boss actions</b>{" "}
          outside of their turns at the start of rounds 1, 3, and 5. Boss
          actions represent big cinematic events that shake the course of the
          combat. When designing your own boss actions, look through some of the
          existing boss monsters to get some ideas. Boss actions should be
          powerful and have the scope and damage of recharge abilities.
        </p>
        <ul>
          <li>
            <span>
              <b>Round 1: </b> The first boss action should set the tone of the
              encounter as the boss uses this ability before anyone takes a
              turn. This works great for summoning minions, unleashing a giant
              explosion at the heroes, or other dramatic abilities that sets the
              heroes on their toes.
            </span>
          </li>
          <li>
            <span>
              <b>Round 3: </b> The second boss action should help change the
              pace of the combat because at this point the heroes have been
              fighting for two rounds and the boss monster might already be
              shaken or near shaken. This is a great time for the boss to summon
              minions for reinforcements, alter the battlefield with zone types,
              or reposition with an explosive effect.
            </span>
          </li>
          <li>
            <span>
              <b>Round 5: </b> The third boss action doesn't always happen as
              heroes sometimes defeat the boss before the fifth round. However,
              if round 5 does happen, then the boss is likely near defeat and
              needs a big finisher move to raise the stakes. This could be an
              ability to deal massive damage to all heroes, create an aura of
              unavoidable damage, goes beserk, or more.
            </span>
          </li>
        </ul>
        <h3 id="rules/building-monsters/determine-the-role" className="header">
          Determine the Role
        </h3>
        <p>
          Now that you determined your monster's tier and threat level, decide
          your monster's role. The monster's role affects their statistics.
        </p>
        <ScrollableTable
          id="rules/monster-roles"
          label="Monster roles"
          className="threat-stats"
        >
          <thead>
            <tr>
              <th>Role</th>
              <th>HP</th>
              <th>Damage</th>
              <th>Other</th>
            </tr>
          </thead>
          <tbody>
            {adjustmentRows["rules/monster-roles"].map((row) => (
              <tr
                key={row[0]}
                id={"rules/monster-roles/" + row[0].toLowerCase()}
              >
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </ScrollableTable>
        <p>
          Besides monster statistics, here are some general guidelines for the
          different roles:
        </p>
        <ul>
          <li>
            <span>
              <b>Artillery: </b> Typically have one melee ability in case the
              heroes get close, but otherwise all of their abilities are range
              focused.
            </span>
          </li>
          <li>
            <span>
              <b>Bruiser:</b> Bruisers are meant to be simple. They dive into
              melee with heroes to deal high damage and soak up hits with their
              high hit points.
            </span>
          </li>
          <li>
            <span>
              <b>Disabler: </b> Disablers specialize in restricting the heroes'
              options through negative conditions, forced movement, and other
              forms of battlefield control. An ordinary condition on a special
              attack is a benefit of the role, just like a Bruiser’s extra melee
              damage. It doesn’t count toward the monster’s major feature
              allowance. For example, an ice ray can slow a hero on a successful
              attack roll in addition to dealing damage.
            </span>
            <p>
              The tier 1 Standard{" "}
              <Link className="internal-link" to="/monsters#aberrant-cultist">
                Aberrant Cultist
              </Link>{" "}
              deals 2 psychic damage with Maddening Thought and imposes{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends) on a success. Its one major feature is Summon
              Tentacle, a separate maneuver that can seize a creature within 2
              zones.
            </p>
          </li>
          <li>
            <span>
              <b>Skirmisher: </b> Give these monsters either extra mobility like
              land speed 2 or mobility abilities like moving after attacking or
              going invisible as a maneuver.
            </span>
          </li>
          <li>
            <span>
              <b>Support: </b> Give these monsters traits or abilities to let
              them help their allies by healing them, giving temporary hit
              points, bonuses to rolls, or using reactions to strike.
            </span>
          </li>
          <li>
            <span>
              <b>Tank: </b> These monsters operate like bruisers but without the
              high damage. Instead give them attacks that debilitate foes like
              disablers such as taunting a hero, or abilities that protect their
              allies.
            </span>
          </li>
        </ul>
        <p>
          Browse five suggested major features for each role. You can adapt an
          example to another role. Use the monster’s tier and threat to{" "}
          <Link
            className="internal-link"
            to="/building-threats#rules/building-monsters/extra-features"
          >
            determine how many major features to give it
          </Link>
          .
        </p>
        {roleNames.map((role) => (
          <SuggestedFeatures key={role} role={role} />
        ))}
        <h3 id="rules/building-monsters/basic-strikes" className="header">
          Basic Strikes
        </h3>
        <p>
          Each monster should have damage listed they do on a melee strike. The
          damage is usually 3 per the monster's tier adjusted by their role and
          threat level. If it makes sense for the monster to have a basic ranged
          strike, then list that damage as well following the same guidelines
          except 2 damage per monster's tier. The range typically for ranged
          strikes is usually always 3 zones. Some monsters might not have a
          range ability like a zombie with no means of attacking at range.
        </p>
        <p>
          For example, you are creating a tier 1 monster that is a zombie giant.
          Tier 1 monsters deal 3 damage on their melee strike. You decide this
          monster is a bruiser too, so you add its tier to the melee damage, so
          now slam deals 4 physical damage. You decide the zombie giant can
          throw rocks, so it should have a ranged strike that deals 2 physical
          damage. Bruisers don't get a damage bonus to range abilities, so rock
          throw only deals 2 damage.
        </p>
        <h3 id="rules/building-monsters/special-abilities" className="header">
          Special Abilities
        </h3>
        <p>
          Now that your new monster has their basic statistics done, it's time
          to determine if they have any special abilities such as a maneuver,
          reaction, or action. For damage dealing abilities, use the damage for
          melee and range abilities.
        </p>
        <h4 id="rules/building-monsters/ranges" className="header">
          Ranges
        </h4>
        <p>
          In general, range abilities usually can target a creature within 3
          zones away. There are some exceptions:
        </p>
        <ul>
          <li>
            <span>Support abilities usually target an ally within 1 zone.</span>
          </li>
          <li>
            <span>
              Reaction abilities usually have a shorter range of same zone or 1
              zone away.
            </span>
          </li>
          <li>
            <span>
              Range abilities that only impose a condition or affect a zone
              (making it a dangerous zone) have a shorter range of targeting a
              creature or zone within 2 zones.
            </span>
          </li>
        </ul>

        <h3 id="rules/building-monsters/extra-features" className="header">
          Extra Features
        </h3>
        <p>
          Each monster has extra features to make the monster unique. There are
          two types of features: <b>major</b> and <b>minor</b>. A monster can
          have as many minor features as you think is thematically appropriate,
          but only one major feature per the monster's tier. Major and boss
          threat enemies get an additional major feature, while minions get one
          less major feature.
        </p>
        <h4 id="rules/building-monsters/minor-features" className="header">
          Minor Features
        </h4>
        <p>
          Minor features can be anything that doens't affect the creature's
          damage, grants a significant combat boost, or debilitates the heroes.
          Here's a list of examples:
        </p>
        <ul>
          <li>
            <span>
              Different <b>speeds</b> like fly speed 1 or phasing
            </span>
          </li>
          <li>
            <span>
              Additional <b>vision</b> like night vision or blind vision
            </span>
          </li>
          <li>
            <span>
              <b>Damage resistances and weaknesses</b>. Damage weaknesses and
              resistances should thematically make sense for the monster such as
              a being of flame being resistant to fire but weak to cold.
              Resistance to physical damage is treated as a major feature, while
              weakness to physical damage should come with a major feature to
              compensate.
            </span>
          </li>
          <li>
            <span>
              <b>Size</b> of the creature
            </span>
          </li>
          <li>
            <span>
              Flavorful abilities such as the lich's trait when it dies, it
              returns to its soul cage. This doesn't affect the lich's combat
              effectiviness, so it's a minor feature.
            </span>
          </li>
        </ul>
        <h4 id="rules/building-monsters/major-features" className="header">
          Major Features
        </h4>
        <p>
          Major features are more impactful traits or abilities that boost a
          monster's combat effectiviness. These can include:
        </p>
        <ul>
          <li>
            <span>
              Gaining a recharge ability. If the recharge ability deals damage,
              consult the expected damage from the monster tier table. In
              general, avoid giving a monster more than one recharge ability as
              its get too hard to track.
            </span>
          </li>
          <li>
            <span>
              Expanding an existing ability, such as adding an effect on a
              successful attack roll, increasing a condition's duration, or
              making an ability that affects an area create a dangerous zone.
              For example, a tank monster could taunt a hero (next turn ends) on
              a successful attack roll, or the tundra dragon's ice breath makes
              the affected zone a difficult zone for the scene.
            </span>
          </li>
          <li>
            <span>
              Resistance to physical damage. Unlike other damage resistances,
              physical damage is the most common, so it's rated as a major
              feature.
            </span>
          </li>
          <li>
            <span>
              Powerful traits such as an aura that deals fire damage to nearby
              foes or when shaken, the monster gains{" "}
              <Modifier type="f" count="1" /> to attack rolls.
            </span>
          </li>
        </ul>

        <h2 id="upgrade">Adjusting Monsters</h2>
        <p>
          Just like creating your own monsters, you can also adjust existing
          ones to be weaker or stronger. For example, maybe you want your tier 2
          heroes to face an adult volcanic dragon, but for it not to be a boss,
          so you adjust the dragon to a major threat. Or you want a tier 2 brain
          reaper to be a boss for your tier 1 heroes.
        </p>
        <h3
          id="rules/adjusting-monsters/adjusting-monsters-threat-level"
          className="header"
        >
          Adjusting Monster's Threat Level
        </h3>
        <p>
          The easiest adjustments are just to adjust a monster's threat level
          within the same tier. It's best to downgrade a monster to a lower
          threat level or upgrade by a threat level.
        </p>
        <ul>
          <li>
            <span>
              <b>Minion Monsters:</b> Minions are usually very basic and best
              left as minions.
            </span>
          </li>
          <li>
            <span>
              <b>Minor Monsters:</b> You can upgrade a minor monster to a
              standard monster by doubling their hit points and adding their
              tier to all of their damaging abilities. You can downgrade a minor
              monster to a minion by making their hit points match their
              proficiency bonus and their damaging abilities equal to their
              tier.
            </span>
          </li>
          <li>
            <span>
              <b>Standard Monsters:</b> You can upgrade a standard monster to a
              major monster by doubling their hit points and giving them a
              second turn per round. You can downgrade a standard monster to a
              minor monster by halving their hit points and decrease their
              damaging abilities by their tier.
            </span>
          </li>
          <li>
            <span>
              <b>Major Monsters:</b> You can upgrade a major monster to a boss
              monster by tripling their hit points. Add their proficiency bonus
              to all damage, or half for automatic damage. Make sure to give the
              new boss monster boss actions (see the previous section on
              creating your own boss actions). At the end of their turn, they
              can take direct damage equal to double their proficiency bonus to
              end a condition. You can downgrade a major monster to a standard
              monster by halving their hit points and giving them only one turn
              per round.
            </span>
          </li>
          <li>
            <span>
              <b>Boss Monsters:</b> To downgrade a boss monster to a major
              monster, divide their hit points by 3. Reduce regular damage by
              their proficiency bonus. For automatic damage, including ongoing
              damage and damage from dangerous zones, subtract their tier
              instead. Remove all boss actions and replace the Boss Monster
              trait with the Major Monster trait. The monster can no longer take
              direct damage to end an effect. They still take two nonconsecutive
              turns per round and deal half damage on failed attack rolls. The
              recommended number of major features stays the same.
            </span>
          </li>
        </ul>
        <h3
          id="rules/adjusting-monsters/adjusting-monsters-tier"
          className="header"
        >
          Adjusting Monster's Tier
        </h3>
        <p>
          You can adjust a monster's tier. It's best to only adjust a monster's
          tier by one level. For example, you can upgrade a tier 1 monster to a
          tier 2 monster, but not a tier 1 monster to a tier 3 monster as tier 3
          monsters are significantly more complex than tier 1 monsters. When
          adjusting a monster's tier, consult the below:
        </p>
        <ul>
          <li>
            <span>
              <b>Downgrade a Tier:</b> Decrease their defenses by 2, decrease
              their proficiency bonus by 2, and divide their damage by their
              original tier then multiply the damage by the lower tier. For hit
              points, follow the hit points by the new tier then adjust by the
              threat level and role.
            </span>
          </li>
          <li>
            <span>
              <b>Upgrade a Tier:</b> Increase their defenses by 2, increase
              their proficiency bonus by 2, and divide their damage by their
              original tier then multiply the damage by the higher tier. For hit
              points, follow the hit points by the new tier then adjust by the
              threat level and role.
            </span>
          </li>
          <li>
            <span>
              <b>Review:</b> When adjusting a monster's tier, review its unique
              abilities and traits for any other values that should scale with
              its new tier.
            </span>
          </li>
        </ul>

        <h2 id="hazards">Building Hazards</h2>
        <p>
          If you can't find a hazard from the{" "}
          <Link className="internal-link" to="/hazards">
            official hazards
          </Link>
          , then feel free to follow the same process as creating monsters:
          reflavoring or custom hazards. Fortunately, building custom hazards is
          simpler and quickler than building a monster.
        </p>
        <h3
          id="rules/building-hazards/determine-the-hazard-tier"
          className="header"
        >
          Determine the Hazard Tier
        </h3>
        <p>
          The first step is determining what tier is your new hazard. Usually
          the tier matches the same tier as your heroes. A hazard's tier
          determines their proficiency bonus and damage.
        </p>
        <ScrollableTable id="rules/hazard-tiers" label="Hazard tiers">
          <thead>
            <tr>
              <th>Tier</th>
              <th>PB</th>
              <th>Consequence</th>
              <th>Damage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>+2</td>
              <td>2</td>
              <td>melee 3, range 2, multi 1</td>
            </tr>
            <tr>
              <td>2</td>
              <td>+4</td>
              <td>4</td>
              <td>melee 6, range 4, multi 2</td>
            </tr>
            <tr>
              <td>3</td>
              <td>+6</td>
              <td>6</td>
              <td>melee 9, range 6, multi 3</td>
            </tr>
          </tbody>
        </ScrollableTable>
        <h4
          id="rules/building-hazards/consequences"
          className="header"
          style={{ marginTop: "20px" }}
        >
          Consequences
        </h4>
        <p>
          Whenever a hero gets a failure or partial success on a skill roll,
          they take damage of the listed amount. Usually just the hero that did
          poorly on the skill roll takes this damage, but you can rule all
          heroes take half the damage instead.
        </p>
        <h4 id="rules/building-hazards/damage" className="header">
          Damage
        </h4>
        <p>Hazards have three types of attacks that deal damage:</p>
        <ul>
          <li>
            <span>
              <b>Melee: </b> Melee attacks deal the most damage.
            </span>
          </li>
          <li>
            <span>
              <b>Range: </b> Range attacks deal slightly less damage.
            </span>
          </li>
          <li>
            <span>
              <b>Multi: </b> Multi attacks target multiple heroes, such as a
              fiery explosion.
            </span>
          </li>
        </ul>
        <h3
          id="rules/building-hazards/determine-the-threat-level"
          className="header"
        >
          Determine the Threat Level
        </h3>
        <p>
          Unlike monsters, hazards only have two threat levels: standard or
          major. All standard hazards have a countdown die of d4, while major
          hazards have a countdown die of d8. Like major monsters, major hazards
          get two turns per round.
        </p>
        <h3 id="rules/building-hazards/hazard-ability" className="header">
          Hazard Ability
        </h3>
        <p>
          Hazards generally have one action ability they can use on their turns
          and don't have maneuvers or reactions. The hazard's action ability
          usually come in the following variety:
        </p>
        <ul>
          <li>
            <span>
              Deal damage to a single creature either engaged to the hazard
              (melee) or a creature within 3 zones (range)
            </span>
          </li>
          <li>
            <span>
              Deal damage to 1d4+1 creatures within the hazard's zone or 1d4
              creatures in 1 zone within 3 zones (multi).
            </span>
          </li>
          <li>
            <span>
              Apply a negative condition or effect to a creature within 3 zones
              or 1d4+1 creatures within the hazard's zone.
            </span>
          </li>
          <li>
            <span>
              Summon a number of minion monsters equal to the hazard's
              proficiency bonus.
            </span>
          </li>
        </ul>
        <h3 id="rules/building-hazards/major-features" className="header">
          Major Features
        </h3>
        <p>
          Each hazard has a number of <b>major features</b> equal to the
          hazard's tier. Major hazards get an additional major feature. These
          features almost always expand the hazard's single ability, such as
          adding an effect on a successful attack roll, increasing a condition's
          duration, or making an ability that affects an area create a dangerous
          zone. For example, a hazard that deals psychic damage might now also
          taunt the target on a success or higher (next turn ends).
        </p>

        <h2 id="upgrade-hazards">Adjusting Hazards</h2>
        <p>
          Just like creating your own hazards, you can also adjust existing ones
          to be weaker or stronger.
        </p>
        <h3
          id="rules/adjusting-hazards/adjusting-hazards-threat-level"
          className="header"
        >
          Adjusting Hazard's Threat Level
        </h3>
        <p>
          The easiest adjustments are just to adjust a hazard's threat level
          within the same tier. It's best to downgrade a hazard to a lower
          threat level or upgrade by a threat level.
        </p>
        <ul>
          <li>
            <span>
              <b>Standard Hazards:</b> You can upgrade a standard hazard to a
              major hazard by increasing their countdown die size to d8 and
              giving them a second turn per round.
            </span>
          </li>
          <li>
            <span>
              <b>Major Hazards:</b> You can downgrade a major hazard to a
              standard hazard by halving their countdown die size to d4 and
              giving them only one turn per round.
            </span>
          </li>
        </ul>
        <h3
          id="rules/adjusting-hazards/adjusting-hazards-tier"
          className="header"
        >
          Adjusting Hazard's Tier
        </h3>
        <p>
          You can adjust a hazard's tier. It's best to only adjust a hazard's
          tier by one level. For example, you can upgrade a tier 1 hazard to a
          tier 2 hazard, but not a tier 1 hazard to a tier 3 hazard as tier 3
          hazards are significantly more complex than tier 1 hazards. When
          adjusting a hazard's tier, consult the below:
        </p>
        <ul>
          <li>
            <span>
              <b>Downgrade a Tier:</b> Decrease it's proficiency bonus by 2 and
              divide it's damage by it's original tier then multiply the damage
              by the lower tier.
            </span>
          </li>
          <li>
            <span>
              <b>Upgrade a Tier:</b> Increase it's proficiency bonus by 2 and
              divide it's damage by it's original tier then multiply the damage
              by the higher tier.
            </span>
          </li>
          <li>
            <span>
              <b>Review:</b> When adjusting a hazard's tier, also adjust its
              consequence damage and review any other numerical effects that
              should scale with its new tier.
            </span>
          </li>
        </ul>

        {/* <h2>Converting Monsters</h2> */}
      </div>
    </div>
  );
}

export default BuildingMonsters;
