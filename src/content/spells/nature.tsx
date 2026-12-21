import Monster from "../../components/Monster";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const natureSpells = [
  {
    id: "spell.nature.savage-claw",
    anchor: "nature-savage-claw",
    name: "Savage Claw",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "You lash out with your hand as it briefly transforms into a claw.",
      frequency: "Spell 0 (Nature)",
      target: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          creature
        </span>
      ),
      keywords: "Magical, Melee",
      defense: "Guard",
      damage: "3 physical damage per your tier",
      critical: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per your tier
        </span>
      ),
    },
  },
  {
    id: "spell.nature.vine-whip",
    anchor: "nature-vine-whip",
    name: "Vine Whip",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You conjure a vine that lashes at the target.",
      frequency: "Spell 0 (Nature)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      damage: "2 physical damage per your tier",
      keywords: "Magical, Range",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.nature.entangle",
    anchor: "nature-entangle",
    name: "Entangle",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You magically create an area of overgrown roots that wrap around anyone in the area.",
      frequency: "Spell 1 (Nature)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Targeted zones become difficult zones. When a creature enters or
            starts their turn in a targeted zone, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard, and on a success, the creature becomes seized
            (scene ends).
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.nature.shielding-tree",
    anchor: "nature-shielding-tree",
    name: "Shielding Tree",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You create a tree that protects you or your allies with its branches.",
      frequency: "Spell 1 (Nature)",
      duration: "Scene ends",
      keywords: "Magical, Range",
      effect:
        "You create a tree within 1 zone that has 6 hit points per spell tier and defenses of 8 + double the spell tier. If a friendly creature takes damage within the tree's zone, the tree instead takes the damage. If the damage reduces the tree to 0 hit points, the tree withers away and any remaining damage is dealt to the original target.",
    },
  },
  {
    id: "spell.nature.summon-nature-spirit",
    anchor: "nature-summon-nature-spirit",
    name: "Summon Nature Spirit",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a primal spirit, either a beast or plant-like creature.",
      frequency: "Spell 1 (Nature)",
      keywords: "Magical, Range, Summon",
      duration: "Focus until scene ends",
      effect:
        "You summon a primal spirit (air, water, land, or plant) within 1 zone.",
    },
    supplement: (
      <Monster
        name="Nature Spirit"
        type="Medium Animal or Plant"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="fly 1 (air only), swim 1 (water only)"
        summons
        accordion
        basicMelee="double ST physical or triple ST physical (land only)"
        traits={[
          {
            name: "Aquatic (water only)",
            description: "Spirit can breathe underwater.",
          },
          {
            name: "Reach (plant only)",
            description: (
              <span>
                Spirit treats anyone within their zone as{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Nature's Fury",
            trigger: "Nature spirit sees ally within their zone take damage",
            effect: (
              <span>
                Nature spirit can{" "}
                <Link className="internal-link" to="/combat-abilities#charge">
                  charge
                </Link>
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.nature.wild-morph",
    anchor: "nature-wild-morph",
    name: "Wild Morph",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor: "You alter a creature’s biology with that of an animal.",
      frequency: "Spell 1 (Nature)",
      keywords: "Magical",
      duration: "Scene ends",
      target: "1 creature per spell tier within your zone",
      effect: (
        <span>
          <span>Targets gain one of the same benefits:</span>
          <ul>
            <li>
              <span>Breathe underwater and swim speed 1</span>
            </li>
            <li>
              <span>
                <ToolTip preset="night" />
              </span>
            </li>
            <li>
              <span>Climb speed 1</span>
            </li>
            <li>
              <span>Increase land speed by +1</span>
            </li>
          </ul>
        </span>
      ),
    },
  },
  {
    id: "spell.nature.primal-transformation",
    anchor: "nature-primal-transformation",
    name: "Primal Transformation",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You transform a creature into an animal.",
      frequency: "Spell 2 (Nature)",
      keywords: "Magical, Range, Shapeshift",
      target: "1 creature within 2 zones",
      effect: (
        <span>
          <span>
            You transform the target into a large or smaller creature of your
            choice (scene ends) or (overcome ends) for unwilling targets. If the
            target is unwilling, then the spell only transforms them on a
            successful{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target’s Spirit. While transformed, they gain:
          </span>
          <ul>
            <li>
              <span>
                4{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                per the spell tier
              </span>
            </li>
            <li>
              <span>Guard = 10 + double the spell tier</span>
            </li>
            <li>
              <span>
                Natural melee weapons deal physical damage depending on the
                animal’s size: 2 for small, 3 for medium, or 4 for large
              </span>
            </li>
          </ul>
        </span>
      ),
    },
  },
  {
    id: "spell.nature.summon-faerie",
    anchor: "nature-summon-faerie",
    name: "Summon Faerie",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a faerie warrior from the green realm.",
      frequency: "Spell 2 (Nature)",
      keywords: "Magical, Range, Summon",
      duration: "Focus until scene ends",
      effect: "You summon a faerie warrior within 1 zone.",
    },
    supplement: (
      <Monster
        name="Faerie Warrior"
        type="Small Faerie"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="8 + double ST"
        res="10 + double ST"
        pb="double ST"
        speeds="fly 1"
        summons
        accordion
        basicMelee="double ST physical"
        basicRanged="double ST physical (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Sleepy Bow",
            keywords: "range, weapon",
            target: "1 creature within 3 zones",
            defense: "Guard",
            damage: "double ST physical damage",
            success: <span>Target's speed is halved (next turn ends)</span>,
          },
          {
            // basic: false,
            name: "Faerie Charm",
            keywords: "magical, range",
            target: "1 creature per spell tier within 3 zones",
            frequency: "Once per spell",
            defense: "Spirit",
            critical: <span>The success effect lasts for the scene</span>,
            success: (
              <span>
                Target can't use hostile abilities against you or your allies
                (next turn ends), but this effect ends early if you or your
                allies harm the target.
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            name: "Faerie Glamour",
            keywords: "magical",
            effect: (
              <span>
                Faerie warrior becomes{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  invisible
                </Link>{" "}
                (next turn ends), but this effect ends early if they use a
                hostile ability
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.nature.summon-kaiju",
    anchor: "nature-summon-kaiju",
    name: "Summon Kaiju",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a kaiju, a massive, rampaging monster whose arrival usually means doom for nearby civilizations.",
      frequency: "Spell 3 (Nature)",
      keywords: "Magical, Range, Summon",
      duration: "Focus until scene ends",
      effect: "You summon a kaiju within 3 zones.",
    },
    supplement: (
      <Monster
        name="Kaiju"
        type="Colossal Monstrosity"
        hp="10 per spell tier (ST)"
        evn="12 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="land 2"
        summons
        basicMelee="4 physical per ST"
        accordion
        actions={[
          {
            // basic: true,
            name: "Bite",
            keywords: "melee, weapon",
            target: (
              <span>
                1 creature{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                to the kaiju
              </span>
            ),
            defense: "Guard",
            damage: "4 physical damage per ST",
            success: (
              <span>
                Target is swallowed if they are huge or smaller. While
                swallowed, a target is{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  blinded
                </Link>
                ,{" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>
                , and takes 1{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage per ST. If a swallowed creature deals 4 or more
                damage per ST on a single turn, the kaiju throws up the target.
              </span>
            ),
          },
        ]}
      />
    ),
  },
] as const satisfies readonly BattleSpell[];
