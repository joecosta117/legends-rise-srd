import { Link } from "react-router-dom";
import type { HazardEntry } from "./types";
import { majorHazard } from "./traits";

const hazards = [
  {
    anchor: "siphoning-spirits",
    description:
      "Siphoning spirits are malevolent entities that drain the life force of the living. They often haunt places of death or decay, preying on the weak and unsuspecting.",
    primary: {
      id: "hazard.siphoning-spirits",
      kind: "hazard",
      name: "Siphoning Spirits",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 necrotic damage",
      actions: [
        {
          id: "action.siphon-life",
          name: "Siphon Life",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "1 necrotic damage",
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
    anchor: "storm-altar",
    description:
      "Storm altars are a powerful conduit of elemental energy, often found in places where storms frequently occur. It crackles with raw lightning power, waiting to be unleashed upon those who dare to approach it.",
    primary: {
      id: "hazard.storm-altar",
      kind: "hazard",
      name: "Storm Altar",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 lightning damage",
      actions: [
        {
          id: "action.fork-lightning",
          name: "Fork Lightning",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Guard",
          damage: "2 lightning damage",
          success: (
            <span>
              Choose another creature within 3 zones of the original target, if
              there is one. Compare the original attack roll against that
              creature's Guard, dealing 2 lightning damage as normal. The
              lightning doesn't chain again.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "astral-rift",
    description:
      "Astral rifts are a mysterious and dangerous phenomenon that tears through the fabric of reality, creating a gateway to the astral realm. These rifts are often found in areas of high magical energy or where powerful spells have been cast.",
    primary: {
      id: "hazard.astral-rift",
      kind: "hazard",
      name: "Astral Rift",
      countdown: "d4",
      tier: 3,
      threat: "Standard",
      consequence: "6 arcane damage",
      actions: [
        {
          id: "action.dimensional-jolt",
          name: "Dimensional Jolt",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 arcane damage",
          critical: (
            <span>
              Same as a success, but the target remains in the astral realm for
              the scene (overcome ends).
            </span>
          ),
          success: (
            <span>
              The target is teleported to the astral realm (next turn ends).
              When this effect ends, the target returns to an unoccupied space
              in the zone they left.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "temporal-flux",
    description:
      "Temporal fluxes are rare and enigmatic phenomena that disrupt the flow of time itself. These fluxes can occur in areas of intense magical energy or where powerful temporal magic has been used.",
    primary: {
      id: "hazard.temporal-flux",
      kind: "hazard",
      name: "Temporal Flux",
      countdown: "d4",
      tier: 2,
      threat: "Standard",
      consequence: "4 arcane damage",
      actions: [
        {
          id: "action.slow-down-time",
          name: "Slow Down Time",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "2 arcane damage",
          critical: <span>Same as a success, but dazed (overcome ends)</span>,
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
    },
  },
  {
    anchor: "doom-chimes",
    description:
      "Doom chimes are haunted bells that emit a chilling sound when rung. These eerie chimes are often found in abandoned places or near sites of tragedy, and their mournful toll can instill fear in the hearts of those who hear them.",
    primary: {
      id: "hazard.doom-chimes",
      kind: "hazard",
      name: "Doom Chimes",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 necrotic damage",
      actions: [
        {
          id: "action.ringing-of-doom",
          name: "Ringing of Doom",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          critical: "Same as a success, and the target falls prone from fear",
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
    anchor: "bloodsoaked-ground",
    description:
      "Bloodsoaked grounds are cursed battlefields or other places where many died, and now the blood of the fallen reanimate to grab at the feet of the living. This ground is saturated with the blood of countless battles, and it thirsts for more.",
    primary: {
      id: "hazard.bloodsoaked-ground",
      kind: "hazard",
      name: "Bloodsoaked Ground",
      countdown: "d8",
      tier: 1,
      threat: "Major",
      consequence: "2 necrotic damage",
      traits: [majorHazard],
      actions: [
        {
          id: "action.grasp-of-the-dead",
          name: "Grasp of the Dead",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "1 necrotic damage",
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
    anchor: "restless-tomb",
    description:
      "Restless tombs are ancient sarcophagi or burial sites that have been disturbed, unleashing restless spirits and undead guardians. These tombs are often found in forgotten catacombs or ancient burial grounds, where the dead refuse to rest.",
    primary: {
      id: "hazard.restless-tomb",
      kind: "hazard",
      name: "Restless Tomb",
      countdown: "d4",
      tier: 2,
      threat: "Standard",
      consequence: "4 necrotic damage",
      actions: [
        {
          id: "action.raise-guardians",
          name: "Raise Guardians",
          keywords: "magical",
          effect:
            "The hazard summons up to 4 ghostly warriors within 1 zone, to a maximum of 5 active ghostly warriors summoned by this hazard. When the hazard is overcome, all ghostly warriors summoned by it disappear.",
        },
      ],
    },
    additional: [
      {
        id: "hazard.restless-tomb.ghostly-warrior",
        kind: "monster",
        name: "Ghostly Warrior",
        hp: 4,
        guard: 14,
        spirit: 12,
        pb: 4,
        size: "Medium",
        types: ["Undead"],
        tier: 2,
        threat: "Minion",
        vision: "night",
        melee: { id: "strike.melee", amount: 2, damageType: "necrotic" },
        speeds: (
          <span>
            fly 1,{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              phasing
            </Link>
          </span>
        ),
        resistances: "necrotic, physical",
        weaknesses: "holy",
        actions: [
          {
            id: "action.ghostly-weapon",
            name: "Ghostly Weapon",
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
            damage: "2 necrotic damage",
          },
        ],
      },
    ],
  },
  {
    anchor: "carnivorous-vines",
    description:
      "Carnivorous vines are living plants that lash at trespassers in hopes to consume the foolish. These violent plants are often used by evil druids or angry faeries to guard their groves.",
    primary: {
      id: "hazard.carnivorous-vines",
      kind: "hazard",
      name: "Carnivorous Vines",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 physical damage",
      actions: [
        {
          id: "action.grasping-vines",
          name: "Grasping Vines",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Guard",
          damage: "1 physical damage",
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
    anchor: "sporespawn-fungus",
    description:
      "Sporespawn fungi form colonies that release toxic spores that poison the living. These dangerous fungi are found in the night lands or deep within caves.",
    primary: {
      id: "hazard.sporespawn-fungus",
      kind: "hazard",
      name: "Sporespawn Fungus",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 toxic damage",
      actions: [
        {
          id: "action.toxic-spores",
          name: "Toxic Spores",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Guard",
          damage: "1 toxic damage",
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
    anchor: "howling-tree",
    description:
      "Howling trees are cursed trees that unleash a haunting wail when the wind passes through their branches. These eerie trees are often found in haunted forests or near sites of tragedy, and their mournful cries can instill fear in the hearts of those who hear them.",
    primary: {
      id: "hazard.howling-tree",
      kind: "hazard",
      name: "Howling Tree",
      countdown: "d4",
      tier: 2,
      threat: "Standard",
      consequence: "4 psychic damage",
      actions: [
        {
          id: "action.paralyzing-wail",
          name: "Paralyzing Wail",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "2 psychic damage",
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
    anchor: "cursed-idol",
    description:
      "Cursed idols are statues of ancient deities or dark entities that radiate malevolent energy. These idols are often found in forgotten temples or hidden cult lairs, and they can corrupt the minds of those who come into contact with them.",
    primary: {
      id: "hazard.cursed-idol",
      kind: "hazard",
      name: "Cursed Idol",
      countdown: "d8",
      tier: 2,
      threat: "Major",
      consequence: "4 unholy damage",
      traits: [majorHazard],
      actions: [
        {
          id: "action.profane-smite",
          name: "Profane Smite",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 unholy damage",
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
    anchor: "eldritch-obelisk",
    description:
      "Eldritch obelisks are twisted pillars of dark stone that hum with an otherworldly energy. These obelisks are often found in places of ancient power or where the veil between dimensions is thin, and they can drive those who gaze upon them to madness.",
    primary: {
      id: "hazard.eldritch-obelisk",
      kind: "hazard",
      name: "Eldritch Obelisk",
      countdown: "d8",
      tier: 2,
      threat: "Major",
      consequence: "4 psychic damage",
      traits: [majorHazard],
      actions: [
        {
          id: "action.maddening-whispers",
          name: "Maddening Whispers",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "4 psychic damage",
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
    anchor: "blasphemous-tome",
    description:
      "Blasphemous tomes are books of unholy knowledge bound in human skin and inked in blood. These sinister tomes are often found in the libraries of dark cults or hidden chambers of forbidden knowledge, and they can corrupt the minds of those who read them.",
    primary: {
      id: "hazard.blasphemous-tome",
      kind: "hazard",
      name: "Blasphemous Tome",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 unholy damage",
      actions: [
        {
          id: "action.unending-pain",
          name: "Unending Pain",
          keywords: "magical",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Spirit",
          damage: "1 unholy damage",
          success: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              unholy damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "clockwork-turret",
    description:
      "Clockwork turrets are ancient automated turrets that scan for movement and fire a bolt of arcane energy at any creature that comes within range. These mechanical guardians are often found in the ruins of long-lost civilizations or in the service of powerful artificers.",
    primary: {
      id: "hazard.clockwork-turret",
      kind: "hazard",
      name: "Clockwork Turret",
      countdown: "d4",
      tier: 2,
      threat: "Standard",
      consequence: "4 arcane damage",
      actions: [
        {
          id: "action.dual-fire",
          name: "Dual Fire",
          keywords: "magical, range",
          target: <span>Up to 2 creatures within 3 zones</span>,
          defense: "Spirit",
          damage: "4 arcane damage",
        },
      ],
    },
  },
  {
    anchor: "raging-fire",
    description:
      "Raging fires are vast infernos that consume everything in their path. These infernos can erupt spontaneously in dry conditions or be summoned by powerful fire magic. They are a constant threat to nearby settlements and travelers.",
    primary: {
      id: "hazard.raging-fire",
      kind: "hazard",
      name: "Raging Fire",
      countdown: "d4",
      tier: 1,
      threat: "Standard",
      consequence: "2 fire damage",
      actions: [
        {
          id: "action.burning-flames",
          name: "Burning Flames",
          target: <span>1d4+1 enemies within 1 zone</span>,
          defense: "Guard",
          damage: "1 fire damage",
          success: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              fire damage
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "doom-eclipse",
    description:
      "Doom eclipses are phenomena where the sun is blotted out by a dark celestial body, plunging the world into unnatural darkness. This eerie event can cause widespread panic and despair, as it heralds the arrival of dark omens and ill tidings. During a doom eclipse, the sky is shrouded in an ominous gloom, and the air crackles with malevolent energy.",
    primary: {
      id: "hazard.doom-eclipse",
      kind: "hazard",
      name: "Doom Eclipse",
      countdown: "d4",
      tier: 3,
      threat: "Standard",
      consequence: "6 necrotic damage",
      actions: [
        {
          id: "action.end-life",
          name: "End Life",
          keywords: "magical, range",
          target: <span>1d4+1 enemies within 3 zones</span>,
          defense: "Spirit",
          damage: "3 necrotic damage",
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
] as const satisfies readonly HazardEntry[];
export default hazards;
