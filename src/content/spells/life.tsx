import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const lifeSpells = [
  {
    id: "spell.life.minor-heal",
    anchor: "life-minor-heal",
    name: "Minor Heal",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You infuse a nearby creature with life.",
      frequency: "Spell 0 (Life)",
      target: "1 creature within your zone",
      keywords: "Magical",
      effect: "Target can spend a recovery",
    },
  },
  {
    id: "spell.life.stabilize",
    anchor: "life-stabilize",
    name: "Stabilize",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor: "You infuse a dying creature with life.",
      frequency: "Spell 0 (Life)",
      target: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#dying">
            unconscious
          </Link>{" "}
          creature within your zone
        </span>
      ),
      keywords: "Magical",
      effect: (
        <span>
          Target <ToolTip preset="heals" /> equal to your tier
        </span>
      ),
    },
  },
  {
    id: "spell.life.life-link",
    anchor: "life-life-link",
    name: "Life Link",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You link your lifeforce with another.",
      frequency: "Spell 1 (Life)",
      target: "1 creature per spell tier within your zone other than yourself",
      keywords: "Magical",
      duration: "Scene ends",
      effect:
        "Each time a target takes damage, they take half the damage and you take the same amount before resistances are applied.",
    },
  },
  {
    id: "spell.life.mass-heal",
    anchor: "life-mass-heal",
    name: "Mass Heal",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You infuse everyone with positive energy.",
      frequency: "Spell 1 (Life)",
      target: "Each creature of your choice within your zone",
      keywords: "Magical",
      effect: (
        <span>
          Target can spend a recovery, but they instead{" "}
          <ToolTip preset="heal" /> 7 per spell tier
        </span>
      ),
    },
  },
  {
    id: "spell.life.quick-heal",
    anchor: "life-quick-heal",
    name: "Quick Heal",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor: "With a word, you mend an ally’s wounds.",
      frequency: "Spell 1 (Life)",
      keywords: "Magical, Range",
      target: "1 creature within 1 zone",
      effect: (
        <span>
          Target can spend a recovery, but they instead{" "}
          <ToolTip preset="heal" /> 8 per spell tier
        </span>
      ),
    },
  },
  {
    id: "spell.life.restore",
    anchor: "life-restore",
    name: "Restore",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You send positive energy to remove debilitations from an ally.",
      frequency: "Spell 1 (Life)",
      keywords: "Magical",
      target: "1 creature per spell tier within your zone",
      effect: "End 1 condition affecting the target",
    },
  },
  {
    id: "spell.life.emergency-revival",
    anchor: "life-emergency-revival",
    name: "Emergency Revival",
    tier: 2,
    actionType: "Reaction",
    card: {
      descriptor: "With a word, you save an ally from near death.",
      frequency: "Spell 2 (Life)",
      trigger: (
        <span>You see a creature within 1 zone reduced to 0 hit points</span>
      ),
      keywords: "Magical, Range",
      effect: (
        <span>
          Triggering creature can spend a recovery, but they instead{" "}
          <ToolTip preset="heal" /> 8 per spell tier, or heal 1 if they don't
          spend a recovery
        </span>
      ),
    },
  },
  {
    id: "spell.life.regeneration",
    anchor: "life-regeneration",
    name: "Regeneration",
    tier: 2,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You fill a creature with energy that constantly heals dire wounds.",
      frequency: "Spell 2 (Life)",
      target:
        "1 creature (+1 creatures for each higher spell tier) within your zone",
      duration: "Scene ends",
      keywords: "Magical",
      effect: (
        <span>
          <span>
            If <ToolTip preset="shaken" />, they <ToolTip preset="heal" /> 1 per
            spell tier. While shaken, they gain <ToolTip preset="regen" /> equal
            to the spell tier.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.life.wellspring-of-life",
    anchor: "life-wellspring-of-life",
    name: "Wellspring of Life",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You infuse a creature with enough positive energy that they exude healing energy.",
      frequency: "Spell 3 (Life)",
      target: "1 creature within 2 zones",
      keywords: "Aura, Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Target ends all negative conditions affecting them, and gains{" "}
          <ToolTip preset="regen" /> 2 per the spell tier while{" "}
          <ToolTip preset="shaken" />. At the start of their turn, all shaken
          allies within their zone also heal this same amount.
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
