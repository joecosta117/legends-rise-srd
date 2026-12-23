import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const faeries = [
  {
    anchor: "young-glamour-dragon",
    description:
      "The playful glamour dragons are faerie dragons from the green realm. The least serious of the true dragons, glamour dragons enjoy playing pranks on mortals and other faeries. However, their capricious fey nature makes them quick to anger and become quite dangerous. Glamour dragons appear as brightly colored dragons with butterfly-like wings.",
    tactics: (
      <span>
        Young glamour dragons will rush the heroes to use vine rend or dazzling
        breath if available, as well as faerie charm as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.young-glamour-dragon",
      kind: "monster",
      name: "Young Glamour Dragon",
      hp: 20,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Dragon", "Faerie"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      resistances: "psychic",
      speeds: "fly 1, swim 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.vine-rend",
          name: "Vine Rend",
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
              (next turn ends) by vines that sprout from the ground
            </span>
          ),
        },
        {
          id: "action.dazzling-breath",
          name: "Dazzling Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the dragon's zone</span>,
          defense: "Spirit",
          damage: "3 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.faerie-charm",
          name: "Faerie Charm",
          keywords: "magical, range",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              Target can't use hostile abilities against the glamour dragon
              (next turn ends), but this effect ends early if the glamour dragon
              uses a hostile ability against the target.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "adult-glamour-dragon",
    description:
      "The playful glamour dragons are faerie dragons from the green realm. The least serious of the true dragons, glamour dragons enjoy playing pranks on mortals and other faeries. However, their capricious fey nature makes them quick to anger and become quite dangerous. Glamour dragons appear as brightly colored dragons with butterfly-like wings.",
    tactics: (
      <span>
        Adult glamour dragons will rush the heroes to use vine rend or dazzling
        breath if available, as well as faerie charm as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.adult-glamour-dragon",
      kind: "monster",
      name: "Adult Glamour Dragon",
      hp: 156,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Dragon", "Faerie"],
      tier: 2,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      melee: { id: "strike.melee", amount: 10, damageType: "physical" },
      resistances: "psychic",
      speeds: "fly 1, swim 1",
      traits: [bossMonster],
      actions: [
        {
          id: "action.vine-rend",
          name: "Vine Rend",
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
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends) by vines that sprout from the ground
            </span>
          ),
        },
        {
          id: "action.dazzling-breath",
          name: "Dazzling Breath",
          keywords: "recharge",
          target: (
            <span>
              1d4+1 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "10 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.faerie-charm",
          name: "Faerie Charm",
          keywords: "magical, range",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              Target can't use hostile abilities against the glamour dragon
              (next turn ends), but this effect ends early if the glamour dragon
              uses a hostile ability against the target.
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
          id: "boss-action.mirror-images",
          name: "Mirror Images",
          round: "3",
          keywords: "magical",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              up to 1 zone away, and then surrounds themselves in a number of
              illusory duplicates equal to the number of heroes. When a creature
              makes an attack roll only against the dragon, they must make an
              overcome roll. On a success, the dragon is affected as normal, but
              on a failure, the dragon is unaffected and a duplicate disappears.
              This effect ends when the last duplicate disappears.
            </span>
          ),
        },
        {
          id: "boss-action.faerie-temptations",
          name: "Faerie Temptations",
          round: "5",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              An illusion of a beautiful faerie appears before the target. The
              target cannot use actions or maneuvers except to converse with the
              illusory faerie (next turn ends). If the target takes damage, they
              can make an overcome roll to end this effect.
            </span>
          ),
          partial: (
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
    anchor: "ancient-glamour-dragon",
    description:
      "The playful glamour dragons are faerie dragons from the green realm. The least serious of the true dragons, glamour dragons enjoy playing pranks on mortals and other faeries. However, their capricious fey nature makes them quick to anger and become quite dangerous. Glamour dragons appear as brightly colored dragons with butterfly-like wings.",
    tactics: (
      <span>
        Ancient glamour dragons will rush the heroes to use vine rend or
        dazzling breath if available, as well as faerie charm as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.ancient-glamour-dragon",
      kind: "monster",
      name: "Ancient Glamour Dragon",
      hp: 288,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Colossal",
      types: ["Dragon", "Faerie"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      resistances: "psychic",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      speeds: "fly 2, swim 2",
      traits: [
        bossMonster,
        {
          id: "trait.glamour-form",
          name: "Glamour Form",
          description: (
            <span>
              The dragon's form is blurry from illusory magic, and all attack
              rolls against the dragon take <Modifier type="mf" count="1" />.
              When a creature gets a critical success on an attack roll against
              the dragon, this magical effect ends until the dragon spends a
              maneuver to activate it again.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.vine-rend",
          name: "Vine Rend",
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
              (next turn ends) by vines that sprout from the ground
            </span>
          ),
        },
        {
          id: "action.dazzling-breath",
          name: "Dazzling Breath",
          keywords: "recharge",
          target: (
            <span>
              2d4+2 enemies within the dragon's zone and an adjacent zone
            </span>
          ),
          defense: "Spirit",
          damage: "15 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.faerie-charm",
          name: "Faerie Charm",
          keywords: "magical, range",
          defense: "Spirit",
          target: "1 creature within 2 zones",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              Target can't use hostile abilities against the glamour dragon
              (next turn ends), but this effect ends early if the glamour dragon
              uses a hostile ability against the target.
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
              (overcome ends), and while hindered, the target loses any
              resistance to psychic damage.
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
        {
          id: "boss-action.mirror-images",
          name: "Mirror Images",
          round: "3",
          keywords: "magical",
          duration: "Scene ends",
          effect: (
            <span>
              The dragon can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              up to 1 zone away, and then surrounds themselves in a number of
              illusory duplicates equal to the number of heroes. When a creature
              makes an attack roll only against the dragon, they must make an
              overcome roll. On a success, the dragon is affected as normal, but
              on a failure, the dragon is unaffected and a duplicate disappears.
              This effect ends when the last duplicate disappears.
            </span>
          ),
        },
        {
          id: "boss-action.faerie-temptations",
          name: "Faerie Temptations",
          round: "5",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          critical: "Same as a success, but the duration is (overcome ends)",
          success: (
            <span>
              An illusion of a beautiful faerie appears before the target. The
              target cannot use actions or maneuvers except to converse with the
              illusory faerie (next turn ends). If the target takes damage, they
              can make an overcome roll to end this effect.
            </span>
          ),
          partial: (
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
    anchor: "sprite",
    description:
      "Sprites are tiny faeries with butterfly-like wings. They enjoy observing mortals but are flighty creatures that prefer to fly away than fight.",
    tactics: (
      <span>
        Sprites prefer to fight afar from heroes to use a ranged strike, but if
        they need to fight nearby, they use tiny rapier to dart in and out of
        combat.
      </span>
    ),
    primary: {
      id: "monster.sprite",
      kind: "monster",
      name: "Sprite",
      hp: 4,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Tiny",
      types: ["Faerie"],
      tier: 1,
      threat: "Minor",
      role: "Skirmisher",
      speeds: "land 0, fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      actions: [
        {
          id: "action.tiny-rapier",
          name: "Tiny Rapier",
          keywords: "melee, weapon",
          target: <span>1 engaged creature</span>,
          defense: "Guard",
          damage: "3 physical damage",
          success: (
            <span>
              Sprite can{" "}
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
    anchor: "pixie",
    description:
      "Pixies are small faeries with butterfly-like wings that enjoy playing tricks on mortals. Pixies are whimsical creatures but can be deadly enemies if provoked.",
    tactics: (
      <span>
        Pixies prefer to fight afar from heroes to use pixie dust then{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.pixie",
      kind: "monster",
      name: "Pixie",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Small",
      types: ["Faerie"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.pixie-dust",
          name: "Pixie Dust",
          keywords: "magical",
          duration: "End of current turn",
          effect: (
            <>
              The pixie sprinkles magical dust on their weapons. Choose one of
              the following effects to apply to the pixie's next successful
              strike this turn:
              <ul>
                <li>
                  <i>Charm:</i> target can't use hostile abilities against the
                  pixie (overcome ends), or until the pixie uses a hostile
                  ability against the target
                </li>
                <li>
                  <i>Drowsy:</i> target is{" "}
                  <Link className="internal-link" to="/conditions#dazed">
                    dazed
                  </Link>{" "}
                  (overcome ends)
                </li>
                <li>
                  <i>Subdual:</i> target takes 2 additional damage
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
  },
  {
    anchor: "satyr",
    description:
      "Satyrs are medium faeries with goat legs but humanoid upper half and goat horns. Satyrs are playful and view life as a party, with their hedonism well known. Satyrs enjoy bringing their party lifestyle to mortals for a night of passion and revelry before disappearing the next morning.",
    tactics: (
      <span>
        Satyrs prefer to fight near or afar from heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , but they always use play the pipes as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.satyr",
      kind: "monster",
      name: "Satyr",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Medium",
      types: ["Faerie"],
      tier: 1,
      threat: "Standard",
      role: "Support",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 2,
        damageType: "physical",
        zones: 3,
      },
      maneuvers: [
        {
          id: "maneuver.play-the-pipes",
          name: "Play the Pipes",
          keywords: "magical, range",
          target: "Satyr's allies within 1 zone",
          effect: (
            <span>Targets gain an extra maneuver on their next turn</span>
          ),
        },
      ],
    },
  },
  {
    anchor: "redcap",
    description:
      "Redcaps are violent and sadistic faeries that enjoy murder and torturing mortals. Redcaps derive their power from the blood of mortals and often travel to mortal realm to commit acts of violence.",
    tactics: (
      <span>
        Redcaps will rush the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        then blood soak if they deal damage.
      </span>
    ),
    primary: {
      id: "monster.redcap",
      kind: "monster",
      name: "Redcap",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Faerie"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [majorMonster],
      maneuvers: [
        {
          id: "maneuver.blood-soak",
          name: "Blood Soak",
          requirement: "The redcap dealt damage to an enemy this turn",
          duration: "Next turn ends",
          effect:
            "The redcap dips their weapon in freshly spilled blood from a foe, and they gain +1 fortune to attack rolls",
        },
      ],
      reactions: [
        {
          id: "reaction.bloodlust-frenzy",
          attackRoll: true,
          name: "Bloodlust Frenzy",
          trigger:
            "The redcap reduces a creature to 0 hit points or gets a critical success on a melee strike",
          effect:
            "The redcap can use charge or strike against a different creature",
        },
      ],
    },
  },
  {
    anchor: "forest-hag",
    description:
      "Forest hags are the typical hags most know of as they dwell in forest and prey on villagers, even children. Forest hags are ugly creatures that despise beauty and purity, and seek to lure the innocent and beautiful to their homes and then either corrupt or kill them.",
    tactics: (
      <span>
        Forest hags prefer to fight heroes from afar using mocking cackle or
        sleepy curse if available, and invisibility to stay hidden.
      </span>
    ),
    primary: {
      id: "monster.forest-hag",
      kind: "monster",
      name: "Forest Hag",
      hp: 60,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Medium",
      types: ["Faerie"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      vision: "night",
      melee: { id: "strike.melee", amount: 5, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.illusory-appearance",
          name: "Illusory Appearance",
          description:
            "The forest hag can magically make themselves look like any humanoid and can mimic the sounds of other people and animals.",
        },
      ],
      actions: [
        {
          id: "action.claw",
          name: "Claw",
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
          id: "action.mocking-cackle",
          name: "Mocking Cackle",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 psychic damage",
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
          id: "action.sleepy-curse",
          name: "Sleepy Curse",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "7 psychic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.invisibility",
          name: "Invisibility",
          keywords: "magical",
          duration: "Until the start of the hag's next turn",
          effect: (
            <span>
              The hag becomes{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                invisible
              </Link>
              , which ends early if they use a hostile ability
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.cursed-vines",
          name: "Cursed Vines",
          round: "1",
          keywords: "magical, range",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "5 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.corrupting-betrayal",
          name: "Corrupting Betrayal",
          round: "3",
          keywords: "magical, range",
          target: "1 creature within 3 zones",
          defense: "Spirit",
          damage: "7 psychic damage",
          success: (
            <span>
              The target must use their reaction to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              or use a tier 0 battle spell against an ally. If the target has no
              reaction available or cannot attack an ally, the target instead
              hurts themselves, taking 3 physical damage.
            </span>
          ),
        },
        {
          id: "boss-action.exhale-toxic-fumes",
          name: "Exhale Toxic Fumes",
          round: "5",
          keywords: "magical",
          target: "All enemies within the hag's zone",
          defense: "Guard",
          damage: "5 toxic damage",
          success: (
            <span>
              {" "}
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
    anchor: "skin-hag",
    description:
      "Skin hags are the vile hags that steal the skin of their victims to disguise themselves. A skin hag's true form is vile looking, and they crave to steal the skin of young and beautiful humanoids. Unlike other hags, skin hags prefer brutish violence over magical might.",
    tactics: (
      <span>
        Skin hags prefer to fight near heroes to use tearing claw then{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver. Once a hero is bleeding or seized, the skin hag will use
        drain blood.
      </span>
    ),
    primary: {
      id: "monster.skin-hag",
      kind: "monster",
      name: "Skin Hag",
      hp: 60,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Medium",
      types: ["Faerie"],
      tier: 2,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.stolen-skin",
          name: "Stolen Skin",
          description:
            "The skin hag can steal the skin of a dead humanoid to appear like them, gaining their memories, and can mimic their voice.",
        },
      ],
      actions: [
        {
          id: "action.tearing-claw",
          name: "Tearing Claw",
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
          damage: "8 physical damage",
          success: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              physical damage
            </span>
          ),
        },
        {
          id: "action.drain-blood",
          name: "Drain Blood",
          keywords: "melee",
          target: <span>1 engaged creature</span>,
          requirement:
            "Target must be seized, unconscious, or taking ongoing physical damage",
          defense: "Guard",
          damage: "8 physical damage",
          success: (
            <span>
              The hag <ToolTip preset="heals" /> half the damage dealt
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.persistent-bleed",
          name: "Persistent Bleed",
          keywords: "magical",
          trigger:
            "A creature within 1 zone of the hag succeeds on an overcome roll against ongoing physical damage",
          effect:
            "The creature rerolls the overcome roll, and takes the lower result",
        },
      ],
    },
  },
  {
    anchor: "winter-hag",
    description:
      "Winter hags are cruel hags that inhabit the bitterly cold places of the world and prey on the mortals living there. Winter hags enjoy tricking mortals into fighting one another so entire villages end in bloodshed.",
    tactics: (
      <span>
        Winter hags prefer to fight far from heroes to use slowing frost or
        freezing blast and numbing frostfield as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.winter-hag",
      kind: "monster",
      name: "Winter Hag",
      hp: 44,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Medium",
      types: ["Faerie"],
      tier: 2,
      threat: "Major",
      role: "Artillery",
      vision: "night",
      resistances: "cold",
      weaknesses: "fire",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.freezing-aura",
          name: "Freezing Aura",
          description: (
            <span>
              The winter hag's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (2 cold damage) to enemies
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.ice-staff",
          name: "Ice Staff",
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
          id: "action.slowing-frost",
          name: "Slowing Frost",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "6 cold damage",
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
          id: "action.freezing-blast",
          name: "Freezing Blast",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "8 cold damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.numbing-frostfield",
          name: "Numbing Frostfield",
          keywords: "magical, range",
          target: "1 zone within 2 zones",
          duration: "Until the start of the hag's next turn",
          effect: (
            <span>
              The targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (2 cold damage)
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default faeries;
