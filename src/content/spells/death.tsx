import Monster from "../../components/Monster";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const deathSpells = [
  {
    id: "spell.death.minor-drain",
    anchor: "death-minor-drain",
    name: "Minor Drain",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "As your hand glows with dark power, you steal a foe’s lifeforce.",
      frequency: "Spell 0 (Death)",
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
      keywords: "Magical, Melee",
      damage: "3 necrotic damage per your tier",
      critical: (
        <span>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.death.wither",
    anchor: "death-wither",
    name: "Wither",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You decay your enemy with necrotic energy.",
      frequency: "Spell 0 (Death)",
      target: "1 creature within 3 zones",
      keywords: "Magical, Range",
      defense: "Spirit",
      damage: "2 necrotic damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.death.enfeeble",
    anchor: "death-enfeeble",
    name: "Enfeeble",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You curse a foe with necromantic energy, causing their muscles to weaken.",
      frequency: "Spell 1 (Death)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "4 necrotic damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.death.necrosis-field",
    anchor: "death-necrosis-field",
    name: "Necrosis Field",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You infuse the land with draining magic.",
      frequency: "Spell 1 (Death)",
      keywords: "Escalation, Magical, Range",
      target: "All creatures in 1 zone within 3 zones",
      defense: "Spirit",
      damage: "2 necrotic damage per spell tier",
      effect: (
        <span>
          Targeted zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zone
          </Link>{" "}
          (1 necrotic damage per spell tier) for the scene
        </span>
      ),
    },
  },
  {
    id: "spell.death.summon-undead",
    anchor: "death-summon-undead",
    name: "Summon Undead",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You raise the dead to bring forth an undead abomination.",
      frequency: "Spell 1 (Death)",
      keywords: "Magical, Range, Summon",
      duration: "Focus until scene ends",
      effect: "You summon an undead (ghost, ghoul, or zombie) within 1 zone.",
    },
    supplement: (
      <Monster
        name="Undead"
        type="Medium Undead"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="necrotic, physical (ghost only)"
        weaknesses="holy"
        summons
        accordion
        basicMelee="double ST physical or necrotic (ghost only)"
        traits={[
          {
            name: "Unnatural Endurance (zombie only)",
            description: (
              <span>
                When the undead is reduced to 0 hit points, it can succeed on an{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome roll
                </Link>{" "}
                to instead be reduced to 1 hit point. Holy damage or damage from
                a critical successful{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                ignore this trait.
              </span>
            ),
          },
          {
            name: "Death Stench (ghoul only)",
            description: (
              <span>
                Creatures that end their turn{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                to the undead must succeed on an{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome roll
                </Link>{" "}
                or become{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends).
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.death.vampiric-drain",
    anchor: "death-vampiric-drain",
    name: "Vampiric Drain",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You touch a foe, and drain their vitality like a vampire.",
      frequency: "Spell 1 (Death)",
      keywords: "Escalation, Magical, Melee",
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
      damage: "5 necrotic damage per spell tier",
      success: (
        <span>
          You <ToolTip preset="heal" /> equal to half the damage dealt
        </span>
      ),
    },
  },
  {
    id: "spell.death.blood-tendril",
    anchor: "death-blood-tendril",
    name: "Blood Tendril",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You connect a line of dark blood from you to your foe, which you can use to drain their vitality.",
      frequency: "Spell 2 (Death)",
      target: "1 creature within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "4 necrotic damage per spell tier",
      effect: (
        <span>
          Whenever you deal damage from this spell, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to half the damage dealt (scene ends)
        </span>
      ),
      success:
        "You become linked to the target for the scene while you focus. When you focus on this spell, the target takes 2 necrotic damage per spell tier.",
    },
  },
  {
    id: "spell.death.withering-wave",
    anchor: "death-withering-wave",
    name: "Withering Wave",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You unleash a blast of necrotic energy that saps the strength of nearby foes.",
      frequency: "Spell 2 (Death)",
      target: "All enemies in your zone",
      keywords: "Escalation, Magical",
      defense: "Spirit",
      damage: "2 necrotic damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.death.word-of-death",
    anchor: "death-word-of-death",
    name: "Word of Death",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "With a single word, you imbue your foe with necrotic energy to force undeath upon them.",
      frequency: "Spell 3 (Death)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage:
        "5 necrotic damage per spell tier. If this damage kills the target, then they are reanimated as a death wraith (see below statistics) under your control, and this spell gains the summon keyword. The death wraith lasts as long as you focus on it during the scene.",
    },
    supplement: (
      <Monster
        name="Death Wraith"
        type="Undead (same size as original target)"
        hp="6 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="same speeds as original target"
        resistances="necrotic"
        weaknesses="holy"
        summons
        accordion
        basicMelee="triple ST necrotic"
        actions={[
          {
            // basic: true,
            name: "Death Touch",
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
            damage: "triple ST necrotic damage",
            success: "hindered (scene ends)",
          },
        ]}
      />
    ),
  },
] as const satisfies readonly BattleSpell[];
