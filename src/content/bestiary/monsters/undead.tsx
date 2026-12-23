import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { majorMonster, bossMonster } from "../traits";

const undead = [
  {
    anchor: "skeleton-minion",
    description: "Skeleton minions are the most basic form of undead.",
    tactics: (
      <span>
        Skeleton minions attack heroes at range or approach them to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        . Skeletons close to heroes can also use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        instead of striking.
      </span>
    ),
    primary: {
      id: "monster.skeleton-minion",
      kind: "monster",
      name: "Skeleton Minion",
      hp: 2,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Minion",
      vision: "night",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 1, damageType: "physical" },
      ranged: {
        id: "strike.ranged",
        amount: 1,
        damageType: "physical",
        zones: 3,
      },
    },
  },
  {
    anchor: "zombie",
    description:
      "Freshly dead corpses animated by dark magic become zombies, and they have an endless hunger for the living.",
    tactics: (
      <span>
        Zombies mindlessly get close to heroes to use grabbing rend, and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.zombie",
      kind: "monster",
      name: "Zombie",
      hp: 6,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Minor",
      role: "Bruiser",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.unnatural-endurance",
          name: "Unnatural Endurance",
          description: (
            <span>
              When the zombie is reduced to 0 hit points, it can succeed on an{" "}
              <Link className="internal-link" to="/rules/combat#overcome">
                overcome roll
              </Link>{" "}
              to instead be reduced to 1 hit point. Holy damage or damage from a
              critically successful{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              ignores this feature.
            </span>
          ),
        },
      ],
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
          damage: "2 physical damage",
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
    },
  },
  {
    anchor: "zombie-minion",
    description:
      "Freshly dead corpses animated by dark magic become zombies, and they have an endless hunger for the living.",
    tactics: (
      <span>
        Zombie minions mindlessly get close to heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.zombie-minion",
      kind: "monster",
      name: "Zombie Minion",
      hp: 4,
      guard: 14,
      spirit: 12,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Minion",
      resistances: "necrotic",
      weaknesses: "holy",
      traits: [
        {
          id: "trait.unnatural-endurance",
          name: "Unnatural Endurance",
          description: (
            <span>
              When the zombie minion is reduced to 0 hit points, it can succeed
              on an{" "}
              <Link className="internal-link" to="/rules/combat#overcome">
                overcome roll
              </Link>{" "}
              to instead survive with 1 hit point, remaining shaken. Holy damage
              or damage from a critically successful{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              ignores this feature. When multiple zombie minions are reduced to
              0 hit points by the same ability, make one shared overcome roll
              for all of them that can benefit from this feature.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
    },
  },
  {
    anchor: "wraith-minion",
    description:
      "Wraiths are angry souls twisted by necromancy that burn with hatred for the living. Wraiths usually serve a greater undead master",
    tactics: (
      <span>
        Wraith minions harass the nearest heroes, staying close to use weakening
        touch and vengeful death. Instead of using weakening touch, a wraith
        minion can use{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.wraith-minion",
      kind: "monster",
      name: "Wraith Minion",
      hp: 6,
      guard: 16,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 3,
      threat: "Minion",
      resistances: "necrotic",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "necrotic" },
      traits: [
        {
          id: "trait.vengeful-death",
          attackRoll: true,
          name: "Vengeful Death",
          description: (
            <span>
              When a creature reduces the wraith minion to 0 hit points,
              necrotic energy lashes out at its slayer. Make an attack roll
              against that creature's Spirit, dealing 3 necrotic damage. If the
              same creature kills multiple wraith minions with one ability,
              resolve their Vengeful Death as one attack roll dealing 3 necrotic
              damage per slain wraith minion.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.weakening-touch",
          name: "Weakening Touch",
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
          defense: "Spirit",
          damage: "3 necrotic damage",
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
    anchor: "shadow",
    description:
      "The first shadows were creatures of the shadow realm, but have since killed many mortals and populated the mortal realm.",
    tactics: (
      <span>
        Shadows prefer to attack heroes in darkness. On its turn, the shadow
        will use shadow touch to{" "}
        <Link className="internal-link" to="/combat-abilities#hide">
          hide
        </Link>{" "}
        in darkness, or attack then{" "}
        <Link className="internal-link" to="/combat-abilities#move">
          move
        </Link>{" "}
        to an area of darkness.
      </span>
    ),
    primary: {
      id: "monster.shadow",
      kind: "monster",
      name: "Shadow",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Standard",
      role: "Skirmisher",
      resistances: "necrotic, physical",
      weaknesses: "holy",
      vision: "night",
      melee: { id: "strike.melee", amount: 4, damageType: "necrotic" },
      traits: [
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the shadow is{" "}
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
          id: "action.shadow-touch",
          name: "Shadow Touch",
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
          success: (
            <span>
              Shadow can{" "}
              <Link className="internal-link" to="/combat-abilities#hide">
                hide
              </Link>
            </span>
          ),
          defense: "Spirit",
          damage: "4 necrotic damage",
        },
      ],
    },
  },
  {
    anchor: "doomskull",
    description:
      "Doomskulls are the animated skulls of dead mages that failed the ritual to become a lich. Filled with rage at their failure, doomskulls lash out at the living while hoarding magical secrets.",
    tactics: (
      <span>
        Doomskulls prefer to stay far away from heroes. On its turn, the
        doomskull will use necrotic blast on a group of heroes whenever
        possible. Otherwise, the doomskull will use doom ray. If the doomskull
        is near death, it will fly to the nearest heroes for death burst.
      </span>
    ),
    primary: {
      id: "monster.doomskull",
      kind: "monster",
      name: "Doomskull",
      hp: 16,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Small",
      types: ["Undead"],
      tier: 1,
      threat: "Major",
      role: "Artillery",
      resistances: "necrotic",
      weaknesses: "holy",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      speeds: "fly 1",
      traits: [
        majorMonster,
        {
          id: "trait.death-burst",
          attackRoll: true,
          name: "Death Burst",
          description: (
            <span>
              When the doomskull is reduced to 0 hit points, it explodes in
              necrotic energy. Make an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against the Spirit of all other creatures within the doomskull's
              zone, dealing 3 necrotic damage. Use one attack roll for all
              targets.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.doom-ray",
          name: "Doom Ray",
          keywords: "magical, range",
          target: "1 creature within 3 zones",
          defense: "Spirit",
          damage: "3 necrotic damage",
        },
        {
          id: "action.necrotic-blast",
          name: "Necrotic Blast",
          keywords: "magical, range, recharge",
          target: "All creatures in 1 zone within 3 zones",
          defense: "Spirit",
          damage: "4 necrotic damage",
        },
      ],
    },
  },
  {
    anchor: "banshee",
    description:
      "When an individual dies of heartbreak or sorrow, they sometimes return as a banshee, and seek to bring misery to others.",
    tactics:
      "Banshees prefer to be near enough to heroes to use sorrow's touch or banshee's wail. On its turns, the banshee will use banshee's wail whenever possible. Otherwise, the banshee uses sorrow's touch and gaze of torment on a hero already hindered.",
    primary: {
      id: "monster.banshee",
      kind: "monster",
      name: "Banshee",
      hp: 20,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      resistances: "necrotic, physical",
      weaknesses: "holy",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "necrotic" },
      speeds: (
        <span>
          fly 1,{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            phasing
          </Link>
        </span>
      ),
      traits: [
        majorMonster,
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the banshee is{" "}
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
          id: "action.sorrows-touch",
          name: "Sorrow's Touch",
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
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          defense: "Spirit",
          damage: "3 necrotic damage",
        },
        {
          id: "action.banshees-wail",
          name: "Banshee's Wail",
          keywords: "magical, range, recharge",
          target: "All living enemies within the banshee's zone",
          defense: "Spirit",
          damage: "3 necrotic damage",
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
          id: "maneuver.gaze-of-torment",
          name: "Gaze of Torment",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          effect:
            "Target becomes hindered (next turn ends), or dazed (next turn ends) if they are already hindered.",
        },
      ],
    },
  },
  {
    anchor: "tomb-knight",
    description:
      "Skeletal warriors in armor, tomb knights serve as guardians of tombs or defenders of necromancers.",
    tactics: (
      <span>
        Tomb knights stay near allies to protect them with defend from the
        grave. They{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        nearby heroes and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.tomb-knight",
      kind: "monster",
      name: "Tomb Knight",
      hp: 12,
      guard: 14,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Standard",
      role: "Tank",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      reactions: [
        {
          id: "reaction.defend-from-the-grave",
          name: "Defend from the Grave",
          trigger: "Tomb knight sees an ally within the same zone take damage",
          effect: (
            <span>
              The tomb knight can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              to become engaged to the ally. If the tomb knight is engaged to
              the ally, it reduces the triggering damage by 1.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "poltergeist",
    description:
      "A powerful, ghostly tormentor that enjoys making the lives of the nearby living miserable and often quite painful. Poltergeists are difficult to destroy and quite deadly within their lair, usually the site of their death.",
    tactics: (
      <span>
        Poltergeists prefer to be near enough to heroes to use draining touch,
        possession, or their later boss actions. Telekinetic aura keeps nearby
        heroes from easily escaping. On its turns, the poltergeist uses
        possession whenever possible. Otherwise it uses draining touch and{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.poltergeist",
      kind: "monster",
      name: "Poltergeist",
      hp: 60,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      resistances: "necrotic, physical",
      weaknesses: "holy",
      vision: "night",
      melee: { id: "strike.melee", amount: 5, damageType: "necrotic" },
      speeds: (
        <span>
          fly 1,{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            phasing
          </Link>
        </span>
      ),
      traits: [
        bossMonster,
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the poltergeist is{" "}
              <Link className="internal-link" to="/conditions#vulnerable">
                vulnerable
              </Link>
              .
            </span>
          ),
        },
        {
          id: "trait.telekinetic-aura",
          name: "Telekinetic Aura",
          description: (
            <span>
              The poltergeist's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone
              </Link>{" "}
              for enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.draining-touch",
          name: "Draining Touch",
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
          defense: "Spirit",
          damage: "5 necrotic damage",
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
          id: "action.possession",
          name: "Possession",
          keywords: "magical, range, recharge",
          target: "1 creature within 3 zones",
          defense: "Spirit",
          effect:
            "The poltergeist enters the target's body and controls their turns while they are possessed. While possessing a creature, the poltergeist cannot be targeted or affected by abilities and does not take regular turns, but can still use boss actions. The poltergeist occupies the host's zone for its aura and boss actions. Whenever the host takes damage, they can make an overcome roll to end the possession. The possession also ends if the host is reduced to 0 hit points. When possession ends, the poltergeist reappears in an unoccupied space in the host's zone and resumes taking its normal turns, without gaining any additional turns.",
          partial: "The target is possessed (next turn ends).",
          success: "The target is possessed for the scene (overcome ends).",
          critical:
            "Same as a success, but the target takes +1 misfortune to overcome rolls to end the possession.",
        },
      ],
      bossActions: [
        {
          id: "boss-action.ghostly-terrain",
          name: "Ghostly Terrain",
          keywords: "magical, range",
          target: "1 zone within 2 zones",
          duration: "Scene ends",
          round: "1",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                difficult zone and dangerous zone
              </Link>{" "}
              (2 necrotic damage) from ghostly spectral hands
            </span>
          ),
        },
        {
          id: "boss-action.telekinetic-storm",
          name: "Telekinetic Storm",
          keywords: "magical",
          target: "All enemies within the poltergeist's zone",
          defense: "Guard",
          damage: "5 physical damage",
          round: "3",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "boss-action.terrifying-scream",
          name: "Terrifying Scream",
          keywords: "magical",
          target: "All enemies within the poltergeist's zone",
          defense: "Spirit",
          damage: "5 psychic damage",
          round: "5",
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
    anchor: "ghost",
    description:
      "Ghosts are remnants of a person's soul that refuses to pass onto the next life. Ghosts often attack any living creature that disturbs their grave or site of their death.",
    tactics: (
      <span>
        Ghosts prefer to get close to heroes to use chilling touch, and use
        their fly speed to easily maneuver out of danger.
      </span>
    ),
    primary: {
      id: "monster.ghost",
      kind: "monster",
      name: "Ghost",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      resistances: "necrotic, physical",
      weaknesses: "holy",
      vision: "night",
      melee: { id: "strike.melee", amount: 3, damageType: "necrotic" },
      speeds: (
        <span>
          fly 1,{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            phasing
          </Link>
        </span>
      ),
      traits: [
        {
          id: "trait.light-vulnerability",
          name: "Light Vulnerability",
          description: (
            <span>
              When in normal light, the ghost is{" "}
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
          id: "action.chilling-touch",
          name: "Chilling Touch",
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
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          defense: "Spirit",
          damage: "3 necrotic damage",
        },
        {
          id: "action.haunting-presence",
          name: "Haunting Presence",
          keywords: "magical, recharge",
          target: <span>All enemies within the ghost's zone</span>,
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends)
            </span>
          ),
          defense: "Spirit",
          partial: "hindered (next turn ends)",
          critical:
            "Same as a success, and target must use a maneuver on their next turn to move away from the ghost",
        },
      ],
    },
  },
  {
    anchor: "ghoul",
    description:
      "Unlike zombies, ghouls are not mindless undead, but like zombies, they have an insatiable hunger for living flesh.",
    tactics: (
      <span>
        Ghouls rush towards their prey, hoping to weaken them with their death
        stench. On its turn, a ghoul uses{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        along with{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.ghoul",
      kind: "monster",
      name: "Ghoul",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        {
          id: "trait.death-stench",
          name: "Death Stench",
          description: (
            <span>
              Any living creature that starts their turn{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              to the ghoul becomes{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "skeletal-giant",
    description:
      "Unlike normal skeletons, skeletal giants are animated skeletons of larger creatures such as minotaurs, hill giants, ogres, or other imposing humanoids.",
    tactics: (
      <span>
        Skeletal giants mindlessly rush towards the heroes, hoping to knock
        someone down with skeletal slam. If engaged to multiple heroes, the
        skeletal giant will use broad rend instead of skeletal slam. For
        maneuvers, the undead uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.skeletal-giant",
      kind: "monster",
      name: "Skeletal Giant",
      hp: 24,
      guard: 12,
      spirit: 10,
      pb: 2,
      vision: "night",
      size: "Large",
      types: ["Undead"],
      tier: 1,
      threat: "Major",
      role: "Bruiser",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.skeletal-slam",
          name: "Skeletal Slam",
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
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.broad-rend",
          name: "Broad Rend",
          keywords: "melee, weapon",
          target: (
            <span>
              2{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
        },
      ],
    },
  },
  {
    anchor: "vampire-spawn",
    description:
      "Once living creatures, vampire spawn have been turned by an elder vampire and now serve their new master. Those that live long enough might plot to dispose of the elder vampire and become the new vampiric ruler.",
    tactics: (
      <span>
        Vampire spawns are not mindless undead, and rush the weakest hero. On
        their turn, a vampire spawn uses rend or bite if the target is already
        seized, and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.vampire-spawn",
      kind: "monster",
      name: "Vampire Spawn",
      hp: 15,
      guard: 16,
      spirit: 12,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Minor",
      role: "Tank",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      traits: [
        {
          id: "trait.sunlight-weakness",
          name: "Sunlight Weakness",
          description: (
            <span>
              When the vampire spawn starts its turn in daylight, it takes 4
              fire damage.
            </span>
          ),
        },
        {
          id: "trait.vampiric-regeneration",
          name: "Vampiric Regeneration",
          description: (
            <span>
              Vampire spawn has <ToolTip preset="regen" /> 2 while not in
              sunlight.
            </span>
          ),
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
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              and{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              creature
            </span>
          ),
          defense: "Guard",
          damage: "4 physical damage",
          success: (
            <span>
              Vampire spawn gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              equal to half the damage dealt (scene ends)
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "vampire-cabalist",
    description:
      "Once living creatures, vampire cabalists are vampires that have learned dark magic to manipulate their prey.",
    tactics: (
      <span>
        Vampire cabalists prefer to fight from afar, using taint blood or
        vampiric domination if available. If heroes get too close, then the
        vampire cabalist uses bite before trying to escape.
      </span>
    ),
    primary: {
      id: "monster.vampire-cabalist",
      kind: "monster",
      name: "Vampire Cabalist",
      hp: 26,
      guard: 12,
      spirit: 14,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Standard",
      role: "Disabler",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        {
          id: "trait.misty-escape",
          name: "Misty Escape",
          description: (
            <span>
              When the vampire is reduced to 0 hit points, it transforms into
              mist and flies back to its coffin. If damage from sunlight reduces
              it to 0 hit points, it is destroyed instead. Once inside its
              coffin, the vampire remains unconscious for 1 hour, then
              regenerates as normal. If impaled with a wooden stake while
              unconscious, it remains unconscious and can't regenerate for as
              long as the stake remains in place.
            </span>
          ),
        },
        {
          id: "trait.sunlight-weakness",
          name: "Sunlight Weakness",
          description: (
            <span>
              When the vampire cabalist starts its turn in daylight, it takes 4
              fire damage.
            </span>
          ),
        },
        {
          id: "trait.vampiric-regeneration",
          name: "Vampiric Regeneration",
          description: (
            <span>
              Vampire cabalist has <ToolTip preset="regen" /> 2 while not in
              sunlight.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.taint-blood",
          name: "Taint Blood",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 necrotic damage",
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
          damage: "6 physical damage",
          success: (
            <span>
              Vampire cabalist gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              equal to half the damage dealt (scene ends)
            </span>
          ),
        },
        {
          id: "action.vampiric-domination",
          name: "Vampiric Domination",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          critical:
            "Same as a success, and the target takes +1 misfortune to overcome rolls to end this effect",
          success: (
            <span>Vampire controls the target's turns (overcome ends)</span>
          ),
          partial: "Vampire controls the target's next turn",
        },
      ],
    },
  },
  {
    anchor: "elder-vampire",
    description:
      "A vampire for a long time, an elder vampire controls a cabal of vampires with many vampire spawn at their command. Elder vampires prefer to control mortal politics from the shadows to shape their realm to their liking.",
    tactics: (
      <span>
        Elder vampires use their mobility from claw to quickly attack heroes. If
        the elder vampire can stay close to heroes, it instead uses bite. It
        uses cloud of bats as a reaction to escape from danger when damaged.
      </span>
    ),
    primary: {
      id: "monster.elder-vampire",
      kind: "monster",
      name: "Elder Vampire",
      hp: 52,
      guard: 13,
      spirit: 13,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Major",
      role: "Skirmisher",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.misty-escape",
          name: "Misty Escape",
          description: (
            <span>
              When the vampire is reduced to 0 hit points, it transforms into
              mist and flies back to its coffin. If damage from sunlight reduces
              it to 0 hit points, it is destroyed instead. Once inside its
              coffin, the vampire remains unconscious for 1 hour, then
              regenerates as normal. If impaled with a wooden stake while
              unconscious, it remains unconscious and can't regenerate for as
              long as the stake remains in place.
            </span>
          ),
        },
        {
          id: "trait.sunlight-weakness",
          name: "Sunlight Weakness",
          description: (
            <span>
              When the elder vampire starts its turn in daylight, it takes 4
              fire damage.
            </span>
          ),
        },
        {
          id: "trait.vampiric-regeneration",
          name: "Vampiric Regeneration",
          description: (
            <span>
              Elder vampire has <ToolTip preset="regen" /> 2 while not in
              sunlight.
            </span>
          ),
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
          damage: "8 physical damage",
          effect: (
            <span>
              Elder Vampire can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              before or after the attack roll
            </span>
          ),
        },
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
          damage: "8 physical damage",
          success: (
            <span>
              Elder vampire gains{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              equal to half the damage dealt (scene ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.cloud-of-bats",
          name: "Cloud of Bats",
          keywords: "magical",
          trigger: "Elder vampire takes damage",
          effect: (
            <span>
              Elder vampire turns into a swarm of bats with a fly speed, and can{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              up to 1 zone without triggering reactions before turning back into
              its vampiric form.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "royal-mummy",
    description:
      "Once great rulers, royal mummies were preserved and entombed upon their death, until something awakened them. Now undead, royal mummies try to reclaim the land they once ruled during life.",
    tactics: (
      <span>
        Royal mummies prefer to fight with nearby allies and get close to heroes
        to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or defend your ruler if available. Each turn, the royal mummy uses
        mummy's curse against a hero.
      </span>
    ),
    primary: {
      id: "monster.royal-mummy",
      kind: "monster",
      name: "Royal Mummy",
      hp: 52,
      guard: 12,
      spirit: 14,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Major",
      role: "Support",
      resistances: "necrotic",
      weaknesses: "holy, fire",
      traits: [
        majorMonster,
        {
          id: "trait.regal-presence",
          name: "Regal Presence",
          description: (
            <span>
              Allies within the royal mummy's zone gain{" "}
              <Modifier type="f" count="1" /> to rolls.
            </span>
          ),
        },
      ],
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      actions: [
        {
          id: "action.defend-your-ruler",
          name: "Defend your Ruler!",
          keywords: "magical, recharge",
          target: <span>All enemies within the royal mummy's zone</span>,
          defense: "Spirit",
          damage: "6 psychic damage",
          effect: (
            <span>
              Royal mummy and allies within the royal mummy's zone gain 4{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              (scene ends)
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.mummys-curse",
          name: "Mummy's Curse",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          effect: (
            <span>
              Target becomes{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends). At the end of their turn while hindered by this
              ability, they take 2 necrotic damage.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "mummy-guardian",
    description:
      "Entombed with their royal rulers that they served in life, mummy guardians awaken with a royal mummy to defend them once again. Mummy guardians are powerful warriors that serve the royal mummy with the remainder of their undead existence.",
    tactics: (
      <span>
        Mummy guardians stay within 1 zone of allies, especially a royal mummy
        so they can use their guardian's sacrifice reaction. Each turn, a mummy
        guardian will use khopesh to taunt heroes, and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.mummy-guardian",
      kind: "monster",
      name: "Mummy Guardian",
      hp: 15,
      guard: 16,
      spirit: 12,
      pb: 4,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 2,
      threat: "Minor",
      role: "Tank",
      resistances: "necrotic",
      weaknesses: "holy, fire",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.khopesh",
          name: "Khopesh",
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
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by mummy guardian (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.guardians-sacrifice",
          name: "Guardian's Sacrifice",
          keywords: "magical, range",
          trigger: "Mummy guardian sees ally take damage within 1 zone",
          effect: (
            <span>
              Reduce the triggering damage by half. The mummy guardian takes
              direct damage equal to the amount prevented.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "gravewyrm",
    description:
      "Some dragons afraid of their life ending turn to necromancy or pacts with dark powers to become powerful undead to live forever. However, in order to maintain their sanity, gravewyrms need to periodically feed on mortal souls.",
    tactics: (
      <span>
        A gravewyrm opens up with draining breath before moving near heroes to
        keep them in its doom aura. Otherwise, the gravewyrm uses draining rend
        and dominating gaze as a maneuver to turn heroes against each other.
      </span>
    ),
    primary: {
      id: "monster.gravewyrm",
      kind: "monster",
      name: "Gravewyrm",
      hp: 288,
      guard: 15,
      spirit: 15,
      pb: 6,
      vision: "night",
      size: "Colossal",
      types: ["Dragon", "Undead"],
      tier: 3,
      threat: "Boss",
      role: "Disabler",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      speeds: "fly 2",
      traits: [
        bossMonster,
        {
          id: "trait.doom-aura",
          name: "Doom Aura",
          description: (
            <span>
              Enemies within the zone of the gravewyrm can't{" "}
              <ToolTip preset="heal" /> or gain{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>
              .
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.draining-rend",
          name: "Draining Rend",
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
          id: "action.draining-breath",
          name: "Draining Breath",
          keywords: "magical, range, recharge",
          target: <span>2d4+2 enemies within 1 zone</span>,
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
          id: "maneuver.dominating-gaze",
          name: "Dominating Gaze",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          defense: "Spirit",
          critical: "Dragon controls the target's turns (overcome ends)",
          success: <span>Dragon controls the target's next turn</span>,
        },
      ],
      reactions: [
        {
          id: "reaction.consume-soul",
          name: "Consume Soul",
          keywords: "magical, range",
          trigger: "A living creature within 1 zone of the gravewyrm dies",
          effect: (
            <span>
              Gravewyrm consumes the creature's soul, regaining 6 hit points.
              The creature can't be resurrected as long as the gravewyrm exists.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.roar-of-doom",
          name: "Roar of Doom",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          round: "1",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (overcome ends), and they lose resistance to necrotic damage while
              hindered
            </span>
          ),
          partial: "hindered (next turn ends)",
          critical: (
            <span>
              Same as a success, and they must use a maneuver to{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>{" "}
              away from the gravewyrm on their next turn
            </span>
          ),
        },
        {
          id: "boss-action.unleash-souls",
          round: "3",
          name: "Unleash Souls",
          keywords: "magical",
          effect:
            "Gravewyrm releases souls that become 6 wraith minions within 2 zones",
        },
        {
          id: "boss-action.your-souls-belong-to-me",
          name: "Your Souls Belong to Me",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          damage: "15 necrotic damage",
          round: "5",
          success: (
            <span>
              If the target is <ToolTip preset="shaken" /> after taking this
              damage, they are pulled to the gravewyrm's zone.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "gravewyrm-remnant",
    description:
      "Gravewyrms are dragons that turned to undeath to live forever by consuming souls. However, a gravewyrm can become a remnant if it fails to continue to consume souls. As a remnant, these undead dragons are nearly mindless undead that hunger after anything living.",
    tactics: (
      <span>
        A gravewyrm remnant opens up with draining breath before moving near
        heroes to keep them in range of boneshatter. Otherwise, the gravewyrm
        remnant uses decaying rend and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.gravewyrm-remnant",
      kind: "monster",
      name: "Gravewyrm Remnant",
      hp: 54,
      guard: 16,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Colossal",
      types: ["Dragon", "Undead"],
      tier: 3,
      threat: "Standard",
      role: "Bruiser",
      resistances: "necrotic",
      weaknesses: "holy",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      actions: [
        {
          id: "action.decaying-rend",
          name: "Decaying Rend",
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
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              3 necrotic damage
            </span>
          ),
        },
        {
          id: "action.draining-breath",
          name: "Draining Breath",
          keywords: "magical, range, recharge",
          target: <span>2d4+2 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "9 necrotic damage",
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
      reactions: [
        {
          id: "reaction.boneshatter",
          name: "Boneshatter",
          keywords: "magical, range",
          trigger: "Gravewyrm remnant takes damage",
          effect:
            "The dead dragon's bones snap and spray bone shards. Each other creature within the gravewyrm remnant's zone takes 3 physical damage",
        },
      ],
    },
  },
  {
    anchor: "umbral-titan",
    description:
      "Hateful beings composed of pure shadow, umbral titans spread death and despair in the shadow realm. When they travel to the mortal realm, calamity falls.",
    tactics: (
      <span>
        Umbral titans prefer to fight up close to heroes to get them within
        their annihilation aura. Each turn, the umbral titan uses umbral claw or
        finger of death if a hero is near <ToolTip preset="shaken" />. If heroes
        don't have night vision, the umbral titan uses{" "}
        <Link className="internal-link" to="/combat-abilities#hide">
          hide
        </Link>{" "}
        as a maneuver, otherwise it uses{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.umbral-titan",
      kind: "monster",
      name: "Umbral Titan",
      hp: 108,
      guard: 16,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Huge",
      types: ["Undead"],
      tier: 3,
      threat: "Major",
      role: "Bruiser",
      resistances: "necrotic",
      melee: { id: "strike.melee", amount: 12, damageType: "necrotic" },
      weaknesses: "holy",
      traits: [
        majorMonster,
        {
          id: "trait.annihilation-aura",
          name: "Annihilation Aura",
          description: (
            <span>
              The umbral titan's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (3 necrotic damage) to enemies and filled with darkness. When an
              enemy <ToolTip preset="heals" /> within the umbral titan's zone,
              they only heal half the amount.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.umbral-claw",
          name: "Umbral Claw",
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
          defense: "Spirit",
          damage: "12 necrotic damage",
          success: (
            <span>
              Target can't <ToolTip preset="heal" /> or gain{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.finger-of-death",
          name: "Finger of Death",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "12 necrotic damage",
          success: (
            <span>
              If the target is <ToolTip preset="shaken" /> after taking this
              damage, then they are instead reduced to 0 hit points.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "death-knight",
    description:
      "The most powerful of mortal warriors, death knights bound their souls to their weapon to fight eternally. When a mortal creature picks up the death knight's weapon, they are transformed into a death knight as their mind is overtaken by the long dead warrior eager for battle.",
    tactics: (
      <span>
        Death knights prefer to fight up close to heroes to get them within
        their warrior's aura. Each turn, the death knight uses death blade or
        necrotic wave if available.
      </span>
    ),
    primary: {
      id: "monster.death-knight",
      kind: "monster",
      name: "Death Knight",
      hp: 54,
      guard: 18,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 3,
      threat: "Standard",
      role: "Tank",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 9, damageType: "necrotic" },
      traits: [
        {
          id: "trait.warriors-aura",
          name: "Warrior's Aura",
          description: (
            <span>
              Enemies within the death knight's zone are{" "}
              <Link className="internal-link" to="/conditions#taunted">
                taunted
              </Link>{" "}
              by the death knight.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.death-blade",
          name: "Death Blade",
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
          damage: "9 necrotic damage",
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
          id: "action.necrotic-wave",
          name: "Necrotic Wave",
          keywords: "magical, range, recharge",
          target: <span>All enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "9 necrotic damage",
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
    },
  },
  {
    anchor: "lich",
    description:
      "Powerful mortal mages that fear death turn to necromancy to live forever by performing a vile ritual to become a lich. They bind their souls to a soulcage, which preserves their undead existence. Ever hungry for power, liches pursue forbidden magic and treasure while usually ruling over lesser beings.",
    tactics: (
      <span>
        A lich uses withering burst against groups of heroes or dark bolt
        against one lone threat. If a hero is weak enough, the lich will use die
        mortal. If heroes get too close, the lich will use weakening touch
        before using shadow walk to escape.
      </span>
    ),
    primary: {
      id: "monster.lich",
      kind: "monster",
      name: "Lich",
      hp: 252,
      guard: 14,
      spirit: 16,
      pb: 6,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 3,
      threat: "Boss",
      role: "Artillery",
      resistances: "necrotic",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 15, damageType: "necrotic" },
      traits: [
        bossMonster,
        {
          id: "trait.soulcage",
          name: "Soulcage",
          description:
            "When a lich is reduced to 0 hit points, its essence returns to an inanimate object called a soulcage. As long as the lich's soulcage isn't destroyed, the lich returns to life 1d10 days later.",
        },
      ],
      actions: [
        {
          id: "action.weakening-touch",
          name: "Weakening Touch",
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
          defense: "Spirit",
          damage: "15 necrotic damage",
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
          id: "action.dark-bolt",
          name: "Dark Bolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "15 necrotic damage",
        },
        {
          id: "action.withering-burst",
          name: "Withering Burst",
          keywords: "magical, range",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "12 necrotic damage",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 necrotic damage) for the scene
            </span>
          ),
        },
        {
          id: "action.die-mortal",
          name: "Die Mortal",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "21 necrotic damage",
          success: (
            <span>
              If the target is <ToolTip preset="shaken" /> after taking this
              damage, then they are instead reduced to 0 hit points.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.shadow-walk",
          name: "Shadow Walk",
          keywords: "magical, range",
          target: "up to 1 zone",
          effect: (
            <span>
              Enemies engaged to the lich take 6 necrotic damage, and the lich{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              up to anywhere within the targeted zone
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.rise-my-minions",
          name: "Rise My Minions",
          keywords: "magical, range",
          round: "1",
          effect: <span>Lich summons 6 wraith minions within 3 zones.</span>,
        },
        {
          id: "boss-action.drain-life",
          round: "3",
          name: "Drain Life",
          keywords: "magical, range",
          target: "All enemies",
          defense: "Spirit",
          damage: "15 necrotic damage",
          success: (
            <span>
              Lich <ToolTip preset="heals" /> 10 per target that takes damage
              from a success or higher on this attack roll.
            </span>
          ),
        },
        {
          id: "boss-action.death-aura",
          name: "Death Aura",
          keywords: "aura, magical",
          duration: "Scene ends",
          effect: (
            <span>
              The lich's zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (9 necrotic damage) only for enemies. This aura moves with the
              lich.
            </span>
          ),
          round: "5",
        },
      ],
    },
  },
  {
    anchor: "dream-wraith",
    description:
      "Dream wraiths are powerful undead that feast off of nightmares and dreams of mortals. In places where great evil happened that resulted in numerous nightmares, dream wraiths are sometimes born.",
    tactics: (
      <span>
        Dream wraiths prefer to fight up close to heroes to use nightmare touch
        and{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.dream-wraith",
      kind: "monster",
      name: "Dream Wraith",
      hp: 48,
      guard: 16,
      spirit: 14,
      pb: 6,
      vision: "night",
      size: "Medium",
      types: ["Undead"],
      tier: 3,
      threat: "Standard",
      role: "Skirmisher",
      resistances: "necrotic",
      melee: { id: "strike.melee", amount: 12, damageType: "necrotic" },
      weaknesses: "holy",
      speeds: "fly 1",
      traits: [
        {
          id: "trait.dream-immunity",
          name: "Dream Immunity",
          description: (
            <span>
              Creatures cursed by nightmare touch can't choose the dream wraith
              as a target, though it can still be affected by indirect area
              abilities.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.nightmare-touch",
          name: "Nightmare Touch",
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
          defense: "Spirit",
          damage: "12 necrotic damage",
          success: (
            <span>
              Target is cursed by nightmares (next turn ends). While cursed,
              they perceive their allies as enemies, but still control their own
              turns and are not required to attack them.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.dream-assault",
          attackRoll: true,
          name: "Dream Assault",
          trigger: "A hindered enemy uses a hostile ability within 1 zone",
          effect: (
            <span>
              The dream wraith can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              to become engaged to the triggering creature and use nightmare
              touch against them
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default undead;
