import { AttackText } from "../../components/AbilityCard/AttackText";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import type { Relic } from "./types";
export const relicOther = [
  {
    id: "item.relicother.acrobatic-boots",
    name: "Acrobatic Boots",
    tier: 1,
    description: (
      <p className="item__description">
        <i>You can spring to your feet in an instant with these boots.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing the boots, you can{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          to stand up as a free action on your turn.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.belt-of-vitality",
    name: "Belt of Vitality",
    benefit: { hpPerProficiency: 1 },
    tier: 1,
    description: (
      <p className="item__description">
        <i>This belt strengthens your constitution.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing this belt, your maximum hit points increase by your
          proficiency bonus. You lose these extra hit points if you take off the
          belt.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.cloak-of-shadows",
    name: "Cloak of Shadows",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This magical weapon possesses an elemental rune.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While aligned to this item, you gain <Modifier type="f" count="1" />{" "}
          on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          on sneaky actions to avoid detection.{" "}
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.dimensional-boots",
    name: "Dimensional Boots",
    tier: 1,
    description: (
      <p className="item__description">
        <i>You can teleport short distances using these boots.</i>
      </p>
    ),
    grants: ["spell.teleportation.dimensional-step"],
    freeCastAtHeroTier: "Once per scene",
    body: (
      <>
        <p>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , while wearing these boots, you can cast the{" "}
          <Link
            className="internal-link"
            to="/battle-spells#teleportation-dimensional-step"
          >
            dimensional step
          </Link>{" "}
          battle spell at a spell tier equal to your tier without spending mana.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.gauntlets-of-giant-strength",
    name: "Gauntlets of Giant Strength",
    tier: 1,
    description: (
      <p className="item__description">
        <i>These gauntlets are imbued with the magical might of giants.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these gauntlets, you gain{" "}
          <Modifier count="1" type="f" /> to{" "}
          <Link className="internal-link" to="/combat-abilities#overpower">
            overpower
          </Link>{" "}
          and skill rolls involving athleticism.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.goggles-of-night",
    name: "Goggles of Night",
    benefit: { vision: "Night Vision" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>These goggles let you see in the dark as if it were daytime.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these goggles, you have <ToolTip preset="night" />.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.ring-of-freedom",
    name: "Ring of Freedom",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This ring is carved with symbols of chains being broken.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing this ring, you gain <Modifier count="1" type="f" /> on{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome rolls
          </Link>{" "}
          against effects that impose the{" "}
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          conditions. You also ignore difficult zones.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.spider-climbing-boots",
    name: "Spider Climbing Boots",
    benefit: { movement: "Climb" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          These boots stick to walls and other surfaces to make it easier to
          climb.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these boots, you gain a climb speed equal to your land
          speed.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.striding-boots",
    name: "Striding Boots",
    tier: 1,
    description: (
      <p className="item__description">
        <i>These boots can briefly enhance one’s speed.</i>
      </p>
    ),
    ability: {
      id: "item.relicother.striding-boots.nimble-step",
      card: {
        descriptor:
          "By clicking the boots together, you gain a burst of speed.",
        name: "Nimble Step",
        actType: "Free",
        frequency: "Encounter",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
          </span>
        ),
      },
    },
  },
  {
    id: "item.relicother.webbed-boots",
    name: "Webbed Boots",
    benefit: { movement: "Swim" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>These boots have webbing to help you swim underwater.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these boots, you gain a swim speed equal to your land
          speed.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.boots-of-speed",
    name: "Boots of Speed",
    benefit: { speed: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>These boots let you stride quicker than normal.</i>
      </p>
    ),
    body: (
      <>
        <p>While wearing these boots, your land speed increases by +1.</p>
      </>
    ),
  },
  {
    id: "item.relicother.bracers-of-defense",
    name: "Bracers of Defense",
    benefit: { guard: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>These bracers ward your body from physical harm.</i>
      </p>
    ),
    body: (
      <>
        <p>While wearing these bracers, you gain +1 to your Guard.</p>
      </>
    ),
  },
  {
    id: "item.relicother.communication-stones",
    name: "Communication Stones",
    tier: 2,
    description: (
      <p className="item__description">
        <i>These two small stones are covered in runes of arcane magic.</i>
      </p>
    ),
    body: (
      <>
        <p>
          This relic comes in a pair, but only one holder needs to be aligned to
          use this relic. While holding onto one stone, one can have a
          telepathic conversation with the holder of the other stone as long as
          both stones are in the same realm.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.dimensional-shackles",
    name: "Dimensional Shackles",
    tier: 2,
    description: (
      <p className="item__description">
        <i>These rune covered manacles prevent a creature from teleporting.</i>
      </p>
    ),
    attackRoll: true,
    body: (
      <>
        <p>
          {" "}
          <AttackText>
            As an action, you can apply these shackles to an{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature by making an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target’s Guard. On a success, the target is{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (overcome ends) and can’t{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            while seized.
          </AttackText>
        </p>
        <p>
          You can also apply these shackles to a willing or helpless creature
          without making an attack roll. The creature can't teleport or remove
          the shackles without succeeding on a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.greater-belt-of-vitality",
    name: "Greater Belt of Vitality",
    benefit: { hpPerProficiency: 1, recoveries: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>This belt strengthens your constitution.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing this belt, your maximum hit points increase by your
          proficiency bonus and your maximum recoveries increase by 1. You lose
          these extra hit points and recovery if you take off the belt.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.greater-cloak-of-shadows",
    frequency: "Once per scene",
    name: "Greater Cloak of Shadows",
    tier: 2,
    description: (
      <p className="item__description">
        <i>This cloak allows you to move in shadows.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While aligned to this item, you gain <Modifier type="f" count="1" />{" "}
          on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          on sneaky actions to avoid detection. Once per scene, you can become{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>
          . The invisibility ends when you use a hostile ability or the scene
          ends.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.greater-gauntlets-of-giants-strength",
    anchor: "other-items/greater-gauntlets-of-giants-strength",
    name: "Greater Gauntlets of Giant Strength",
    tier: 2,
    description: (
      <p className="item__description">
        <i>These gauntlets are imbued with the magical might of giants.</i>
      </p>
    ),
    ability: {
      id: "item.relicother.greater-gauntlets-of-giants-strength.giant-form",
      card: {
        descriptor: "The gauntlets enlarge your body.",
        name: "Giant Form",
        actType: "Maneuver",
        duration: "Scene ends",
        frequency: "Encounter",
        keywords: "Magical",
        effect: "Your size increases by one size",
      },
    },
    body: (
      <>
        <p>
          While wearing these gauntlets, you gain{" "}
          <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/combat-abilities#overpower">
            overpower
          </Link>{" "}
          and skill rolls involving athleticism. You also gain the following
          ability:
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.headband-of-will",
    name: "Headband of Will",
    benefit: { spirit: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>This headband protects the user’s mind.</i>
      </p>
    ),
    body: (
      <>
        <p>While wearing this headband, your Spirit increases by +1.</p>
      </>
    ),
  },
  {
    id: "item.relicother.miniature-ship",
    name: "Miniature Ship",
    tier: 2,
    description: (
      <p className="item__description">
        <i>This miniature replica of a sailing ship can grow in size.</i>
      </p>
    ),
    body: (
      <>
        <p>
          As an action, you can transform the miniature ship into a sailing ship
          large enough to fit a sizeable crew. You can transform the ship back
          to its smaller form as an action.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.portable-hole",
    name: "Portable Hole",
    tier: 2,
    description: (
      <p className="item__description">
        <i>A silk cloth that creates a portal to a secret room.</i>
      </p>
    ),
    body: (
      <>
        <p>
          As a maneuver, you can apply the silk cloth to a surface which
          instantly creates a medium sized entrance to an extra-dimensional
          space that is 10 feet wide and 10 feet long with breathing air. You
          can spend a maneuver to pick up the cloth and close the portal to the
          miniature dimension. Any item or creature placed inside the
          extra-dimensional space remains inside once the entrance is closed.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.revealing-dust",
    name: "Revealing Dust",
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          A bag of magical dust that sparkles in the air and reveals the
          invisible.
        </i>
      </p>
    ),
    ability: {
      id: "item.relicother.revealing-dust.revealing-dust",
      card: {
        descriptor:
          "You throw magical dust into the air to reveal invisible foes.",
        name: "Revealing Dust",
        actType: "Maneuver",
        duration: "Scene ends",
        frequency: "Encounter",
        keywords: "Magical",
        target: "Your zone",
        effect: (
          <span>
            Any{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              invisible
            </Link>{" "}
            creature that starts their turn in or enters the affected zone
            becomes visible (scene ends). Any invisible object within the
            affected zone immediately becomes visible (scene ends).
          </span>
        ),
      },
    },
  },
  {
    id: "item.relicother.winged-boots",
    name: "Winged Boots",
    benefit: { movement: "Fly" },
    tier: 2,
    description: (
      <p className="item__description">
        <i>These boots have miniature feathered wings attached to them.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these boots, you gain a fly speed equal to your land
          speed.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.glasses-of-true-sight",
    name: "Glasses of True Sight",
    benefit: { vision: "True Sight" },
    tier: 3,
    description: (
      <p className="item__description">
        <i>These glasses let you see anyone hidden from you.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing these glasses, you can see in mundane and magical
          darkness, see{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>{" "}
          creatures and objects, and perceive the true appearance of creatures
          and objects concealed by magical illusions or transformations.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.ring-of-heroism",
    name: "Ring of Heroism",
    benefit: { proficiency: 1 },
    tier: 3,
    description: (
      <p className="item__description">
        <i>This golden ring is carved with symbols of legendary heroes.</i>
      </p>
    ),
    body: (
      <>
        <p>While wearing this ring, your proficiency bonus increases by +1.</p>
      </>
    ),
  },
  {
    id: "item.relicother.ring-of-invisibility",
    name: "Ring of Invisibility",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This ring is made of almost translucent silver.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing this ring, you can use an action to become{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>
          . The invisibility ends if you use a hostile ability or end the
          invisibility as a free action.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.ring-of-regeneration",
    name: "Ring of Regeneration",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This ring is carved with symbols of life and growth.</i>
      </p>
    ),
    body: (
      <>
        <p>
          While wearing this ring, you gain <ToolTip preset="regen" /> equal to
          your tier while <ToolTip preset="shaken" />.
        </p>
      </>
    ),
  },
  {
    id: "item.relicother.scarab-of-invulnerability",
    name: "Scarab of Invulnerability",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This golden scarab shields its user.</i>
      </p>
    ),
    ability: {
      id: "item.relicother.scarab-of-invulnerability.perfect-invulnerability",
      card: {
        descriptor: "The magical scarab wards you from all harm.",
        name: "Perfect Invulnerability",
        actType: "Maneuver",
        duration: "End of your next turn",
        frequency: "Encounter",
        keywords: "Magical",
        effect: "Any damage you take is reduced to 0",
      },
    },
  },
] as const satisfies readonly Relic[];
