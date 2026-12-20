import fortune from "../../assets/fortune-icon-v2.png";
import { Link } from "react-router-dom";
import Monster from "../../components/Monster";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
import type { PublishedClass } from "./types";

export const occultist = {
  id: "class.occultist",
  name: "Occultist",
  description: (
    <p>
      Occultists employ strange, forbidden, and often dangerous magic that other
      spellcasters shy away from. Play an occultist if you want to curse your
      foes and cast dark magic.
    </p>
  ),
  core: (
    <>
      <h2>Occultist Origins</h2>
      <p>Here are some suggestions for the origins of your magic:</p>
      <ul>
        <li>
          <span>
            <b>Gifted:</b> You made a pact with a powerful entity for your
            strange magic, or perhaps it was gifted upon you as a reward.
          </span>
        </li>
        <li>
          <span>
            <b>Innate:</b> Thanks to a magical bloodline, experimentation, or
            arcane exposure, eldritch magic flows through your veins and is a
            part of you.
          </span>
        </li>
        <li>
          <span>
            <b>Learned:</b> You have studied from forbidden texts to unlock the
            secrets of forbidden magic.
          </span>
        </li>
      </ul>
      <h2>Core Features</h2>
      <ul style={{ marginTop: "10px" }}>
        <li>
          <span>
            <b>Theme:</b> Arcane
          </span>
        </li>
        <li>
          <span>
            <b>Defense Bonus:</b> +1 to Spirit
          </span>
        </li>
        <li>
          <span>
            <b>Starting Hit Points:</b> 10
          </span>
        </li>
        <li>
          <span>
            <b>Recoveries:</b> 6
          </span>
        </li>
        <li>
          <span>
            <b>Training:</b> Mystic robes
          </span>
        </li>
        <li>
          <span>
            <b>Starting Equipment:</b> You gain mystic robes and an implement.
          </span>
          <ul className="secondary-list">
            <li>
              <span>
                <i>Suggestion:</i> You gain mystic robes and a wand as your
                implement.
              </span>
            </li>
          </ul>
        </li>
      </ul>
    </>
  ),
  features: [
    {
      id: "class.occultist.occultist-magic",
      level: 1,
      magic: {
        mana: { "1": 2, "5": 5, "8": 8 },
        traditions: [
          "death",
          "eldritch",
          "enchantment",
          "gravity",
          "illusion",
          "shadow",
          "teleportation",
          "time",
          "unholy",
        ],
        startingTraditions: 2,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [2, 4, 6, 9],
      },
      name: "Occultist Magic",
      body: (
        <>
          <p>You channel strange and dark magic.</p>
          <ul>
            <li>
              <span>
                <b>Mana:</b> 2, increasing to 5 at 5th level, and 8 at 8th level
              </span>
            </li>
            <li>
              <span>
                <b>Magic Tradition:</b> You learn two of the following magic
                traditions:{" "}
                <Link className="internal-link" to="/battle-spells#death">
                  death
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#eldritch">
                  eldritch
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#enchantment">
                  enchantment
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#gravity">
                  gravity
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#illusion">
                  illusion
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#shadow">
                  shadow
                </Link>{" "}
                ,{" "}
                <Link
                  className="internal-link"
                  to="/battle-spells#teleportation"
                >
                  teleportation
                </Link>{" "}
                ,{" "}
                <Link className="internal-link" to="/battle-spells#time">
                  time
                </Link>{" "}
                , or{" "}
                <Link className="internal-link" to="/battle-spells#unholy">
                  unholy
                </Link>
                . You learn a battle spell from each chosen tradition.
              </span>
              <ul className="secondary-list">
                <li>
                  <span>
                    <i>Suggestion:</i> You learn the eldritch and teleportation
                    magic traditions. From the eldritch tradition, you learn the
                    telekinetic push and otherworldly whispers battle spells,
                    and from the teleportation tradition you learn dimensional
                    shutter and dimensional step battle spells.
                  </span>
                </li>
              </ul>
            </li>
            <li>
              <span>
                <b>Spells at Higher Levels:</b> At levels 2, 4, 6, and 9, you
                learn a battle spell or a magic tradition from the previous
                list.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.occultist.hex",
      level: 1,
      card: {
        name: "Hex",
        actType: "Maneuver",
        descriptor: "You curse a foe with dark magic.",
        frequency: "At-will",
        target: "1 creature within 2 zones",
        duration:
          "Scene ends, target dies, or you use this ability again on another creature",
        effect: (
          <span>
            Target is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>
          </span>
        ),
      },
    },
    {
      id: "class.occultist.weakening-curse",
      level: 3,
      card: {
        name: "Weakening Curse",
        actType: "Reaction",
        descriptor: "You further weaken a debilitated foe.",
        frequency: "At-will",
        keywords: "Magical, Range",
        trigger: (
          <span>
            You see a creature make a roll with at least one{" "}
            <Modifier type="mf" />
          </span>
        ),
        effect: (
          <span>
            Increase the number of <Modifier type="mf" /> by +1 on the
            triggering roll.
          </span>
        ),
      },
    },
  ],
  subclassLevel: 1,
  subclassIntro: (
    <p>
      Choose the warlock subclass, or another subclass of your choice. At 1st
      level, you gain features from your chosen subclass.
    </p>
  ),
  subclasses: [
    {
      id: "subclass.occultist.warlock",
      name: "Warlock",
      subtitle: "Seeker of Forbidden Power",
      description: (
        <p>
          Through dark deals and forbidden studies you unlock unnatural pathways
          to power best left forgotten.
        </p>
      ),
      features: [
        {
          id: "subclass.occultist.warlock.dark-empowerment",
          level: 1,
          name: "Dark Empowerment",
          body: (
            <>
              <p>
                When you make a roll, you can take direct damage equal to your
                proficiency bonus to gain{" "}
                <b>
                  +1 <img className="icon" src={fortune} alt="fortune icon" />
                </b>{" "}
                to the roll.
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "subclass.occultist.binder",
      name: "Binder",
      subtitle: "Master of Bound Spirits",
      description: (
        <p>
          You have bound a dark spirit to serve you, and can empower it in
          battle.
        </p>
      ),
      features: [
        {
          id: "subclass.occultist.binder.binders-familiar",
          level: 1,
          themeGrant: "theme.arcane.familiar",
          companionTypes: ["aberration", "fiend", "undead"],
          name: "Binder’s Familiar",
          body: (
            <>
              <p>
                You gain the familiar theme talent, but your familiar is either
                an aberration, fiend, or undead. You also gain the following
                ability:
              </p>
            </>
          ),
        },
        {
          id: "subclass.occultist.binder.empower-familiar",
          level: 1,
          grantedBy: "subclass.occultist.binder.binders-familiar",
          creature: (
            <Monster
              name="Empowered Familiar"
              type="Medium Aberration, Fiend, or Undead (same as your familiar)"
              hp="8 per your tier"
              evn="10 + your proficiency bonus (PB)"
              // mgt="12 + PB"
              res="8 + PB"
              pb="PB"
              resistances="unholy (fiend only), necrotic (undead only), psychic (aberration only)"
              weaknesses="holy (fiend and undead only)"
              traits={[
                {
                  name: "Hex Challenger",
                  description: (
                    <span>
                      The target of your hex is{" "}
                      <Link className="internal-link" to="/conditions#taunted">
                        taunted
                      </Link>{" "}
                      by your familiar
                    </span>
                  ),
                },
              ]}
              summons
              basicMelee="PB physical"
            />
          ),
          card: {
            name: "Empower Familiar",
            actType: "Action",
            descriptor:
              "You use dark magic to grow and strengthen your familiar to fight alongside you.",
            frequency: "At-will",
            keywords: "Magical, Summon",
            duration: "Focus until scene ends",
            effect:
              "You spend mana equal to your tier to transform your familiar, which then uses the empowered familiar stat block. When your empowered familiar is reduced to 0 hit points, it reverts to its normal form.",
          },
        },
      ],
    },
    {
      id: "subclass.occultist.curseblade",
      name: "Curseblade",
      subtitle: "Wielder of Cursed Steel",
      description: (
        <p>
          Unlike other occultists, you prefer to cast dark magic alongside your
          weapons.
        </p>
      ),
      features: [
        {
          id: "subclass.occultist.curseblade.curseblade-training",
          level: 1,
          name: "Curseblade Training",
          body: (
            <>
              <p>You gain the following benefits:</p>
              <ul>
                <li>
                  <span>
                    Your starting hit points increase to 12, and your recoveries
                    increase to 7.
                  </span>
                </li>
                <li>
                  <span>
                    You gain training in light armor, shields, and all weapons.
                  </span>
                </li>
                <li>
                  <span>
                    You gain one armor, one weapon, and either another weapon or
                    shield from your starting equipment.
                  </span>
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
  ],
  talents: [
    {
      id: "class.occultist.curse-spell",
      tier: 1,
      card: {
        name: "Curse Spell",
        actType: "Reaction",
        descriptor: "You siphon spell energy to place a minor hex on an enemy.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger: "You cast a battle spell",
        effect:
          "Choose one target within your zone. The target takes +1 misfortune to their next roll (next turn ends).",
      },
    },
    {
      id: "class.occultist.dark-favor",
      tier: 1,
      name: "Dark Favor",
      body: (
        <>
          <p>
            When you see the target of your hex die, you gain temporary hit
            points equal to your proficiency bonus (scene ends).
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.expanded-occultist-magic",
      tier: 1,
      repeatable: true,
      spellOrTradition: true,
      name: "Expanded Occultist Magic",
      body: (
        <>
          <p>
            Learn a battle spell or{" "}
            <Link className="internal-link" to="/battle-spells">
              magic tradition
            </Link>{" "}
            from one listed in occultist magic. You can take this class talent
            multiple times.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.punishing-spell",
      tier: 1,
      card: {
        name: "Punishing Spell",
        actType: "Reaction",
        descriptor: "Your spell punishes a foe's resilience.",
        frequency: "At-will",
        keywords: "Spellshape",
        trigger:
          "You cast a battle spell that imposes a condition with duration next turn ends",
        effect:
          "Choose one target of the triggering spell, and extend the duration of the condition on that target to the end of the scene",
      },
    },
    {
      id: "class.occultist.rapid-hex",
      tier: 1,
      card: {
        name: "Rapid Hex",
        actType: "Reaction",
        descriptor: "As your cursed foe falls, you curse another.",
        frequency: "At-will",
        trigger: "You see the target of your hex die",
        effect: "Use hex against a new target",
      },
    },
    {
      id: "class.occultist.blinding-spell",
      tier: 2,
      card: {
        name: "Blinding Spell",
        actType: "Reaction",
        descriptor: "You weave a blinding hex on a spell.",
        frequency: "Encounter",
        keywords: "Spellshape",
        trigger: (
          <span>
            You get a success or higher on an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            with a battle spell
          </span>
        ),
        effect: (
          <span>
            Choose one target of the triggering attack roll to become{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              blinded
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "class.occultist.burning-hex",
      tier: 2,
      name: "Burning Hex",
      body: (
        <>
          <p>
            The target of your hex takes necrotic, psychic, or unholy (your
            choice){" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            damage equal to your tier. This ongoing damage only ends when the
            creature is no longer the target of your hex or the scene ends.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.defensive-sacrifice",
      tier: 2,
      prerequisite: "Requirement: binder subclass",
      requiresSubclass: "subclass.occultist.binder",
      card: {
        name: "Defensive Sacrifice",
        actType: "Reaction",
        descriptor:
          "You transfer the incoming pain of an ally onto your familiar.",
        frequency: "Encounter",
        keywords: "Magical",
        trigger:
          "You see a creature take damage within your empowered familiar’s zone",
        effect:
          "Your familiar instead takes the triggering damage. If the damage reduces your familiar to 0 hit points, remaining damage is dealt to the original target.",
      },
    },
    {
      id: "class.occultist.dimensional-hex",
      tier: 2,
      prerequisite: "Requirement: curseblade subclass",
      requiresSubclass: "subclass.occultist.curseblade",
      name: "Dimensional Hex",
      body: (
        <>
          <p>
            When you use hex, you can{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to the target. On subsequent turns as a maneuver, you can teleport
            to become engaged to the target of your hex as long as they are
            within 1 zone.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.risky-exchange",
      tier: 2,
      prerequisite: "Requirement: warlock subclass",
      requiresSubclass: "subclass.occultist.warlock",
      name: "Risky Exchange",
      body: (
        <>
          <p>
            When you cast a spell, you can take direct damage equal to your{" "}
            <ToolTip preset="shakenVal" /> to increase the spell’s tier by one.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.constant-curse",
      tier: 3,
      name: "Constant Curse",
      body: (
        <>
          <p>
            You get a second reaction that you can only use on weakening curse.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.dark-link",
      tier: 3,
      prerequisite: "Requirement: warlock subclass",
      requiresSubclass: "subclass.occultist.warlock",
      name: "Dark Link",
      body: (
        <>
          <p>
            You create a bond between you and your hex target. When you take
            damage, your hex target takes the same amount of direct damage.
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.greater-familiar",
      tier: 3,
      prerequisite: "Requirement: binder subclass",
      requiresSubclass: "subclass.occultist.binder",
      name: "Greater Familiar",
      body: (
        <>
          <p>
            Your empowered familiar gains a benefit depending on its creature
            type:
          </p>
          <ul>
            <li>
              <span>
                <i>Aberration:</i> On a successful{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                against your hex target, the target becomes{" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends).
              </span>
            </li>
            <li>
              <span>
                <i>Fiend:</i> Your familiar gains a fly speed of 1 and deals
                additional damage equal to your tier when it strikes the target
                of your hex.
              </span>
            </li>
            <li>
              <span>
                <i>Undead:</i> When your familiar is reduced to 0 hit points,
                make an{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome roll
                </Link>
                . On a success, your familiar is instead reduced to 1 hit point.
                Any damage from a critical success or holy damage ignores this
                feature.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "class.occultist.lifedrinker",
      tier: 3,
      prerequisite: "Requirement: curseblade subclass",
      requiresSubclass: "subclass.occultist.curseblade",
      name: "Lifedrinker",
      body: (
        <>
          <p>
            When you{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            the target of your hex, you gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus (scene ends).
          </p>
        </>
      ),
    },
    {
      id: "class.occultist.twin-hex",
      tier: 3,
      name: "Twin Hex",
      body: (
        <>
          <p>When you use hex, choose two targets.</p>
        </>
      ),
    },
  ],
} as const satisfies PublishedClass;
