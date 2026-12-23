import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const monstrosities = [
  {
    anchor: "basilisk",
    description:
      "Basilisks are giant, magical snakes whose gaze can petrify their victims before eating them. These terrifying monstrosities have ended the lives of many overly brazen adventurers that underestimate the dangerous monster.",
    tactics: (
      <span>
        Basilisks prefer to fight near heroes to use venomous bite, and use
        paralyzing gaze every turn.
      </span>
    ),
    primary: {
      id: "monster.basilisk",
      kind: "monster",
      name: "Basilisk",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.venomous-bite",
          name: "Venomous Bite",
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
      ],
      maneuvers: [
        {
          id: "maneuver.paralyzing-gaze",
          name: "Paralyzing Gaze",
          keywords: "magical, range",
          target: <span>1 creature within 1 zone</span>,
          defense: "Guard",
          critical: <span>dazed (overcome ends)</span>,
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends) or dazed (overcome ends) if they're already dazed
              by this ability or paralyzing glance
            </span>
          ),
          effect: (
            <span>
              When a creature fails an overcome roll to end the dazed condition
              inflicted by Paralyzing Gaze, they become permanently petrified,
              transforming into stone and unable to act. A petrified creature
              can be doused in fresh basilisk blood to be restored to normal.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.paralyzing-glance",
          name: "Paralyzing Glance",
          keywords: "magical, range",
          trigger:
            "A creature starts their turn within 1 zone of the basilisk that the basilisk can see",
          defense: "Guard",
          success: (
            <span>
              {" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "medusa",
    description:
      "Medusas are humans with snakes for hair and their gaze turns anyone into stone. Legend says medusas were cursed by the gods for their vanity, and now medusas hate all other mortals.",
    tactics: (
      <span>
        Medusas prefer to fight close enough to heroes for them to be in range
        of petrifying gaze and each turn use petrifying glance.
      </span>
    ),
    primary: {
      id: "monster.medusa",
      kind: "monster",
      name: "Medusa",
      hp: 60,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      resistances: "toxic",
      melee: { id: "strike.melee", amount: 5, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.petrifying-gaze",
          attackRoll: true,
          name: "Petrifying Gaze",
          description: (
            <span>
              Once per turn, when a creature enters or starts their turn in the
              medusa's zone, the medusa can use Petrifying Glance against that
              creature as a free action.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.snake-fangs",
          name: "Snake Fangs",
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
          damage: "5 physical damage",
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
          id: "action.poison-bow",
          name: "Poison Bow",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "4 physical damage",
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
          id: "maneuver.petrifying-glance",
          name: "Petrifying Glance",
          keywords: "magical, range",
          target: <span>1 creature within 1 zone</span>,
          defense: "Guard",
          critical: <span>dazed (overcome ends)</span>,
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends) or dazed (overcome ends) if they're already dazed
              by this ability
            </span>
          ),
          effect: (
            <span>
              When a creature fails an overcome roll to end the dazed condition
              inflicted by Petrifying Glance, they become permanently petrified,
              transforming into stone and unable to act. A petrified creature
              can be doused in fresh medusa blood to be restored to normal.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.spit-venom",
          name: "Spit Venom",
          target: "All creatures in 1 zone within 3 zones",
          keywords: "range",
          round: "1",
          defense: "Guard",
          damage: "5 toxic damage",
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
          id: "boss-action.animate-statues",
          name: "Animate Statues",
          keywords: "magical, range",
          round: "3",
          duration: "Scene ends",
          effect:
            "Medusa animates 4 statues of her previous victims (see below statblock) within 2 zones",
        },
        {
          id: "boss-action.expand-gaze",
          name: "Expand Gaze",
          round: "5",
          duration: "Scene ends",
          effect:
            "Petrifying Gaze now triggers when a creature enters or starts their turn within 1 zone of the medusa.",
        },
      ],
    },
    additional: [
      {
        id: "monster.medusa.animated-statue",
        kind: "monster",
        name: "Animated Statue",
        hp: 2,
        guard: 12,
        spirit: 10,
        pb: 2,
        size: "Medium",
        types: ["Construct"],
        tier: 1,
        threat: "Minion",
        melee: { id: "strike.melee", amount: 1, damageType: "physical" },
      },
    ],
  },
  {
    anchor: "harpy",
    description:
      "Harpies are human looking creatures with black feathered wings. Their enchanted voices can lure the foolish into their clutches where they are killed and eaten.",
    tactics: (
      <span>
        Harpies prefer to fight near heroes to use harpy's song to lure heroes
        close before using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.harpy",
      kind: "monster",
      name: "Harpy",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.harpys-song",
          name: "Harpy's Song",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          partial: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          success: (
            <span>
              The target is pulled up to 1 zone toward the harpy and can't use
              hostile abilities against the harpy (next turn ends). The effect
              preventing hostile abilities ends early if the harpy uses a
              hostile ability against the target.
            </span>
          ),
          critical:
            "Same as a success, but the target can't use hostile abilities against the harpy (overcome ends)",
        },
      ],
    },
  },
  {
    anchor: "chimera",
    description:
      "Chimeras are magical abominations created as arcane experiments by fusing a lion, young dragon, and goat together into one body. Although the fusion works, the chimera's mind is filled with endless anger as multiple minds fight for control while raging at their predicament.",
    tactics: (
      <span>
        Chimeras prefer to fight close enough to heroes for them to use dragon
        breath or{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , and then use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.chimera",
      kind: "monster",
      name: "Chimera",
      hp: 72,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.dragon-breath",
          name: "Dragon Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies in the chimera's zone</span>,
          defense: "Guard",
          damage: "5 fire damage",
        },
      ],
      reactions: [
        {
          id: "reaction.tail-lash",
          attackRoll: true,
          name: "Tail Lash",
          trigger: (
            <span>
              The chimera sees a creature{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
              , or use a range or magical ability within its zone
            </span>
          ),
          effect:
            "The chimera can strike the triggering creature even if they aren't engaged to the chimera",
        },
      ],
      bossActions: [
        {
          id: "boss-action.ram-charge",
          attackRoll: true,
          name: "Ram Charge",
          round: "1",
          effect: (
            <span>
              The chimera uses{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              , but can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              twice. On a successful strike, the target is knocked{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
              .
            </span>
          ),
        },
        {
          id: "boss-action.lion-roar",
          name: "Lion Roar",
          keywords: "magical, range",
          round: "3",
          defense: "Spirit",
          target: "All enemies within the chimera's zone",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          critical: <span>hindered (overcome ends)</span>,
        },
        {
          id: "boss-action.thrash",
          attackRoll: true,
          name: "Thrash",
          round: "5",
          effect: "The chimera can move then strike against 1d4+1 creatures.",
        },
      ],
    },
  },
  {
    anchor: "spiderling",
    description:
      "Spiderlings are horrifying creatures that resemble a humanoid top half with a spider bottom half. They are cursed creatures that hate mortals and actively hunt those that live an uncursed life. Some spiderlings shun their anger and form small communities deep in the nightlands to mind their own business.",
    tactics: (
      <span>
        Spiderlings prefer to fight near heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        but can also use web to stop fleeing creatures.
      </span>
    ),
    primary: {
      id: "monster.spiderling",
      kind: "monster",
      name: "Spiderling",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      speeds: "climb 1",
      vision: "night",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.web",
          name: "Web",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "griffon",
    description:
      "Griffons are regal beasts that resemble a cross between an eagle and lion. Griffons are terrifying hunters and quick to anger if disrespected.",
    tactics: (
      <span>
        Griffons prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or griffon shriek if available, and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.griffon",
      kind: "monster",
      name: "Griffon",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      speeds: "fly 1",
      vision: "night",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.griffon-shriek",
          name: "Griffon Shriek",
          keywords: "recharge",
          target: <span>All enemies within the griffon's zone</span>,
          defense: "Spirit",
          critical: "hindered (overcome ends)",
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
    anchor: "minotaur-exile",
    description:
      "Minotaurs are a proud people that look like humanoid bulls. However, some minotaurs are exiled to live in mazes as punishment for crimes which drives these minotaurs to become mad tormentors of other mortals.",
    tactics: (
      <span>
        Minotaur exiles prefer to fight near heroes by moving towards them with
        minotaur's charge, and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.minotaur-exile",
      kind: "monster",
      name: "Minotaur Exile",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.minotaurs-charge",
          attackRoll: true,
          name: "Minotaur's Charge",
          effect: (
            <span>
              Minotaur uses{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              , and on a success or higher attack roll, the target is knocked{" "}
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "hydra",
    description:
      "Hydras are legendary monsters known for their many heads and being nearly impossible to kill. Hydras are often used by powerful entities as guardians to ancient sites much like a human would have a guard dog.",
    tactics: (
      <span>
        Hydras prefer to fight close enough to heroes to use frenzy, and each
        turn use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.hydra",
      kind: "monster",
      name: "Hydra",
      hp: 72,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Huge",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.hydra-regeneration",
          name: "Hydra Regeneration",
          description: (
            <span>
              The hydra begins each encounter with five heads and has{" "}
              <ToolTip preset="regen" /> 3. When the hydra takes fire or toxic
              damage, its regeneration doesn't work on its next turn. When the
              hydra takes 5 or more damage in a single turn, it loses one head
              if it has any remaining. When the hydra regenerates, if it has
              lost at least one head since it last regenerated (or since the
              encounter began if it has not regenerated yet), it grows two
              heads. There is no maximum number of heads.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.frenzy",
          name: "Frenzy",
          keywords: "melee, weapon",
          target: (
            <span>
              1 different{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature per remaining head
            </span>
          ),
          defense: "Guard",
          damage: "6 physical damage",
        },
      ],
      bossActions: [
        {
          id: "boss-action.hydra-roar",
          name: "Hydra Roar",
          target: "All enemies",
          keywords: "range",
          round: "1",
          defense: "Spirit",
          critical: "hindered (overcome ends)",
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
          id: "boss-action.frenzy",
          attackRoll: true,
          name: "Frenzy",
          round: "3",
          target: "Each enemy within the hydra's zone",
          effect: "Hydra uses strike against each target.",
        },
        {
          id: "boss-action.hydra-rage",
          name: "Hydra Rage",
          round: "5",
          duration: "Scene ends",
          effect:
            "Hydra gains +1 fortune on all attack rolls and immediately ends all conditions on itself.",
        },
      ],
    },
  },
  {
    anchor: "serpentfolk-whisper",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk whispers are the most human looking of serpentfolks, which makes them the perfect spy and propaganda spreaders.",
    tactics: (
      <span>
        Serpentfolk whispers prefer to fight near heroes but use confusing
        whisper to turn heroes against each other.
      </span>
    ),
    primary: {
      id: "monster.serpentfolk-whisper",
      kind: "monster",
      name: "Serpentfolk Whisper",
      hp: 10,
      guard: 10,
      spirit: 12,
      resistances: "toxic",
      pb: 2,
      size: "Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      actions: [
        {
          id: "action.poisoned-dagger",
          name: "Poisoned Dagger",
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
          id: "action.confusing-whisper",
          name: "Confusing Whisper",
          keywords: "magical, range",
          target: <span>1 creature within 2 zones</span>,
          defense: "Spirit",
          damage: "2 psychic damage",
          success: (
            <span>
              Target must use a reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , or use a tier 0 battle spell against their closest ally. If the
              target has no reaction available or cannot attack an ally, they
              instead take 2 additional psychic damage.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "serpentfolk-priest",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk priests are humanoid creatures with snake heads that espouse the vile beliefs of their snake god.",
    tactics: (
      <span>
        Serpentfolk priests prefer to fight near heroes to use profane bite, and
        always use serpent's blessing.
      </span>
    ),
    primary: {
      id: "monster.serpentfolk-priest",
      kind: "monster",
      name: "Serpentfolk Priest",
      hp: 20,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Major",
      role: "Support",
      vision: "night",
      resistances: "toxic",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.profane-bite",
          name: "Profane Bite",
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
          success: <span>Gains weakness to all damage (next turn ends)</span>,
        },
      ],
      maneuvers: [
        {
          id: "maneuver.serpents-blessing",
          name: "Serpent's Blessing",
          keywords: "magical, range",
          target: "1 creature within 1 zone",
          effect:
            "Target heals 2 and venom sprays around them, dealing 1 toxic damage to all engaged enemies.",
        },
      ],
    },
  },
  {
    anchor: "serpentfolk-abomination",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk abominations are large snake like monsters that are the elite warriors of the serpentfolks.",
    tactics: (
      <span>
        Serpentfolk abominations prefer to fight near heroes to use poison
        scimitar and constrict, and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.serpentfolk-abomination",
      kind: "monster",
      name: "Serpentfolk Abomination",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "toxic",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [majorMonster],
      actions: [
        {
          id: "action.poison-scimitar",
          name: "Poison Scimitar",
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
          id: "action.constrict",
          name: "Constrict",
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
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends) and the serpentfolk abomination can only have one
              creature seized in this way at a time
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "wererat",
    description:
      "Quick, shape-shifting predator cursed by the moon, wererats bite their foes with cunning fury and unnatural resilience.",
    tactics: (
      <span>
        Wererats use shapechange if they aren't already in rat form, then rush
        the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#move">
          move
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.wererat",
      kind: "monster",
      name: "Wererat",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Monstrosity"],
      tier: 1,
      vision: "night",
      threat: "Standard",
      role: "Skirmisher",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 3,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.cursed-bite-rat-form-only",
          name: "Cursed Bite (Rat Form Only)",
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
          success:
            "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a wererat under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.shapechange",
          name: "Shapechange",
          keywords: "magical, shapeshift",
          effect:
            "Wererat transforms into a humanoid rat form, or they return to their true humanoid form.",
        },
      ],
    },
  },
  {
    anchor: "werewolf",
    description:
      "Savage, shape-shifting predator cursed by the moon, werewolves tear through foes with primal fury and unnatural resilience.",
    tactics: (
      <span>
        Werewolves use shapechange if they aren't already in wolf form, then
        rush the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.werewolf",
      kind: "monster",
      name: "Werewolf",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        majorMonster,
        {
          id: "trait.pack-tactics",
          name: "Pack Tactics",
          description:
            "The werewolf gains +1 fortune on attack rolls against creatures engaged to an ally",
        },
      ],
      actions: [
        {
          id: "action.cursed-bite-wolf-form-only",
          name: "Cursed Bite (Wolf Form Only)",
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
          success:
            "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a werewolf under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.shapechange",
          name: "Shapechange",
          keywords: "magical, shapeshift",
          effect:
            "Werewolf transforms into a large humanoid wolf form, or they return to their true humanoid form.",
        },
      ],
    },
  },
  {
    anchor: "alpha-werewolf",
    description:
      "Savage, shape-shifting predator cursed by the moon, werewolves tear through foes with primal fury and unnatural resilience. The alpha werewolf is the fierce leader of a pack of werewolves, and is the most powerful of them all.",
    tactics: (
      <span>
        The alpha werewolf uses shapechange if not already in wolf form, then
        rushes the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.alpha-werewolf",
      kind: "monster",
      name: "Alpha Werewolf",
      hp: 72,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small or Medium",
      types: ["Monstrosity"],
      tier: 1,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 4,
        damageType: "physical",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.blood-sense",
          name: "Blood Sense",
          description:
            "The alpha werewolf gains +1 fortune on attack rolls against shaken creatures",
        },
      ],
      actions: [
        {
          id: "action.cursed-bite-wolf-form-only",
          name: "Cursed Bite (Wolf Form Only)",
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
          damage: "6 physical damage",
          success:
            "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a werewolf under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.shapechange",
          name: "Shapechange",
          keywords: "magical, shapeshift",
          effect:
            "Alpha werewolf transforms into a large humanoid wolf form, or they return to their true humanoid form.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.primal-roar",
          name: "Primal Roar",
          round: "1",
          keywords: "range",
          target: <span>1d4+1 enemies</span>,
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target must spend a maneuver on their
              next turn to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the alpha werewolf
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
          id: "boss-action.summon-the-pack",
          name: "Summon the Pack",
          round: "3",
          effect:
            "4 lesser werewolves (see below statblock) appear within 2 zones of the alpha werewolf",
        },
        {
          id: "boss-action.savage-rage",
          name: "Savage Rage",
          round: "5",
          duration: "Scene ends",
          effect:
            "The alpha werewolf gains +1 fortune to all attack rolls and ends any negative effects on itself",
        },
      ],
    },
    additional: [
      {
        id: "monster.alpha-werewolf.lesser-werewolf",
        kind: "monster",
        name: "Lesser Werewolf",
        hp: 2,
        guard: 12,
        spirit: 10,
        pb: 2,
        size: "Medium",
        types: ["Monstrosity"],
        tier: 1,
        threat: "Minion",
        vision: "night",
        melee: { id: "strike.melee", amount: 1, damageType: "physical" },
      },
    ],
  },
  {
    anchor: "cave-worm",
    description:
      "Cave worms are colossal worms that burrow through the earth, leaving behind massive tracts of tunnels. Most travelers rarely see cave worms but the tremors from their incoming arrival is a fear many share.",
    tactics: (
      <span>
        Cave worms prefer to fight close enough to heroes to use bite and each
        turn use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.cave-worm",
      kind: "monster",
      name: "Cave Worm",
      hp: 180,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Colossal",
      types: ["Monstrosity"],
      tier: 2,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      speeds: "burrow 1",
      traits: [
        bossMonster,
        {
          id: "trait.inexorable-movement",
          name: "Inexorable Movement",
          description: (
            <span>
              The cave worm ignores movement penalties from difficult zones.
            </span>
          ),
        },
        {
          id: "trait.shifting-ground",
          name: "Shifting Ground",
          description: (
            <span>
              The cave worm's colossal movements make the ground shake as it
              burrows. The cave worm's zone is a difficult zone for huge or
              smaller creatures.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      actions: [
        {
          id: "action.bite",
          name: "Bite",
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
          damage: "12 physical damage",
          success: (
            <span>
              If Huge or smaller, the target gets swallowed by the cave worm.
              While swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 4{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. If a swallowed creature deals 8 or more damage to
              the cave worm on a single turn, the cave worm throws up that
              creature. All swallowed creatures are freed when the cave worm is
              reduced to 0 hit points.
            </span>
          ),
        },
        {
          id: "action.regurgitate",
          name: "Regurgitate",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "8 physical damage",
          effect:
            "The cave worm spits out a creature or rock from its stomach. If it spits out a creature, that creature is no longer swallowed and takes crash damage.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.burrow-charge",
          name: "Burrow Charge",
          target: "All creatures in 1 zone",
          keywords: "range",
          round: "1",
          defense: "Guard",
          damage: "10 physical",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
          effect: (
            <span>
              The cave worm burrows underground and pops up in the targeted
              zone.
            </span>
          ),
        },
        {
          id: "boss-action.thrash",
          name: "Thrash",
          round: "3",
          target: "Each other creature within 1 zone of the worm",
          keywords: "range",
          defense: "Guard",
          damage: "10 physical",
        },
        {
          id: "boss-action.tail-tremors",
          name: "Tail Tremors",
          round: "5",
          duration: "Scene ends",
          keywords: "range",
          target: "All other creatures within 1 zone of the cave worm",
          defense: "Guard",
          critical: "Same as success, and 6 physical damage",
          success: "prone",
          effect: "Targeted zones become difficult zones",
        },
      ],
    },
  },
  {
    anchor: "sphinx",
    description:
      "Sphinxes are majestic and magical creatures that look like a large lion with the head of a human. Sphinxes collect knowledge and have an innate understanding of prophecy and time. They are usually willing to help respectable mortals, but sphinxes are quick to anger.",
    tactics: (
      <span>
        Sphinxes prefer to fight close enough to heroes to use distortion claw
        and each turn use{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        or infinite knowledge as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.sphinx",
      kind: "monster",
      name: "Sphinx",
      hp: 156,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Large",
      types: ["Monstrosity"],
      tier: 2,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.oracles-curse",
          name: "Oracle's Curse",
          description: (
            <span>
              Enemies within the sphinx's zone take{" "}
              <Modifier type="mf" count="1" /> to all rolls.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.distortion-claw",
          name: "Distortion Claw",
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
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.unravel-magic",
          attackRoll: true,
          name: "Unravel Magic",
          keywords: "magical, range",
          target: <span>1 magical effect within 1 zone</span>,
          effect:
            "If the magical effect's tier (spell tier if the effect originates from a spell) is 2 or less, the targeted effect ends. Otherwise, the sphinx makes an attack roll against the Spirit of the creature that created the effect (or a TN of 10 + double the effect’s tier if there is no such creature). On a success or higher, the targeted effect ends.",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.infinite-knowledge",
          name: "Infinite Knowledge",
          effect: (
            <span>
              The sphinx can use{" "}
              <Link className="internal-link" to="/combat-abilities#study">
                study
              </Link>{" "}
              on all enemies
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.time-dilation",
          name: "Time Dilation",
          target: "All creatures in 1 zone",
          keywords: "magical, range",
          round: "1",
          defense: "Spirit",
          damage: "10 arcane",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "boss-action.greater-curse",
          name: "Greater Curse",
          round: "3",
          keywords: "magical",
          effect:
            "The sphinx's oracle's curse penalty increases to +2 misfortunes, and it affects all enemies within 1 zone of the sphinx",
        },
        {
          id: "boss-action.desperate-foresight",
          name: "Desperate Foresight",
          round: "5",
          duration: "Scene ends",
          effect:
            "When the sphinx makes a roll, it can roll again and take the higher result.",
        },
      ],
    },
  },
  {
    anchor: "storm-eagle",
    description:
      "Storm Eagles are huge blue feathered eagles that command the weather around them. They call lightning down upon their prey to fry it before swooping down to claim their prize.",
    tactics: (
      <span>
        Storm Eagles prefer to fight afar from heroes to use call lightning or
        cyclone.
      </span>
    ),
    primary: {
      id: "monster.storm-eagle",
      kind: "monster",
      name: "Storm Eagle",
      hp: 44,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Monstrosity"],
      tier: 2,
      threat: "Major",
      role: "Artillery",
      resistances: "lightning",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.storm-aura",
          name: "Storm Aura",
          description: (
            <span>
              The storm eagle's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (2 lightning damage) for enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.call-lightning",
          name: "Call Lightning",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "6 lightning damage",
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
          id: "action.cyclone",
          attackRoll: true,
          name: "Cyclone",
          keywords: "magical, range, recharge",
          target: <span>1 zone within 2 zones</span>,
          duration: "Scene ends",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (2 physical damage). As a maneuver, the storm eagle can make one
              attack roll against the Guard of a creature within 1 zone of one
              of its active cyclones, dealing 3 lightning damage.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "kraken",
    description:
      "Krakens are mysterious and enormous squid-like leviathans that are incredibly intelligent and cruel. Legends say the krakens were the first creations of the gods, and once the gods created other mortals, krakens developed an ages-old grudge against other creatures. Krakens dwell deep within the ocean while plotting sinister plans that take centuries to unfold.",
    tactics: (
      <span>
        Krakens prefer to fight close enough to heroes to use tentacle or bite
        if they have a seized target, and will use constrict if they have anyone
        seized.
      </span>
    ),
    primary: {
      id: "monster.kraken",
      kind: "monster",
      name: "Kraken",
      hp: 288,
      guard: 15,
      spirit: 15,
      pb: 6,
      size: "Colossal",
      types: ["Monstrosity"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      speeds: "land 0, swim 2",
      resistances: "cold, psychic, toxic",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 12,
        damageType: "toxic",
        zones: 3,
      },
      traits: [
        bossMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "The kraken can breathe underwater",
        },
        {
          id: "trait.turbulent-waters",
          name: "Turbulent Waters",
          description: (
            <span>
              All zones within 1 zone of the kraken are{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zones
              </Link>{" "}
              except to the kraken.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.tentacle",
          name: "Tentacle",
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
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
        {
          id: "action.bite",
          name: "Bite",
          keywords: "melee, weapon",
          target: <span>1 creature seized by the kraken's tentacles</span>,
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              If Huge or smaller, the target gets swallowed by the kraken. While
              swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. If a swallowed creature deals 12 or more damage to
              the kraken on a single turn, the kraken throws up that creature.
              All swallowed creatures are freed when the kraken is reduced to 0
              hit points.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.constrict",
          name: "Constrict",
          target: "All creatures seized by the kraken’s tentacles",
          effect:
            "Each target takes 6 physical damage. If a target is holding their breath, then they lose 1d4 rounds of air",
        },
      ],
      bossActions: [
        {
          id: "boss-action.lightning-storm",
          name: "Lightning Storm",
          target: "All creatures in 1 zone",
          keywords: "magical, range",
          round: "1",
          defense: "Guard",
          damage: "15 lightning",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 lightning damage) for the scene
            </span>
          ),
        },
        {
          id: "boss-action.ink-cloud",
          attackRoll: true,
          name: "Ink Cloud",
          round: "3",
          keywords: "magical, range",
          duration: "Scene ends",
          target: "All zones within 1 zone of the kraken",
          effect: (
            <span>
              Targeted zones become filled with black ink, making creatures
              other than the kraken within them{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                obscured
              </Link>{" "}
              and the zones also become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 toxic damage) for creatures other than the kraken. When a
              creature takes this damage, the kraken makes an attack roll
              against that creature's Guard, and the creature is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends) on a success or higher.
            </span>
          ),
        },
        {
          id: "boss-action.psychic-scream",
          name: "Psychic Scream",
          round: "5",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          damage: "15 psychic damage",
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
    },
  },
  {
    anchor: "terror-that-walks",
    description:
      "The Terror That Walks is a colossal kaiju-like reptile that hibernates for centuries before eventually awakening to cause massive destruction that can level entire kingdoms and then once satiated, retreats back into the ocean. The origins and motivations of the giant monstrosity are unknown as none except the world's mightiest heroes can get close enough to the beast and live.",
    tactics: (
      <span>
        The Terror That Walks prefers to fight close enough to heroes to use
        bite and uses beam of utter destruction against any clustered or ranged
        foes.
      </span>
    ),
    primary: {
      id: "monster.terror-that-walks",
      kind: "monster",
      name: "Terror That Walks",
      hp: 324,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Monstrosity"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      speeds: "land 2, swim 2",
      resistances: "arcane, physical, toxic",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.aquatic",
          name: "Aquatic",
          description: "The terror that walks can breathe underwater",
        },
        {
          id: "trait.regeneration",
          name: "Regeneration",
          description: (
            <span>
              The terror that walks has <ToolTip preset="regen" /> 6.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.bite",
          name: "Bite",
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
              If Huge or smaller, the target gets swallowed by the kaiju. While
              swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. If a swallowed creature deals 12 or more damage to
              the kaiju on a single turn, the kaiju throws up that creature. All
              swallowed creatures are freed when the kaiju is reduced to 0 hit
              points.
            </span>
          ),
        },
        {
          id: "action.beam-of-utter-destruction",
          name: "Beam of Utter Destruction",
          keywords: "magical, range, recharge",
          target: (
            <span>All creatures in 3 connected zones within 5 zones</span>
          ),
          defense: "Spirit",
          damage: "15 arcane damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              arcane damage
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.world-ending-roar",
          name: "World Ending Roar",
          target: "All enemies",
          keywords: "range",
          round: "1",
          defense: "Spirit",
          critical: (
            <span>
              Same as a success, and the target becomes{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              while hindered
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
          id: "boss-action.trample",
          name: "Trample",
          round: "3",
          target: "All other creatures within 1 zone of the terror that walks",
          defense: "Guard",
          keywords: "range",
          damage: "15 physical",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.destructive-blood",
          name: "Destructive Blood",
          round: "5",
          duration: "Scene ends",
          effect: (
            <span>
              The terror that walks' blood begins emitting magical radiation.
              All zones within 1 zone of the terror that walks become{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 arcane damage) for creatures other than the terror that walks.
              This aura moves with the terror that walks.
            </span>
          ),
          keywords: "aura, magical",
        },
      ],
    },
  },
  {
    anchor: "astral-worm",
    description:
      "Astral worms are giant flying worms that swim through the astral sea and feast upon unaware travellers to the strange place. Anyone swallowed by the giant worm is trapped inside its dimensional stomach. Those that have survived an astral worm attack speak of great treasures trapped within the astral worm's dimensional stomach.",
    tactics: (
      <span>
        Astral Worms prefer to fight near heroes using bite, thrash, or mental
        overload if available.
      </span>
    ),
    primary: {
      id: "monster.astral-worm",
      kind: "monster",
      name: "Astral Worm",
      hp: 108,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Monstrosity"],
      tier: 3,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "arcane",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      speeds: "fly 1",
      traits: [
        majorMonster,
        {
          id: "trait.antimagic-zone",
          name: "Antimagic Zone",
          description: (
            <span>
              When a creature within 1 zone of the astral worm uses a magical
              ability, they must succeed on an overcome roll or the ability has
              no effect.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.bite",
          name: "Bite",
          keywords: "melee, weapon",
          target: <span>1 engaged creature</span>,
          defense: "Guard",
          damage: "12 physical damage",
          success: (
            <span>
              If Huge or smaller, the target is swallowed by the astral worm.
              While swallowed, the target is in a small dimensional realm with
              the other contents of the worm's stomach. A swallowed creature can
              spend an action to make a skill roll toward a d4 positive{" "}
              <Link
                className="internal-link"
                to="/rules/skills#progress-countdowns"
              >
                countdown
              </Link>{" "}
              to break out. When the countdown is completed, that creature
              escapes into an unoccupied space in the astral worm's zone. All
              swallowed creatures are freed when the astral worm is reduced to 0
              hit points. These are the only ways to escape its dimensional
              stomach.
            </span>
          ),
        },
        {
          id: "action.thrash",
          name: "Thrash",
          keywords: "melee, weapon",
          target: <span>1d4+1 engaged creatures</span>,
          defense: "Guard",
          damage: "9 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.mental-overload",
          name: "Mental Overload",
          keywords: "magical, range, recharge",
          target: <span>All enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "9 psychic damage",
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
    },
  },
] as const satisfies readonly MonsterEntry[];
export default monstrosities;
