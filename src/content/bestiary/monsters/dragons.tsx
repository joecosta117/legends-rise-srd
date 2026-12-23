import { Link } from "react-router-dom";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const dragons = [
  {
    anchor: "dragon-hatchling",
    description:
      "Dragon hatchlings are baby dragons that while young, are still quite dangerous.",
    tactics: (
      <span>
        Dragon hatchlings tend to fly away when action gets too scary. On each
        turn, a dragon hatchling uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or breath weapon if available.
      </span>
    ),
    primary: {
      id: "monster.dragon-hatchling",
      kind: "monster",
      name: "Dragon Hatchling",
      hp: 6,
      guard: 12,
      spirit: 10,
      speeds: "fly 1",
      pb: 2,
      size: "Medium",
      types: ["Dragon"],
      tier: 1,
      threat: "Minor",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      resistances: "elemental affinity damage type",
      traits: [
        {
          id: "trait.elemental-affinity",
          name: "Elemental Affinity",
          description:
            "Depending on the type of dragon, each hatchling is associated with one damage type: cold, fire, holy, lightning, necrotic, psychic, unholy, or toxic.",
        },
      ],
      actions: [
        {
          id: "action.breath-weapon",
          name: "Breath Weapon",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon hatchling's zone</span>,
          defense: "Guard",
          damage: "2 damage of the elemental affinity damage type",
        },
      ],
    },
  },
  {
    anchor: "flame-drake",
    description: "Flame drakes are wingless draconic beasts that radiate heat.",
    tactics: (
      <span>
        Flame drakes tend to stay far away to use fire spit. If they are near
        death, they charge the nearest enemy to explode near them.
      </span>
    ),
    primary: {
      id: "monster.flame-drake",
      kind: "monster",
      name: "Flame Drake",
      hp: 8,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Standard",
      role: "Artillery",
      vision: "night",
      resistances: "fire",
      weaknesses: "cold",
      traits: [
        {
          id: "trait.fiery-death",
          attackRoll: true,
          name: "Fiery Death",
          description:
            "When the flame drake is reduced to 0 hit points, it explodes. Make an attack roll against each creature's Guard within the drake's zone, dealing 3 fire damage.",
        },
      ],
      actions: [
        {
          id: "action.rend",
          name: "Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
        },
        {
          id: "action.fire-spit",
          name: "Fire Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 fire damage",
        },
      ],
    },
  },
  {
    anchor: "frost-drake",
    description:
      "Frost drakes are wingless draconic beasts that live in frigid environments.",
    tactics: (
      <span>
        Frost drakes tend to charge into combat to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , and then use rend. If they are near death, they charge the nearest
        enemy to explode near them.
      </span>
    ),
    primary: {
      id: "monster.frost-drake",
      kind: "monster",
      name: "Frost Drake",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      vision: "night",
      resistances: "cold",
      weaknesses: "fire",
      traits: [
        {
          id: "trait.chilly-death",
          attackRoll: true,
          name: "Chilly Death",
          description:
            "When the frost drake is reduced to 0 hit points, it explodes. Make an attack roll against each creature's Guard within the drake's zone, dealing 3 cold damage.",
        },
      ],
      actions: [
        {
          id: "action.rend",
          name: "Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
        },
        {
          id: "action.cold-spit",
          name: "Cold Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 cold damage",
        },
      ],
    },
  },
  {
    anchor: "poison-drake",
    description:
      "Poison drakes are wingless draconic beasts that live in tropical environments.",
    tactics: (
      <span>
        Poison drakes tend to charge into combat to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , and then use rend. If they are near death, they charge the nearest
        enemy to explode near them.
      </span>
    ),
    primary: {
      id: "monster.poison-drake",
      kind: "monster",
      name: "Poison Drake",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      vision: "night",
      resistances: "toxic",
      traits: [
        {
          id: "trait.poison-death",
          attackRoll: true,
          name: "Poison Death",
          description:
            "When the poison drake is reduced to 0 hit points, it explodes. Make an attack roll against each creature's Guard within the drake's zone, dealing 3 toxic damage.",
        },
      ],
      actions: [
        {
          id: "action.rend",
          name: "Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.venom-spit",
          name: "Venom Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "young-volcanic-dragon",
    description:
      "The fiery volcanic dragons live in mountains, especially volcanoes. Their temper is like a volcano, slow to erupt, but once angry, volcanic dragons carve a path of destruction against their foes.",
    tactics: (
      <span>
        Young volcanic dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . Volcanic dragon always uses its volcanic breath if possible.
      </span>
    ),
    primary: {
      id: "monster.young-volcanic-dragon",
      kind: "monster",
      name: "Young Volcanic Dragon",
      hp: 24,
      guard: 14,
      spirit: 10,
      speeds: "fly 1",
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Tank",
      vision: "night",
      resistances: "fire",
      weaknesses: "cold",
      traits: [majorMonster],
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.volcanic-breath",
          name: "Volcanic Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Guard",
          damage: "3 fire damage",
        },
      ],
      reactions: [
        {
          id: "reaction.tail-lash",
          attackRoll: true,
          name: "Tail Lash",
          trigger: (
            <span>
              The dragon sees a creature{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
              , or use a range or magical ability within the dragon's zone
            </span>
          ),
          effect:
            "The dragon can strike the triggering creature even if they aren't engaged to the dragon",
        },
      ],
    },
  },
  {
    anchor: "adult-volcanic-dragon",
    description:
      "The fiery volcanic dragons live in mountains, especially volcanoes. Their temper is like a volcano, slow to erupt, but once angry, volcanic dragons carve a path of destruction against their foes.",
    tactics: (
      <span>
        Adult volcanic dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . Volcanic dragon always uses its volcanic breath if possible. Smarter
        than young dragons, the volcanic dragon will grab a creature than fly
        away to drop them or fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-volcanic-dragon",
      kind: "monster",
      name: "Adult Volcanic Dragon",
      hp: 180,
      guard: 16,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      speeds: "fly 1",
      threat: "Boss",
      role: "Tank",
      vision: "night",
      resistances: "fire",
      weaknesses: "cold",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.volcanic-breath",
          name: "Volcanic Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and one adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "10 fire damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.tail-lash",
          attackRoll: true,
          name: "Tail Lash",
          trigger: (
            <span>
              The dragon sees a creature{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
              , or use a range or magical ability within the dragon's zone
            </span>
          ),
          effect: "The dragon can strike the triggering creature",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.volcanic-quake",
          name: "Volcanic Quake",
          round: "3",
          keywords: "range",
          target: (
            <span>All creatures in 2 zones within 3 zones of the dragon</span>
          ),
          defense: "Guard",
          damage: "10 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.raise-the-heat",
          name: "Raise the Heat",
          round: "5",
          keywords: "aura",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon's current zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 fire damage)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-volcanic-dragon",
    description:
      "The fiery volcanic dragons live in mountains, especially volcanoes. Their temper is like a volcano, slow to erupt, but once angry, volcanic dragons carve a path of destruction against their foes.",
    tactics: (
      <span>
        Ancient volcanic dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . Volcanic dragon always uses its volcanic breath if possible. Smarter
        than young dragons, the volcanic dragon will grab a creature than fly
        away to drop them or fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-volcanic-dragon",
      kind: "monster",
      name: "Ancient Volcanic Dragon",
      hp: 324,
      guard: 18,
      spirit: 14,
      pb: 6,
      speeds: "fly 2",
      size: "Colossal",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Tank",
      vision: "night",
      resistances: "fire",
      weaknesses: "cold",
      traits: [bossMonster],
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      actions: [
        {
          id: "action.volcanic-breath",
          name: "Volcanic Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and one adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "15 fire damage",
          success: (
            <span>
              3{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
          effect: (
            <span>
              The targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (6 fire damage) for the scene.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.tail-lash",
          attackRoll: true,
          name: "Tail Lash",
          trigger: (
            <span>
              The dragon sees a creature{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
              , or use a range or magical ability within 1 zone
            </span>
          ),
          effect: "The dragon can strike the triggering creature",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends), and while hindered, the target loses any
              resistance to fire damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.volcanic-quake",
          name: "Volcanic Quake",
          round: "3",
          keywords: "range",
          target: (
            <span>All creatures in 3 zones within 3 zones of the dragon</span>
          ),
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.raise-the-heat",
          name: "Raise the Heat",
          round: "5",
          keywords: "aura",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon's current zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (9 fire damage)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "young-tundra-dragon",
    description:
      "The frigid tundra dragons live in cold edges of the world. They slumber often to preserve their energy, but once awoken, their anger is great, especially against thieves and intruders into their domain.",
    tactics: (
      <span>
        Young tundra dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . A tundra dragon always uses its glacial breath if possible.
      </span>
    ),
    primary: {
      id: "monster.young-tundra-dragon",
      kind: "monster",
      name: "Young Tundra Dragon",
      hp: 24,
      guard: 12,
      speeds: "fly 1",
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.glacial-breath",
          name: "Glacial Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Guard",
          damage: "3 cold damage",
        },
      ],
      reactions: [
        {
          id: "reaction.numbing-blood-spray",
          name: "Numbing Blood Spray",
          trigger: <span>The dragon takes damage</span>,
          effect:
            "All other creatures within the dragon's zone take 1 cold damage",
        },
      ],
    },
  },
  {
    anchor: "adult-tundra-dragon",
    description:
      "The frigid tundra dragons live in cold edges of the world. They slumber often to preserve their energy, but once awoken, their anger is great, especially against thieves and intruders into their domain.",
    tactics: (
      <span>
        Adult tundra dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . A tundra dragon always uses its glacial breath if possible. Smarter
        than young dragons, the tundra dragon will grab a creature than fly away
        to drop them or fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-tundra-dragon",
      kind: "monster",
      name: "Adult Tundra Dragon",
      hp: 180,
      guard: 14,
      speeds: "fly 1",
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.glacial-breath",
          name: "Glacial Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "10 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.numbing-blood-spray",
          name: "Numbing Blood Spray",
          trigger: <span>The dragon takes damage</span>,
          effect:
            "All other creatures within the dragon's zone take 4 cold damage",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.chilling-winds",
          name: "Chilling Winds",
          round: "3",
          keywords: "range",
          target: (
            <span>All creatures in 2 zones within 3 zones of the dragon</span>
          ),
          defense: "Guard",
          damage: "10 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.furious-thrash",
          attackRoll: true,
          name: "Furious Thrash",
          round: "5",
          effect:
            "The dragon uses strike against each creature within their zone.",
        },
      ],
    },
  },
  {
    anchor: "ancient-tundra-dragon",
    description:
      "The frigid tundra dragons live in cold edges of the world. They slumber often to preserve their energy, but once awoken, their anger is great, especially against thieves and intruders into their domain.",
    tactics: (
      <span>
        Ancient tundra dragons tend to charge to the toughest enemy to{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        them then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . A tundra dragon always uses its glacial breath if possible. Smarter
        than young dragons, the tundra dragon will grab a creature than fly away
        to drop them or fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-tundra-dragon",
      kind: "monster",
      name: "Ancient Tundra Dragon",
      hp: 324,
      guard: 16,
      spirit: 14,
      speeds: "fly 2",
      pb: 6,
      size: "Colossal",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "cold",
      weaknesses: "fire",
      traits: [bossMonster],
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      actions: [
        {
          id: "action.glacial-breath",
          name: "Glacial Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "15 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          effect: (
            <span>
              Targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zones
              </Link>{" "}
              that don't affect the dragon
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.numbing-blood-spray",
          name: "Numbing Blood Spray",
          trigger: <span>The dragon takes damage</span>,
          effect:
            "All other creatures within the dragon's zone take 6 cold damage",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to cold damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.chilling-winds",
          name: "Chilling Winds",
          round: "3",
          keywords: "range",
          target: (
            <span>All creatures in 3 zones within 3 zones of the dragon</span>
          ),
          defense: "Guard",
          damage: "15 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.furious-thrash",
          attackRoll: true,
          name: "Furious Thrash",
          round: "5",
          effect:
            "The dragon uses strike against each creature within their zone.",
        },
      ],
    },
  },
  {
    anchor: "young-storm-dragon",
    description:
      "The impetuous storm dragons live high up in mountains and the clouds. As their name suggests, storm dragons are chaotic in temperament and often a symbol of fear in the skies for smaller mortals.",
    tactics: (
      <span>
        Young storm dragons tend to fly far from the heroes to use lightning
        spit or lightning breath if available.
      </span>
    ),
    primary: {
      id: "monster.young-storm-dragon",
      kind: "monster",
      name: "Young Storm Dragon",
      hp: 16,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Artillery",
      vision: "night",
      resistances: "lightning",
      speeds: "fly 1",
      traits: [majorMonster],
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.lightning-spit",
          name: "Lightning Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "3 lightning damage",
          success:
            "lightning arcs to another creature within the original target's zone, dealing 1 lightning damage",
        },
        {
          id: "action.lightning-breath",
          name: "Lightning Breath",
          keywords: "range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "4 lightning damage",
        },
      ],
    },
  },
  {
    anchor: "adult-storm-dragon",
    description:
      "The impetuous storm dragons live high up in mountains and the clouds. As their name suggests, storm dragons are chaotic in temperament and often a symbol of fear in the skies for smaller mortals.",
    tactics: (
      <span>
        Adult storm dragons tend to fly far from the heroes to use lightning
        spit or lightning breath if available. Smarter than young dragons, the
        adult storm dragon will fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-storm-dragon",
      kind: "monster",
      name: "Adult Storm Dragon",
      hp: 132,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Artillery",
      vision: "night",
      resistances: "lightning",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.lightning-spit",
          name: "Lightning Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "10 lightning damage",
          success:
            "lightning arcs to another creature within the original target's zone, dealing 2 lightning damage",
        },
        {
          id: "action.wing-gust",
          name: "Wing Gust",
          keywords: "range",
          target: <span>1d4 creatures within 3 zones</span>,
          defense: "Guard",
          damage: "8 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.lightning-breath",
          name: "Lightning Breath",
          keywords: "range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "12 lightning damage",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.tornado",
          attackRoll: true,
          name: "Tornado",
          round: "3",
          duration: "Scene ends",
          keywords: "range",
          target: <span>1 zone within 3 zones</span>,
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (4 physical damage). When a creature takes this damage, the dragon
              makes an attack roll against the creature's Guard. On a success,
              the creature is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends). As a maneuver, the dragon can move the tornado
              one zone, moving its difficult and dangerous zone effects with it.
            </span>
          ),
        },
        {
          id: "boss-action.thunder-cloud",
          name: "Thunder Cloud",
          round: "5",
          keywords: "range",
          target: "All creatures in 2 zones within 3 zones",
          defense: "Guard",
          damage: "12 lightning damage",
        },
      ],
    },
  },
  {
    anchor: "ancient-storm-dragon",
    description:
      "The impetuous storm dragons live high up in mountains and the clouds. As their name suggests, storm dragons are chaotic in temperament and often a symbol of fear in the skies for smaller mortals.",
    tactics: (
      <span>
        Ancient storm dragons tend to fly far from the heroes to use lightning
        spit or lightning breath if available. Smarter than young dragons, the
        ancient storm dragon will fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-storm-dragon",
      kind: "monster",
      name: "Ancient Storm Dragon",
      hp: 252,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Huge",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Artillery",
      vision: "night",
      resistances: "lightning",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.lightning-spit",
          name: "Lightning Spit",
          keywords: "range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "15 lightning damage",
          success:
            "lightning arcs to another creature within the original target's zone, dealing 3 lightning damage",
        },
        {
          id: "action.wing-gust",
          name: "Wing Gust",
          keywords: "range",
          target: <span>1d4 creatures within 3 zones</span>,
          defense: "Guard",
          damage: "12 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.lightning-breath",
          name: "Lightning Breath",
          keywords: "range, recharge",
          target: (
            <span>All creatures in 2 connected zones within 3 zones</span>
          ),
          defense: "Guard",
          damage: "18 lightning damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, targets lose their resistance
              to lightning damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.tornado",
          attackRoll: true,
          name: "Tornado",
          round: "3",
          duration: "Scene ends",
          keywords: "range",
          target: <span>1 zone within 3 zones</span>,
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 physical damage). When a creature takes this damage, the dragon
              makes an attack roll against the creature's Guard. On a success,
              the creature is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends). As a maneuver, the dragon can move the tornado
              one zone, moving its difficult and dangerous zone effects with it.
            </span>
          ),
        },
        {
          id: "boss-action.thunder-cloud",
          name: "Thunder Cloud",
          round: "5",
          keywords: "range",
          target: "All creatures in 3 zones within 3 zones",
          defense: "Guard",
          damage: "18 lightning damage",
        },
      ],
    },
  },
  {
    anchor: "young-swamp-dragon",
    description:
      "The cunning swamp dragons live in marshes and swamps. Swamp dragons stalk their prey through swampy water and can quickly escape from harm within their domain.",
    tactics: (
      <span>
        Young swamp dragons start fights with corrosive breath before rushing
        heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . If the heroes aren't acquatic, the swamp dragon will utilize any
        nearby water to their advantage.
      </span>
    ),
    primary: {
      id: "monster.young-swamp-dragon",
      kind: "monster",
      name: "Young Swamp Dragon",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Skirmisher",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 1, swim 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: <span>The dragon can breath underwater.</span>,
        },
      ],
      actions: [
        {
          id: "action.corrosive-breath",
          name: "Corrosive Breath",
          keywords: "range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "3 toxic damage",
        },
      ],
      reactions: [
        {
          id: "reaction.slither-away",
          name: "Slither Away",
          trigger: "Dragon takes damage",
          effect: (
            <span>
              Dragon can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-swamp-dragon",
    description:
      "The cunning swamp dragons live in marshes and swamps. Swamp dragons stalk their prey through swampy water and can quickly escape from harm within their domain.",
    tactics: (
      <span>
        Adult swamp dragons start fights with corrosive breath before rushing
        heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . If the heroes aren't acquatic, the swamp dragon will utilize any
        nearby water to their advantage. Smarter than young dragons, the adult
        swamp dragon will fly or swim away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-swamp-dragon",
      kind: "monster",
      name: "Adult Swamp Dragon",
      hp: 156,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Skirmisher",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 1, swim 1",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: <span>The dragon can breath underwater.</span>,
        },
      ],
      actions: [
        {
          id: "action.corrosive-breath",
          name: "Corrosive Breath",
          keywords: "range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "10 toxic damage",
          success: (
            <span>
              4{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.slither-away",
          name: "Slither Away",
          trigger: "Dragon takes damage",
          effect: (
            <span>
              Dragon can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.creeping-marsh",
          attackRoll: true,
          name: "Creeping Marsh",
          round: "3",
          duration: "Scene ends",
          keywords: "range",
          target: <span>2 zones within 3 zones</span>,
          effect: (
            <span>
              Targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zones
              </Link>{" "}
              that do not affect the dragon. Putrid fumes fill the targeted
              zones, and when a creature other than the dragon enters or starts
              their turn in the targeted zones, the dragon makes an attack roll
              against their Guard. On a success, the target is hindered (next
              turn ends).
            </span>
          ),
        },
        {
          id: "boss-action.acid-rain",
          name: "Acid Rain",
          round: "5",
          keywords: "range",
          target: "All creatures in 2 zones within 3 zones",
          defense: "Guard",
          damage: "8 toxic damage",
          success: (
            <span>
              4{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-swamp-dragon",
    description:
      "The cunning swamp dragons live in marshes and swamps. Swamp dragons stalk their prey through swampy water and can quickly escape from harm within their domain.",
    tactics: (
      <span>
        Ancient swamp dragons start fights with corrosive breath before rushing
        heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . If the heroes aren't acquatic, the swamp dragon will utilize any
        nearby water to their advantage. Smarter than young dragons, the ancient
        swamp dragon will fly or swim away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-swamp-dragon",
      kind: "monster",
      name: "Ancient Swamp Dragon",
      hp: 288,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Skirmisher",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 2, swim 2",
      traits: [
        bossMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: <span>The dragon can breath underwater.</span>,
        },
      ],
      actions: [
        {
          id: "action.rend",
          name: "Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "18 physical damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
        {
          id: "action.corrosive-breath",
          name: "Corrosive Breath",
          keywords: "range, recharge",
          target: (
            <span>All creatures in 2 connected zones within 3 zones</span>
          ),
          defense: "Guard",
          damage: "15 toxic damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.slither-away",
          name: "Slither Away",
          trigger: "Dragon takes damage",
          effect: (
            <span>
              Dragon can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to toxic damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.creeping-marsh",
          attackRoll: true,
          name: "Creeping Marsh",
          round: "3",
          duration: "Scene ends",
          keywords: "range",
          target: <span>3 zones within 3 zones</span>,
          effect: (
            <span>
              Targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zones
              </Link>{" "}
              that do not affect the dragon. Putrid fumes fill the targeted
              zones, and when a creature other than the dragon enters or starts
              their turn in the targeted zones, the dragon makes an attack roll
              against their Guard. On a success, the target is hindered (next
              turn ends).
            </span>
          ),
        },
        {
          id: "boss-action.acid-rain",
          name: "Acid Rain",
          round: "5",
          keywords: "range",
          target: "All creatures in 3 zones within 3 zones",
          defense: "Guard",
          damage: "12 toxic damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "young-forest-dragon",
    description:
      "The crafty forest dragons live in deep forests and rarely seen by civilization. Forest dragons are the rulers of their domain, depending fealty from other forest denizens. Some forest dragons rule as a petty tyrant while others rule more justly.",
    tactics: (
      <span>
        Young forest dragons will rush the heroes to use poisonous rend or
        venomous breath if available. Each turn, the forest dragon will use
        overgrowth to keep heroes from escaping.
      </span>
    ),
    primary: {
      id: "monster.young-forest-dragon",
      kind: "monster",
      name: "Young Forest Dragon",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.poisonous-rend",
          name: "Poisonous Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.venomous-breath",
          name: "Venomous Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Guard",
          damage: "3 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.overgrowth",
          name: "Overgrowth",
          target: "1 zone within 2 zones",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              until the start of the dragon's next turn
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-forest-dragon",
    description:
      "The crafty forest dragons live in deep forests and rarely seen by civilization. Forest dragons are the rulers of their domain, depending fealty from other forest denizens. Some forest dragons rule as a petty tyrant while others rule more justly.",
    tactics: (
      <span>
        Adult forest dragons will rush the heroes to use poisonous rend or
        venomous breath if available. Each turn, the forest dragon will use
        overgrowth to keep heroes from escaping. Smarter than young dragons, the
        adult forest dragon will fly or swim away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-forest-dragon",
      kind: "monster",
      name: "Adult Forest Dragon",
      hp: 156,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.poisonous-rend",
          name: "Poisonous Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "10 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.venomous-breath",
          name: "Venomous Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "10 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.overgrowth",
          attackRoll: true,
          name: "Overgrowth",
          target: "1 zone within 2 zones",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              until the start of the dragon's next turn that doesn't affect the
              dragon. When an enemy starts in or enters the targeted zones, the
              dragon can make an attack roll against the enemy's Guard. On a
              success, the target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.animated-vines",
          name: "Animated Vines",
          round: "3",
          keywords: "magical, range",
          target: <span>2 creatures within 3 zones</span>,
          defense: "Guard",
          partial: "seized (next turn ends)",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends) and while seized, the target takes 4{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
          critical:
            "Same as a success, and the targets can be pulled to become engaged to the dragon",
        },
        {
          id: "boss-action.mushroom-spore-toxin",
          attackRoll: true,
          name: "Mushroom Spore Toxin",
          round: "5",
          keywords: "range",
          target: "2 zones within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              Targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (4 toxic damage). When a creature takes this damage, the dragon
              can make an attack roll against the creature's Guard. On a
              success, the target falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              from coughing.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-forest-dragon",
    description:
      "The crafty forest dragons live in deep forests and rarely seen by civilization. Forest dragons are the rulers of their domain, depending fealty from other forest denizens. Some forest dragons rule as a petty tyrant while others rule more justly.",
    tactics: (
      <span>
        Ancient forest dragons will rush the heroes to use poisonous rend or
        venomous breath if available. Each turn, the forest dragon will use
        overgrowth to keep heroes from escaping. Smarter than young dragons, the
        ancient forest dragon will fly or swim away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-forest-dragon",
      kind: "monster",
      name: "Ancient Forest Dragon",
      hp: 288,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "toxic",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.poisonous-rend",
          name: "Poisonous Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.venomous-breath",
          name: "Venomous Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Guard",
          damage: "15 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.overgrowth",
          attackRoll: true,
          name: "Overgrowth",
          target: "1 zone within 2 zones",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              until the start of the dragon's next turn that doesn't affect the
              dragon. When an enemy starts in or enters the targeted zones, the
              dragon can make an attack roll against the enemy's Guard. On a
              success, the target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to toxic damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.animated-vines",
          name: "Animated Vines",
          round: "3",
          keywords: "magical, range",
          target: <span>3 creatures within 3 zones</span>,
          defense: "Guard",
          partial: "seized (next turn ends)",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends) and while seized, the target takes 6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
          critical:
            "Same as a success, and the targets can be pulled to become engaged to the dragon",
        },
        {
          id: "boss-action.mushroom-spore-toxin",
          attackRoll: true,
          name: "Mushroom Spore Toxin",
          round: "5",
          keywords: "range",
          target: "3 zones within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              Targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (6 toxic damage). When a creature takes this damage, the dragon
              can make an attack roll against the creature's Guard. On a
              success, the target falls{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              from coughing.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "young-infernal-dragon",
    description:
      "The diabolical infernal dragons reside in the hellish lower realms among the demons and tortured souls. Infernal dragons sometimes serve demon lords, while ancient infernal dragons command domains of their own.",
    tactics: (
      <span>
        Young infernal dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or hellfire breath if available, as well as{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>
        , or{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.young-infernal-dragon",
      kind: "monster",
      name: "Young Infernal Dragon",
      hp: 24,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Large",
      types: ["Dragon", "Fiend"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.profane-aura",
          name: "Profane Aura",
          description: (
            <span>
              The dragon's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (1 unholy damage) to enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hellfire-breath",
          name: "Hellfire Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Spirit",
          damage: "2 unholy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-infernal-dragon",
    description:
      "The diabolical infernal dragons reside in the hellish lower realms among the demons and tortured souls. Infernal dragons sometimes serve demon lords, while ancient infernal dragons command domains of their own.",
    tactics: (
      <span>
        Adult infernal dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or hellfire breath if available, as well as expand aura. Smarter than
        young dragons, the adult infernal dragon will fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.adult-infernal-dragon",
      kind: "monster",
      name: "Adult Infernal Dragon",
      hp: 180,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Huge",
      types: ["Dragon", "Fiend"],
      tier: 2,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      speeds: "fly 1",
      traits: [
        bossMonster,
        {
          id: "trait.profane-aura",
          name: "Profane Aura",
          description: (
            <span>
              The dragon's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (4 unholy damage) to enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hellfire-breath",
          name: "Hellfire Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "8 unholy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.expand-aura",
          name: "Expand Aura",
          effect: "The dragon's profane aura's radius expands by 1 zone.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.summon-demons",
          name: "Summon Demons",
          round: "3",
          keywords: "magical, range",
          effect: "The dragon conjures 5 horned demons within 2 zones",
        },
        {
          id: "boss-action.none-shall-escape",
          name: "None Shall Escape",
          round: "5",
          effect:
            "The dragon's profane aura expands to affect the entire battlefield and the damage doubles.",
        },
      ],
    },
  },
  {
    anchor: "ancient-infernal-dragon",
    description:
      "The diabolical infernal dragons reside in the hellish lower realms among the demons and tortured souls. Infernal dragons sometimes serve demon lords, while ancient infernal dragons command domains of their own.",
    tactics: (
      <span>
        Ancient infernal dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or hellfire breath if available, as well as expand aura. Smarter than
        young dragons, the ancient infernal dragon will fly away to escape harm.
      </span>
    ),
    primary: {
      id: "monster.ancient-infernal-dragon",
      kind: "monster",
      name: "Ancient Infernal Dragon",
      hp: 324,
      guard: 15,
      spirit: 15,
      pb: 6,
      size: "Colossal",
      types: ["Dragon", "Fiend"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.profane-aura",
          name: "Profane Aura",
          description: (
            <span>
              The dragon's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 unholy damage) to enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hellfire-breath",
          name: "Hellfire Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "12 unholy damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.expand-aura",
          name: "Expand Aura",
          effect: "The dragon's profane aura's radius expands by 1 zone.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to fire damage or unholy damage
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.summon-demons",
          name: "Summon Demons",
          round: "3",
          keywords: "magical, range",
          effect: "The dragon conjures 6 winged demons within 2 zones",
        },
        {
          id: "boss-action.none-shall-escape",
          name: "None Shall Escape",
          round: "5",
          effect:
            "The dragon's profane aura expands to affect the entire battlefield and the damage doubles.",
        },
      ],
    },
  },
  {
    anchor: "young-void-dragon",
    description:
      "The strange void dragons are an engima. Some believe they were originally dragons captured by the aberrants of the void realm, while others argue void dragons were born in the void realm. Either way, void dragons are dragons shaped by the eldritch powers of the void realm and often seek to spread the realm's maddening influence into other realms.",
    tactics: (
      <span>
        Young void dragons will rush the heroes to use void rend or void breath
        if available, as well as gaze of madness as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.young-void-dragon",
      kind: "monster",
      name: "Young Void Dragon",
      hp: 20,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Large",
      types: ["Dragon", "Aberration"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      resistances: "cold, psychic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.void-rend",
          name: "Void Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.void-breath",
          name: "Void Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Spirit",
          damage: "3 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.gaze-of-madness",
          name: "Gaze of Madness",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but confused (overcome ends)",
          success: (
            <span>
              Target is confused (next turn ends). While confused, they must use
              an action to{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , or use a tier 0 battle spell against their closest eligible
              ally, if any.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-void-dragon",
    description:
      "The strange void dragons are an engima. Some believe they were originally dragons captured by the aberrants of the void realm, while others argue void dragons were born in the void realm. Either way, void dragons are dragons shaped by the eldritch powers of the void realm and often seek to spread the realm's maddening influence into other realms.",
    tactics: (
      <span>
        Adult void dragons will rush the heroes to use void rend or void breath
        if available, as well as gaze of madness as their maneuver. Smarter than
        young dragons, adult void dragons will fly away from fights if they are
        weak.
      </span>
    ),
    primary: {
      id: "monster.adult-void-dragon",
      kind: "monster",
      name: "Adult Void Dragon",
      hp: 156,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Huge",
      types: ["Dragon", "Aberration"],
      tier: 2,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "cold, psychic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.void-rend",
          name: "Void Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "10 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.void-breath",
          name: "Void Breath",
          keywords: "range, recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "10 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.gaze-of-madness",
          name: "Gaze of Madness",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but confused (overcome ends)",
          success: (
            <span>
              Target is confused (next turn ends). While confused, they must use
              an action to{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , or use a tier 0 battle spell against their closest eligible
              ally, if any.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.void-rift",
          attackRoll: true,
          name: "Void Rift",
          round: "3",
          keywords: "magical, range",
          target: "1 zone within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (4 cold damage). When an enemy enters or starts their turn in a
              zone adjacent to the targeted zone, the dragon makes an attack
              roll against the enemy's Guard. On a success, the enemy is pulled
              into the targeted zone.
            </span>
          ),
        },
        {
          id: "boss-action.there-is-no-escaping-the-void",
          name: "There is No Escaping the Void",
          round: "5",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          damage: "10 arcane damage",
          success: (
            <span>
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                Teleported
              </Link>{" "}
              to the void rift
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-void-dragon",
    description:
      "The strange void dragons are an engima. Some believe they were originally dragons captured by the aberrants of the void realm, while others argue void dragons were born in the void realm. Either way, void dragons are dragons shaped by the eldritch powers of the void realm and often seek to spread the realm's maddening influence into other realms.",
    tactics: (
      <span>
        Ancient void dragons will rush the heroes to use void rend or void
        breath if available, as well as gaze of madness as their maneuver.
        Smarter than young dragons, ancient void dragons will fly away from
        fights if they are weak.
      </span>
    ),
    primary: {
      id: "monster.ancient-void-dragon",
      kind: "monster",
      name: "Ancient Void Dragon",
      hp: 288,
      guard: 15,
      spirit: 15,
      pb: 6,
      size: "Colossal",
      types: ["Dragon", "Aberration"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "cold, psychic",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.maddening-whispers",
          name: "Maddening Whispers",
          description:
            "When a hindered creature or creature confused by gaze of madness starts their turn within the dragon's sight, they take 6 psychic damage as the void whispers oblivion into their mind.",
        },
      ],
      actions: [
        {
          id: "action.void-rend",
          name: "Void Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.void-breath",
          name: "Void Breath",
          keywords: "range, recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "15 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.gaze-of-madness",
          name: "Gaze of Madness",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but confused (overcome ends)",
          success: (
            <span>
              Target is confused (next turn ends). While confused, they must use
              an action to{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , or use a tier 0 battle spell against their closest eligible
              ally, if any.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to cold and psychic damage.
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.void-rift",
          attackRoll: true,
          name: "Void Rift",
          round: "3",
          keywords: "magical, range",
          target: "1 zone within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (6 cold damage). When an enemy enters or starts their turn in a
              zone adjacent to the targeted zone, the dragon makes an attack
              roll against the enemy's Guard. On a success, the enemy is pulled
              into the targeted zone.
            </span>
          ),
        },
        {
          id: "boss-action.there-is-no-escaping-the-void",
          name: "There is No Escaping the Void",
          round: "5",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          damage: "15 arcane damage",
          success: (
            <span>
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                Teleported
              </Link>{" "}
              to the void rift
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "young-umbral-dragon",
    description:
      "The elusive umbral dragons live in the dangerous shadow realm, where undead shadows and other horrors dwell. Older umbral dragons often rule over their own domains within the shadow realm or sometimes venture into the mortal realm to spread gloom and darkness.",
    tactics: (
      <span>
        Young umbral dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or shadow breath if available, as well as create darkness around
        themselves as their maneuver, using the cover from darkness to enable
        shadow lurk.
      </span>
    ),
    primary: {
      id: "monster.young-umbral-dragon",
      kind: "monster",
      name: "Young Umbral Dragon",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Skirmisher",
      vision: "night",
      resistances: "necrotic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the dragon is{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>
              .
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.shadow-breath",
          name: "Shadow Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Spirit",
          damage: "3 necrotic damage",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.create-darkness",
          name: "Create Darkness",
          keywords: "magical, range",
          duration: "End of the dragon's next turn",
          target: "1 zone within 2 zones",
          effect: "Targeted zone is filled with darkness",
        },
      ],
      reactions: [
        {
          id: "reaction.shadow-lurk",
          name: "Shadow Lurk",
          trigger: (
            <span>
              The dragon ends its turn with{" "}
              <Link className="internal-link" to="/rules/combat#cover">
                cover
              </Link>
            </span>
          ),
          effect: (
            <span>
              The dragon becomes{" "}
              <Link className="internal-link" to="/rules/combat#hidden">
                hidden
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-umbral-dragon",
    description:
      "The elusive umbral dragons live in the dangerous shadow realm, where undead shadows and other horrors dwell. Older umbral dragons often rule over their own domains within the shadow realm or sometimes venture into the mortal realm to spread gloom and darkness.",
    tactics: (
      <span>
        Adult umbral dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or shadow breath if available, as well as create darkness around
        themselves as their maneuver, using the cover from darkness to enable
        shadow lurk. Smarter than young dragons, adult umbral dragons will fly
        away when weak.
      </span>
    ),
    primary: {
      id: "monster.adult-umbral-dragon",
      kind: "monster",
      name: "Adult Umbral Dragon",
      hp: 156,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon"],
      tier: 2,
      threat: "Boss",
      role: "Skirmisher",
      vision: "night",
      resistances: "necrotic",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the dragon is{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>
              .
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.shadow-breath",
          name: "Shadow Breath",
          keywords: "range, recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "10 necrotic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.create-darkness",
          name: "Create Darkness",
          keywords: "magical, range",
          duration: "End of the dragon's next turn",
          target: "1 zone within 2 zones",
          effect: "Targeted zone is filled with darkness",
        },
      ],
      reactions: [
        {
          id: "reaction.shadow-lurk",
          name: "Shadow Lurk",
          trigger: (
            <span>
              The dragon ends its turn with{" "}
              <Link className="internal-link" to="/rules/combat#cover">
                cover
              </Link>
            </span>
          ),
          effect: (
            <span>
              The dragon becomes{" "}
              <Link className="internal-link" to="/rules/combat#hidden">
                hidden
              </Link>
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.grasping-shadows",
          attackRoll: true,
          name: "Grasping Shadows",
          round: "3",
          keywords: "magical, range",
          target: "2 zones within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (4 necrotic damage). When a creature takes this damage, the dragon
              can make an attack roll against the creature's Spirit. On a
              success, the creature is seized (next turn ends) from shadowy
              claws.
            </span>
          ),
        },
        {
          id: "boss-action.umbral-veil",
          name: "Umbral Veil",
          round: "5",
          keywords: "magical",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon becomes{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                invisible
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ancient-umbral-dragon",
    description:
      "The elusive umbral dragons live in the dangerous shadow realm, where undead shadows and other horrors dwell. Older umbral dragons often rule over their own domains within the shadow realm or sometimes venture into the mortal realm to spread gloom and darkness.",
    tactics: (
      <span>
        Ancient umbral dragons will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or shadow breath if available, as well as create darkness around
        themselves as their maneuver, using the cover from darkness to enable
        shadow lurk. Smarter than young dragons, ancient umbral dragons will fly
        away when weak.
      </span>
    ),
    primary: {
      id: "monster.ancient-umbral-dragon",
      kind: "monster",
      name: "Ancient Umbral Dragon",
      hp: 288,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Dragon"],
      tier: 3,
      threat: "Boss",
      role: "Skirmisher",
      vision: "night",
      resistances: "necrotic",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      speeds: "fly 2",
      traits: [
        bossMonster,
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the dragon is{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>
              .
            </span>
          ),
        },
        {
          id: "trait.superior-night-vision",
          name: "Superior Night Vision",
          description: <span>The dragon can see in magical darkness.</span>,
        },
      ],
      actions: [
        {
          id: "action.shadow-breath",
          name: "Shadow Breath",
          keywords: "range, recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "15 necrotic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.create-greater-darkness",
          name: "Create Greater Darkness",
          keywords: "magical, range",
          duration: "End of the dragon's next turn",
          target: "1 zone within 2 zones",
          effect: "Targeted zone is filled with magical darkness",
        },
      ],
      reactions: [
        {
          id: "reaction.shadow-lurk",
          name: "Shadow Lurk",
          trigger: (
            <span>
              The dragon ends its turn with{" "}
              <Link className="internal-link" to="/rules/combat#cover">
                cover
              </Link>
            </span>
          ),
          effect: (
            <span>
              The dragon becomes{" "}
              <Link className="internal-link" to="/rules/combat#hidden">
                hidden
              </Link>
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.frightening-roar",
          name: "Frightening Roar",
          round: "1",
          keywords: "range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the dragon
            </span>
          ),
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends) and while hindered, the target loses any
              resistance to necrotic damage.
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.grasping-shadows",
          attackRoll: true,
          name: "Grasping Shadows",
          round: "3",
          keywords: "magical, range",
          target: "3 zones within 3 zones",
          duration: "Scene ends",
          effect: (
            <span>
              The targeted zones become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zones
              </Link>{" "}
              (6 necrotic damage). When a creature takes this damage, the dragon
              can make an attack roll against the creature's Spirit. On a
              success, the creature is seized (next turn ends) from shadowy
              claws.
            </span>
          ),
        },
        {
          id: "boss-action.umbral-veil",
          name: "Umbral Veil",
          round: "5",
          keywords: "magical",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon becomes{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                invisible
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "wyvern",
    description:
      "Wyverns are lesser dragons that lack true dragons' intelligence. Wyverns usually live near mountainous regions and prey on smaller creatures.",
    tactics: (
      <span>
        Wyverns rush the heroes to use grabbing rend, then use their grab and
        fly reaction to take a seized hero into the air. Once in the air, the
        wyvern will use tail sting or drop the hero.
      </span>
    ),
    primary: {
      id: "monster.wyvern",
      kind: "monster",
      name: "Wyvern",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      speeds: "fly 1",
      traits: [majorMonster],
      actions: [
        {
          id: "action.grabbing-rend",
          name: "Grabbing Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.tail-sting",
          name: "Tail Sting",
          keywords: "melee, weapon",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "3 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.grab-and-fly",
          name: "Grab and Fly",
          trigger: <span>The wyvern seizes a creature</span>,
          effect: (
            <span>
              The wyvern can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default dragons;
