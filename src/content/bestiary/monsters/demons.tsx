import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";
import type { MonsterEntry } from "../types";
import { bossMonster, majorMonster } from "../traits";

const demons = [
  {
    anchor: "imp",
    description:
      "Imps are some of the lowliest of demons, and often serve as familiars for mages that study demonic magic.",
    tactics: (
      <span>
        Imps like to fight in groups by using their flight to avoid too much
        harm. Each turn, an imp will use poisoned rend then try to escape with
        their flight.
      </span>
    ),
    primary: {
      id: "monster.imp",
      kind: "monster",
      name: "Imp",
      hp: 5,
      guard: 12,
      spirit: 10,
      speeds: "fly 1",
      pb: 2,
      size: "Tiny",
      types: ["Fiend"],
      tier: 1,
      threat: "Minor",
      role: "Skirmisher",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      actions: [
        {
          id: "action.poisoned-rend",
          name: "Poisoned Rend",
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
    },
  },
  {
    anchor: "soulwretch",
    description:
      "Soulwretches are the lowest form of demons as they are fresh souls condemned to the lower realms. Soulwretches resemble vaguely humanoid sludge that's constantly in pain.",
    tactics: (
      <span>
        Soulwretches fight in groups and rush heroes in hopes to prove their
        worth. Each turn they use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.soulwretch",
      kind: "monster",
      name: "Soulwretch",
      hp: 2,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Small",
      types: ["Fiend"],
      tier: 1,
      threat: "Minion",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 1, damageType: "physical" },
    },
  },
  {
    anchor: "hellhound",
    description:
      "Hellhounds are the fiery hounds of the underworld and used by other demons to retrieve wayward souls.",
    tactics: (
      <span>
        Hellhounds charge the heroes using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or fire breath if available, and will{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.hellhound",
      kind: "monster",
      name: "Hellhound",
      hp: 12,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Fiend"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 4, damageType: "physical" },
      actions: [
        {
          id: "action.fire-breath",
          name: "Fire Breath",
          keywords: "recharge",
          target: <span>1d4+1 enemies within the hellhound's zone</span>,
          defense: "Guard",
          damage: "3 fire damage",
        },
      ],
    },
  },
  {
    anchor: "sloth-demon",
    description:
      "Sloth demons are demonic personification of the sin of sloth, and the weakest of the sin demons. They resemble humanoid size, demonic slugs with glazed over humanoid faces.",
    tactics: (
      <span>
        Sloth demons rely on heroes approaching them to use sloth slam and
        stench of laziness. They are best positioned near an objective or
        passage the heroes need to reach. If there is a nearby hindered or dazed
        creature, the sloth demon always uses feed on laziness as their
        maneuver.
      </span>
    ),
    primary: {
      id: "monster.sloth-demon",
      kind: "monster",
      name: "Sloth Demon",
      hp: 10,
      guard: 12,
      spirit: 10,
      pb: 2,
      size: "Medium",
      types: ["Fiend"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      speeds: "land 0",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.stench-of-laziness",
          attackRoll: true,
          name: "Stench of Laziness",
          description: (
            <span>
              When an enemy becomes engaged to the sloth demon or starts their
              turn engaged to the sloth demon, the demon makes an attack roll
              against the creatue's Spirit. On a success, they are{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.sloth-slam",
          name: "Sloth Slam",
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
          id: "maneuver.feed-on-laziness",
          name: "Feed on Laziness",
          target: "1 hindered or dazed creatue within 1 zone",
          effect: (
            <span>
              Sloth demon gains 2{" "}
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
    },
  },
  {
    anchor: "nightmare-demon",
    description:
      "Nightmare demons are demonic personification of terror, and can shape change to appear as your worst fear. They stalk their prey, choosing to attack at the moment when they are most scared.",
    tactics: (
      <span>
        Nightmare demons use nightmare form against a chosen victim and then
        focus on killing that target. On subsequent turns, the nightmare demon
        will use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        for their maneuver.
      </span>
    ),
    primary: {
      id: "monster.nightmare-demon",
      kind: "monster",
      name: "Nightmare Demon",
      hp: 60,
      guard: 11,
      spirit: 11,
      pb: 2,
      size: "Medium",
      types: ["Fiend"],
      tier: 1,
      threat: "Boss",
      role: "Skirmisher",
      vision: "night",
      resistances: "psychic, unholy",
      weaknesses: "holy",
      traits: [bossMonster],
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      maneuvers: [
        {
          id: "maneuver.nightmare-form",
          name: "Nightmare Form",
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          duration: "Until the nightmare demon uses this ability again",
          effect: (
            <span>
              The nightmare demon takes the visual form of the target's fear.
              While in this form, the target takes{" "}
              <Modifier type="mf" count="1" /> to rolls against the nightmare
              demon, and the nightmare gains <Modifier type="f" count="1" />{" "}
              on attack rolls against the target. The nightmare fiend gains
              appropriate traits of their new form such as a fly speed if the
              form has wings or ability to breathe underwater if it is an
              aquatic creature.
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.nightmare-zone",
          attackRoll: true,
          name: "Nightmare Zone",
          round: "1",
          keywords: "magical, range",
          target: <span>1 zone within 2 zones</span>,
          duration: "Scene ends",
          effect: (
            <span>
              Targeted zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (2 psychic damage), and when a creature takes this damage, the
              demon makes an attack roll against the creature's Spirit. On a
              success, the creature is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.fearful-surprise",
          attackRoll: true,
          name: "Fearful Surprise",
          round: "3",
          keywords: "magical, range",
          target: <span>1 creature within 2 zones</span>,
          effect: (
            <span>
              Nightmare demon becomes{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                invisible
              </Link>
              , then{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              to the target and uses strike against them. The invisibility ends
              after the attack roll.
            </span>
          ),
        },
        {
          id: "boss-action.nourished-by-fear",
          attackRoll: true,
          name: "Nourished by Fear",
          round: "5",
          keywords: "magical, range",
          effect: (
            <span>
              The nightmare demon uses{" "}
              <Link className="internal-link" to="/combat-abilities#disrupt">
                disrupt
              </Link>{" "}
              against each enemy within 1 zone, and <ToolTip preset="heals" />{" "}
              3 for each enemy they disrupt.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "lust-demon",
    description:
      "Lust demons are demonic personification of lust, and are often called succubus or incubus. They enjoy luring their prey into a life of sinful debauchery so their souls will be condemned to the lower realms.",
    tactics: (
      <span>
        Lust demons get close to the heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        one before using draining kiss. Lust demons will also use demonic charm
        on dangerous heroes to keep themselves safe from harm.
      </span>
    ),
    primary: {
      id: "monster.lust-demon",
      kind: "monster",
      name: "Lust Demon",
      hp: 20,
      guard: 10,
      spirit: 12,
      pb: 2,
      size: "Medium",
      types: ["Fiend"],
      tier: 1,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        majorMonster,
        {
          id: "trait.shapechanger",
          name: "Shapechanger",
          description: (
            <span>
              Lust demons can take the form of any humanoid creature to appear
              more alluring to mortals.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.draining-kiss",
          name: "Draining Kiss",
          keywords: "magical, melee",
          target: (
            <span>
              1{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creature that is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
            </span>
          ),
          effect: (
            <span>
              Target becomes{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends) and takes 2 unholy damage, while the lust demon{" "}
              <ToolTip preset="heals" /> 2.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.demonic-charm",
          name: "Demonic Charm",
          target: "1 creature within 2 zones",
          keywords: "magical, range",
          defense: "Spirit",
          critical:
            "Same as a success, but the effect lasts until overcome (overcome ends)",
          success: (
            <span>
              Target can't use hostile abilities against the lust demon (next
              turn ends), but this effect ends early if the lust demon uses a
              hostile ability against the target.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "treachery-demon",
    description:
      "Treachery demons are demonic personification of lies and deception. They enjoy turning mortals against one another with webs of deceitful lies through malicious manipulation. Treachery demons appear as large humanoid spiders with their many arms usually concealed by a cloak covering their body and keeping their grotesque face in shadow.",
    tactics: (
      <span>
        Treachery demons get close to the heroes to use venomous mandibles or
        profane webs if available. They use web against distant heroes. These
        demons always use treacherous whispers to turn heroes against each
        other.
      </span>
    ),
    primary: {
      id: "monster.treachery-demon",
      kind: "monster",
      name: "Treachery Demon",
      hp: 52,
      guard: 13,
      spirit: 13,
      pb: 4,
      size: "Large",
      types: ["Fiend"],
      tier: 2,
      threat: "Major",
      role: "Disabler",
      vision: "night",
      resistances: "toxic, unholy",
      weaknesses: "holy",
      speeds: "climb 1",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        {
          id: "trait.shapechanger",
          name: "Shapechanger",
          description: (
            <span>
              Treachery demons can take the form of any humanoid creature to
              appear more friendly to mortals.
            </span>
          ),
        },
        majorMonster,
      ],
      actions: [
        {
          id: "action.venomous-mandibles",
          name: "Venomous Mandibles",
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
          damage: "6 toxic damage",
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
          id: "action.web",
          name: "Web",
          keywords: "range, weapon",
          target: <span>1 creature within 3 zones</span>,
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
          id: "action.profane-webs",
          name: "Profane Webs",
          keywords: "magical, recharge",
          target: <span>1d4+1 enemies within the demon's zone</span>,
          defense: "Guard",
          critical:
            "Same as a success, and the target takes +1 misfortune to overcome rolls against this effect",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends) and while seized, the target takes 2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage
            </span>
          ),
          partial: "Seized (next turn ends)",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.treacherous-whispers",
          name: "Treacherous Whispers",
          target: "1 creature within 2 zones",
          keywords: "magical, range",
          defense: "Spirit",
          critical: "Demon controls the target's turns (overcome ends)",
          success: <span>Demon controls the target's next turn</span>,
        },
      ],
    },
  },
  {
    anchor: "greed-demon",
    description:
      "Greed demons are demonic personification of greed, primarily for gold and riches. They fill mortals with an unhealthy obsession with material wealth that drives mortals to commit immoral acts. Greed demons resemble like huge overweight humanoids, but their stomach is a giant gaping maw that eagerly swallows anything of value. They often wear lavish jewelry stolen from mortals they've devoured.",
    tactics: (
      <span>
        Greed demons get close to the heroes to use hungry maw and often uses{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>{" "}
        or{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as maneuvers.
      </span>
    ),
    primary: {
      id: "monster.greed-demon",
      kind: "monster",
      name: "Greed Demon",
      hp: 30,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Fiend"],
      tier: 2,
      threat: "Standard",
      role: "Bruiser",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [
        {
          id: "trait.treasure-sense",
          name: "Treasure Sense",
          description: (
            <span>
              A greed demon can see anyone{" "}
              <Link className="internal-link" to="/rules/combat#hidden">
                hidden
              </Link>{" "}
              or invisible within 1 zone if they have a relic or treasure of
              significant value.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hungry-maw",
          name: "Hungry Maw",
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
              If large or smaller, the target gets swallowed by the greed demon.
              While swallowed, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>
              ,{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , and takes 2{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. If a swallowed creature deals 8 or more damage on a
              single turn, the greed demon throws up the target. If the greed
              demon is reduced to 0 hit points, all swallowed creatures are
              released.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "wrath-demon",
    description:
      "Wrath demons are demonic personification of rage and violence. They enjoy inciting violence among mortals and making mortals commit horrible atrocities. Wrath demons appear as huge gorilla like humanoids with four arms ending in claws and red scales covering parts of their body",
    tactics: (
      <span>
        Wrath demons get close to the heroes to use thrash or claw, then fling
        foe of any seized hero.
      </span>
    ),
    primary: {
      id: "monster.wrath-demon",
      kind: "monster",
      name: "Wrath Demon",
      hp: 60,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Huge",
      types: ["Fiend"],
      tier: 2,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [majorMonster],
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
          id: "action.thrash",
          attackRoll: true,
          name: "Thrash",
          keywords: "melee, weapon",
          target: <span>1d4+1 enemies within the demon's zone</span>,
          effect:
            "The wrath demon uses claw against each target, but the roll result is treated as one result lower",
        },
      ],
      maneuvers: [
        {
          id: "maneuver.fling-foe",
          name: "Fling Foe",
          target: "1 creature seized by the demon",
          keywords: "range",
          effect: (
            <span>
              The target is no longer seized by the wrath demon and flies
              through the air to land one zone away, taking double the crash
              damage, and falling{" "}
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
    anchor: "pride-demon",
    description:
      "Pride demons are demonic personification of arrogance. They enjoy encouraging mortals to indulge in their pride and become overconfident to a dangerous degree. Pride demons appear as tall, majestic obsidian humanoids with golden veins and glowing red eyes while they wield golden, curved blades.",
    tactics: (
      <span>
        Pride demons get close to the heroes to keep them within their prideful
        aura, then use strike or blinding majesty if available.
      </span>
    ),
    primary: {
      id: "monster.pride-demon",
      kind: "monster",
      name: "Pride Demon",
      hp: 30,
      guard: 15,
      spirit: 13,
      pb: 4,
      size: "Huge",
      types: ["Fiend"],
      tier: 2,
      threat: "Standard",
      role: "Tank",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [
        {
          id: "trait.prideful-aura",
          name: "Prideful Aura",
          description: (
            <span>
              The pride demon's aura fills their enemies with overconfidence.
              Enemies within the pride demon's zone can't voluntarily leave the
              zone, but they can be moved out of it by another creature,
              including through forced movement or teleportation.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.blinding-majesty",
          name: "Blinding Majesty",
          keywords: "magical, recharge",
          target: <span>All enemies within the demon's zone</span>,
          defense: "Spirit",
          critical: <span>blinded (overcome ends)</span>,
          success: (
            <span>
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>{" "}
              (next turn ends)
            </span>
          ),
          partial: "hindered (next turn ends)",
        },
      ],
    },
  },
  {
    anchor: "envy-demon",
    description:
      "Envy demons are demonic personification of jealousy. They enjoy inciting great jealousy among mortals to push them to commit heinous acts. Envy demons are shapechangers, always changing form to appear like those they most envy, but their natural form is a green scaled humanoid with claws.",
    tactics: (
      <span>
        Envy demons get close to the heroes to keep them within range of stolen
        precision, then they use strike or siphon identity if available. For
        maneuvers, the envy demon uses{" "}
        <Link className="internal-link" to="/combat-abilities#disrupt">
          disrupt
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.envy-demon",
      kind: "monster",
      name: "Envy Demon",
      hp: 26,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Medium",
      types: ["Fiend"],
      tier: 2,
      threat: "Standard",
      role: "Skirmisher",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 8, damageType: "physical" },
      traits: [
        {
          id: "trait.shapechanger",
          name: "Shapechanger",
          description: (
            <span>
              Envy demons can take the form of any humanoid creature whose
              appearance or power they covet.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.siphon-identity",
          name: "Siphon Identity",
          keywords: "magical, range, recharge",
          target: <span>1 creature within 2 zones</span>,
          defense: "Spirit",
          damage: "8 psychic damage",
          critical: <span>Same as a success, but dazed (overcome ends)</span>,
          success: (
            <span>
              Envy demon takes on the appearance of the target. The target
              experiences disorientation as the demon starts stealing their
              memories and becomes{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.stolen-precision",
          name: "Stolen Precision",
          keywords: "magical, range",
          trigger: "The envy demon sees a creature within 1 zone make a roll",
          effect:
            "Creature rerolls and takes the lowest result. The envy demon can replace one of its own rolls with the higher result before the end of its next turn. The creature is then immune to this ability for the scene.",
        },
      ],
    },
  },
  {
    anchor: "horned-demon",
    description:
      "Horned demons are the foot soldiers of hell and answer the generals and demon lords. Horned demons are muscular humanoid red-skinned demons with curved horns and often wield various jagged weapons.",
    tactics: (
      <span>
        Horned demons fight in groups and rush heroes in hopes to prove their
        worth. Each turn they use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.horned-demon",
      kind: "monster",
      name: "Horned Demon",
      hp: 4,
      guard: 14,
      spirit: 12,
      pb: 4,
      size: "Medium",
      types: ["Fiend"],
      tier: 2,
      threat: "Minion",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      traits: [
        {
          id: "trait.infernal-death",
          name: "Infernal Death",
          description:
            "When a horned demon is reduced to 0 hit points, it explodes in profane energy. Each engaged creature to the horned demon takes 2 unholy damage.",
        },
      ],
      melee: { id: "strike.melee", amount: 2, damageType: "physical" },
      actions: [
        {
          id: "action.throw-hellfire",
          name: "Throw Hellfire",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "1 fire damage and 1 unholy damage",
        },
      ],
    },
  },
  {
    anchor: "infernal-herald",
    description:
      "Infernal heralds are representatives of the infamous demon lords, the rulers of the lower realms. Fortunate, or unfortunate depending on their master, chosen demons are promoted to become heralds and are treated with respect by other demons. Each infernal herald appears differntly depending on their patron who reshapes the herald based on their whim.",
    tactics: (
      <span>
        Infernal heralds prefer to stay further away from heroes to use mark of
        the pit while using summon demons to conjure lackeys to distract heroes.
        When the infernal herald or many allies are hurt, it will use demon
        lord's blessing.
      </span>
    ),
    primary: {
      id: "monster.infernal-herald",
      kind: "monster",
      name: "Infernal Herald",
      hp: 52,
      guard: 12,
      spirit: 14,
      pb: 4,
      size: "Large",
      types: ["Fiend"],
      tier: 2,
      threat: "Major",
      role: "Support",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 6, damageType: "physical" },
      traits: [majorMonster],
      actions: [
        {
          id: "action.mark-of-the-pit",
          name: "Mark of the Pit",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "6 unholy damage",
          success: (
            <span>
              Target is cursed until the start of the demon herald's next turn.
              While cursed, creatures gain{" "}
              <Modifier type="f" count="1" /> on
              attack rolls against the target
            </span>
          ),
        },
        {
          id: "action.demon-lords-blessing",
          name: "Demon Lord's Blessing",
          keywords: "magical, recharge",
          target: <span>All enemies within the infernal herald's zone</span>,
          defense: "Spirit",
          damage: "6 unholy damage",
          effect: (
            <span>
              Infernal Herald and allies within the demon's zone{" "}
              <ToolTip preset="heal" /> 4
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.summon-demons",
          name: "Summon Demons",
          keywords: "magical, range",
          effect:
            "The infernal herald conjures up to 4 horned demons within 1 zone. It can have a maximum of 5 horned demons summoned by this ability at a time.",
        },
      ],
    },
  },
  {
    anchor: "winged-demon",
    description:
      "Winged demons are the elit soldiers of hell. Winged demons are large, muscular humanoid demons with bat wings and long, curved claws.",
    tactics: (
      <span>
        Winged demons fight in groups and rush heroes in hopes to prove their
        worth. Each turn they use grasping claw and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    primary: {
      id: "monster.winged-demon",
      kind: "monster",
      name: "Winged Demon",
      hp: 6,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Large",
      types: ["Fiend"],
      tier: 3,
      threat: "Minion",
      vision: "night",
      speeds: "fly 1",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 3, damageType: "physical" },
      traits: [
        {
          id: "trait.infernal-death",
          name: "Infernal Death",
          description:
            "When a winged demon is reduced to 0 hit points, it explodes in profane energy. Each engaged creature to the winged demon takes 3 unholy damage.",
        },
      ],
      actions: [
        {
          id: "action.grasping-claw",
          name: "Grasping Claw",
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
              (overcome ends) by all winged demons participating in the strike
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "conquest-demon",
    description:
      "Conquest demons are the generals of the lower realms, only answering to the demon lords. Conquest demons marshal the armies of hell to fight the celestial hosts of the heavens or even lead demons against other demons in the case of political in fighting. Conquest demons are huge humanoid demons with with fiery skin, large wings, and wield weapons of pure fire.",
    tactics: (
      <span>
        Conquest demons prefer to get close to the heroes to get them in range
        of their flame aura. A conquest demon will start off combat by using
        hellfire arrival to teleport to their foes. Each turn the demon will use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and flame whip.
      </span>
    ),
    primary: {
      id: "monster.conquest-demon",
      kind: "monster",
      name: "Conquest Demon",
      hp: 108,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Huge",
      types: ["Fiend"],
      tier: 3,
      threat: "Major",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "cold, holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 12, damageType: "fire" },
      traits: [
        majorMonster,
        {
          id: "trait.death-throes",
          attackRoll: true,
          name: "Death Throes",
          description: (
            <span>
              When the conquest demon is reduced to 0 hit points, it explodes in
              hellfire. Make an attack roll against each creature's Spirit
              within 1 zone of the conquest demon, dealing 6 fire damage and 6
              unholy damage. Any creature reduced to 0 hit points from this
              damage is incinerated to ash.
            </span>
          ),
        },
        {
          id: "trait.flame-aura",
          name: "Flame Aura",
          description: (
            <span>
              The conquest demon's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (3 fire) to enemies.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.hellfire-arrival",
          name: "Hellfire Arrival",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Spirit",
          damage: "12 unholy damage",
          effect: (
            <span>
              Conquest demon can{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              to the targeted zone.
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.flame-whip",
          name: "Flame Whip",
          keywords: "range, weapon",
          target: "1 creature within 1 zone",
          defense: "Guard",
          damage: "6 fire damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              (overcome ends) and the conquest demon can pull the target to
              their zone
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "war-demon",
    description:
      "War demons are the greatest warriors of the hells and their arrival on the battlefield ensures doom for their foes. Unlike conquest demons that lead the armies of hell, war demons prefer to be in the thick of battle and revel in bloodshed. War demons are large demons encased in blood stained armor with dozens of weapons impaled on their body from past attempts to kill them. War demons prefer to wield large jagged glaives while telekinetically pulling weapons from their body to impale their foes.",
    tactics: (
      <span>
        War demons prefer to get close to the heroes to use lunging glaive or
        all foes to me! if available. If a foe tries to run, the war demon uses
        their no escape reaction. Against ranged foes, the war demon uses flying
        weapon to keep them in place.
      </span>
    ),
    primary: {
      id: "monster.war-demon",
      kind: "monster",
      name: "War Demon",
      hp: 54,
      guard: 18,
      spirit: 14,
      pb: 6,
      size: "Large",
      types: ["Fiend"],
      tier: 3,
      threat: "Standard",
      role: "Tank",
      vision: "night",
      resistances: "unholy",
      weaknesses: "holy",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      actions: [
        {
          id: "action.lunging-glaive",
          name: "Lunging Glaive",
          keywords: "weapon",
          target: <span>1 creature within the war demon's zone</span>,
          defense: "Guard",
          damage: "9 physical damage",
        },
        {
          id: "action.all-foes-to-me",
          name: "All Foes To Me!",
          keywords: "magical, recharge",
          target: <span>All enemies within 1 zone</span>,
          defense: "Guard",
          damage: "9 physical",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>{" "}
              and pulled to become{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              to the war demon
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.flying-weapon",
          name: "Flying Weapon",
          keywords: "range, weapon",
          target: "1 creature within 3 zones",
          defense: "Guard",
          damage: "3 physcial damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>{" "}
              until the target uses a maneuver to remove the impaling weapon
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.no-escape",
          attackRoll: true,
          name: "No Escape",
          keywords: "range, weapon",
          trigger: (
            <span>
              1 creature within the war demon's zone uses{" "}
              <Link className="internal-link" to="/combat-abilities#move">
                move
              </Link>
            </span>
          ),
          effect:
            "The war demon uses lunging glaive against the triggering creature. On a success or higher, the target is knocked prone",
        },
      ],
    },
  },
  {
    anchor: "death-demon",
    description:
      "Death demons are the greatest assassins of the hells and their appearance marks doom for their prey. Unlike other demons that enjoy tempting mortals into sin to condemn their soul, death demons consume the souls of their victims. Death demons look like large vulture humanoids that wield two curved daggers that leak necrotic energy.",
    tactics: (
      <span>
        Death demons prefer to get close to the heroes with their quick fly
        speed to use death blades. Death demons usually focus on the weakest
        hero, hoping to trigger consume soul and nourished by death. In addition
        to death blades, death demons use their maneuver to move across the
        battlefield to evade retaliation.
      </span>
    ),
    primary: {
      id: "monster.death-demon",
      kind: "monster",
      name: "Death Demon",
      hp: 48,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Large",
      types: ["Fiend"],
      tier: 3,
      threat: "Standard",
      role: "Skirmisher",
      vision: "night",
      resistances: "necrotic, unholy",
      weaknesses: "holy",
      speeds: "fly 2",
      melee: { id: "strike.melee", amount: 12, damageType: "physical" },
      traits: [
        {
          id: "trait.nourished-by-death",
          name: "Nourished By Death",
          description: (
            <span>
              The death demon gains <Modifier type="f" count="1" /> on attack
              rolls against <ToolTip preset="shaken" /> creatures. When the
              death demon gets a critical success on an attack roll or reduces a
              creature to 0 hit points, the death demon{" "}
              <ToolTip preset="heals" /> 6.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.death-blades",
          name: "Death Blades",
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
          damage: "12 necrotic damage",
          success: (
            <span>
              3{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              necrotic damage
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.consume-soul",
          name: "Consume Soul",
          keywords: "magical",
          trigger: (
            <span>
              The death demon deals damage to a <ToolTip preset="shaken" />{" "}
              creature, or deals damage that makes a creature shaken
            </span>
          ),
          target: "Triggering creature",
          defense: "Spirit",
          critical:
            "Same as a success, and the target is reduced to 0 hit points",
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
      ],
    },
  },
  {
    anchor: "plague-demon",
    description:
      "Plague demons are the feared even by other demons for their ability to spread magical diseases that agonize their victims. A plague demon's arrival in the mortal realms is soon followed by horrendous pandemics that decimate nearby civilizations unless the demon is stopped. Plague demons look like large beetle like humanoid with toxic slime dripping from its mandibles and claws.",
    tactics: (
      <span>
        Plague demons prefer to get close to the heroes to use venomous rend and
        keep heroes close for plague aura. Plague demons usually start combat by
        using madness plague on a group of heroes before diving in to use
        venomous rend.
      </span>
    ),
    primary: {
      id: "monster.plague-demon",
      kind: "monster",
      name: "Plague Demon",
      hp: 48,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Large",
      types: ["Fiend"],
      tier: 3,
      threat: "Standard",
      role: "Disabler",
      vision: "night",
      resistances: "toxic, unholy",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 9, damageType: "physical" },
      traits: [
        {
          id: "trait.plague-aura",
          attackRoll: true,
          name: "Plague Aura",
          description: (
            <span>
              The plague demon's zone is a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (3 toxic damage) to enemies. When a creature takes this damage,
              the plague demon makes an attack roll against the creature's
              Guard. On a success, the creature is{" "}
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (next turn ends).
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.venomous-rend",
          name: "Venomous Rend",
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
          damage: "9 toxic damage",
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
          id: "action.madness-plague",
          name: "Madness Plague",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 1 zone within 3 zones</span>,
          defense: "Guard",
          damage: "9 toxic damage",
          success: (
            <span>
              Target is confused (overcome ends), taking 3{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage while confused. While confused, they must use an
              action to{" "}
              <Link className="internal-link" to="/combat-abilities#charge">
                charge
              </Link>
              ,{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>
              , or use a tier 0 battle spell against their closest ally, if an
              eligible ally is available.
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.persistent-disease",
          name: "Persistent Disease",
          keywords: "magical, range",
          trigger: (
            <span>
              The plague demon sees a creature within 1 zone get a success on an
              overcome roll against an effect caused by the plague demon
            </span>
          ),
          effect:
            "The creature rerolls the overcome roll and takes the lower result",
        },
      ],
    },
  },
  {
    anchor: "demon-lord-of-greed",
    description:
      "The crafty and intelligent demon lord of greed is a master of demonic magic and legends say they created hellfire. Greed rules one of the seven realms of hell, and although they share a greed demon's fascination with treasure, Greed is more interested in acquiring magical knowledge and relics. Many heroes over the ages have tried to fell Greed, but all have fallen, while the arcane demon lord's treasure trove has only grown. The demon lord of greed appears as a tall demonic humanoid with elegant robes and jewels that show off their vast wealth.",
    tactics: (
      <span>
        The demon lord of greed starts combat with rain hellfire to weaken
        heroes, and prefers to stay far away. Each turn, Greed will use
        nullifying curse or hellfire rays while their winged demon minions
        distract the heroes. If a hero gets too close, Greed will use hellfire
        walk to teleport away.
      </span>
    ),
    primary: {
      id: "monster.demon-lord-of-greed",
      kind: "monster",
      name: "Demon Lord of Greed",
      hp: 252,
      guard: 14,
      spirit: 16,
      pb: 6,
      size: "Large",
      types: ["Fiend"],
      tier: 3,
      threat: "Boss",
      role: "Artillery",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 15, damageType: "physical" },
      traits: [bossMonster],
      actions: [
        {
          id: "action.nullifying-curse",
          name: "Nullifying Curse",
          keywords: "magical, range",
          target: <span>1 creature within 3 zones</span>,
          defense: "Spirit",
          damage: "15 unholy damage",
          success: "Target can't use or benefit from relics (next turn ends)",
        },
        {
          id: "action.hellfire-rays",
          name: "Hellfire Rays",
          keywords: "magical, range",
          target: <span>1d4 creatures within 3 zones</span>,
          defense: "Spirit",
          damage: "12 unholy damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              unholy damage
            </span>
          ),
        },
        {
          id: "action.rain-hellfire",
          name: "Rain Hellfire",
          keywords: "magical, range, recharge",
          target: <span>All creatures in 3 zones within 5 zones</span>,
          defense: "Spirit",
          damage: "18 unholy damage",
          success: (
            <span>
              6{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              unholy damage
            </span>
          ),
        },
      ],
      maneuvers: [
        {
          id: "maneuver.hellfire-walk",
          name: "Hellfire Walk",
          keywords: "magical, range",
          target: "1 zone within 1 zone",
          effect: (
            <span>
              Enemies engaged to the demon lord of greed take 6 unholy damage,
              and the demon lord{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleports
              </Link>{" "}
              anywhere within the targeted zone
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.summon-demons",
          name: "Summon Demons",
          round: "1",
          keywords: "magical, range",
          effect: "Greed conjures 6 winged demon minions within 2 zones",
        },
        {
          id: "boss-action.greeds-bounty",
          name: "Greed's Bounty",
          round: "3",
          keywords: "magical, range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          damage: "18 unholy damage",
          success:
            "Target chooses one of the following: they expend 3 mana if they have 3 mana to spend, or an encounter ability that hasn't been used yet can't be used for this scene. If neither option is available, the target suffers no additional effect.",
        },
        {
          id: "boss-action.greeds-hunger",
          name: "Greed's Hunger",
          round: "5",
          keywords: "magical, range",
          target: <span>All enemies</span>,
          defense: "Spirit",
          critical: "Same as a success, but the healing increases to 9",
          success: (
            <span>
              Target can't use or benefit from relics (overcome ends), and demon
              lord of greed <ToolTip preset="heals" /> 6
            </span>
          ),
          partial: "Target can't use or benefit from relics (next turn ends)",
        },
      ],
    },
  },
  {
    anchor: "demon-lord-of-wrath",
    description:
      "The brutish and dangerous demon lord of wrath is the demonic incarnation of carnage and is a walking apocalypse whose presence signals destruction. Wrath leads hell's armies with many powerful conquest demons under their command. Wrath is a towering muscular demon with volcanic skin encased in hellfire forged armor and wields a giant blade broken by many battles but kept together through powerful magic.",
    tactics: (
      <span>
        The demon lord of wrath prefers to fight near the heroes so they suffer
        from their scorching blood. Each turn, Wrath will use broken blade
        unless they have 4 wrath to use unleash wrath. As a maneuver, Wrath will
        use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        .
      </span>
    ),
    primary: {
      id: "monster.demon-lord-of-wrath",
      kind: "monster",
      name: "Demon Lord of Wrath",
      hp: 324,
      guard: 16,
      spirit: 14,
      pb: 6,
      size: "Huge",
      types: ["Fiend"],
      tier: 3,
      threat: "Boss",
      role: "Bruiser",
      vision: "night",
      resistances: "fire, unholy",
      weaknesses: "cold, holy",
      speeds: "fly 1",
      melee: { id: "strike.melee", amount: 18, damageType: "physical" },
      traits: [
        bossMonster,
        {
          id: "trait.wrath-unbound",
          name: "Wrath Unbound",
          description: (
            <span>
              When the demon lord of wrath takes damage, they gain 1 wrath up to
              a maximum of 4, which is represented by a d4. Wrath can only be
              increased once per turn. The demon lord adds a number of{" "}
              <Modifier type="f" /> to their attack rolls equal to their wrath.
            </span>
          ),
        },
        {
          id: "trait.scorching-blood",
          name: "Scorching Blood",
          description: (
            <span>
              When the demon lord of wrath takes damage, all enemies within
              their zone take 6 fire damage.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.broken-blade",
          name: "Broken Blade",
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
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
        },
        {
          id: "action.unleash-wrath",
          name: "Unleash Wrath",
          keywords: "magical",
          target: (
            <span>All enemies within the demon lord of wrath's zone</span>
          ),
          defense: "Guard",
          damage: "15 physical damage",
          requirement: "Wrath has 4 wrath",
          effect: (
            <span>
              Wrath swings their sword in a wide arc. Their wrath resets to 0,
              and they <ToolTip preset="heal" /> 9
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.titanic-leap",
          name: "Titanic Leap",
          round: "1",
          keywords: "range",
          target: "All creatures in 1 zone within 5 zones",
          defense: "Guard",
          damage: "15 physical damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#prone">
                prone
              </Link>
            </span>
          ),
          effect:
            "Wrath leaps across the battlefield, landing in the targeted zone",
        },
        {
          id: "boss-action.infernal-rampage",
          name: "Infernal Rampage",
          round: "3",
          keywords: "magical",
          duration: "Scene ends",
          effect:
            "All negative effects end on the demon lord of wrath and their damage deals direct damage. Their sword ignites in hellfire, making broken blade deal 21 unholy damage and unleash wrath deal 18 unholy damage.",
        },
        {
          id: "boss-action.burning-seismic-slam",
          name: "Burning Seismic Slam",
          round: "5",
          keywords: "magical, range",
          target: (
            <span>All enemies within the demon lord of wrath's zone</span>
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
          effect: (
            <span>
              {" "}
              The demon lord's zone becomes a{" "}
              <Link className="internal-link" to="/rules/combat#zone-types">
                dangerous zone
              </Link>{" "}
              (6 fire damage) for the scene
            </span>
          ),
        },
      ],
    },
  },
] as const satisfies readonly MonsterEntry[];
export default demons;
