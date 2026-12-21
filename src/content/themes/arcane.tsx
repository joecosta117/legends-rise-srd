import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Theme } from "./types";
import { rapidDowntime, spellLearner } from "./shared";

export const arcane = {
  id: "theme.arcane",
  anchor: "arcane",
  name: "Arcane",
  summary: "You use arcane magic to manifest creative solutions.",
  description:
    "You see challenges as puzzles to solve through clever use of magic, usually arcane in nature.",
  talents: [
    {
      id: "theme.arcane.arcane-improviser",
      name: "Arcane Improviser",
      tier: 1,
      body: (
        <span>
          You can attempt{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          you don't know, but you take <Modifier type="mf" count="1" /> to the{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.arcane.arcane-message",
      name: "Arcane Message",
      tier: 1,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can send a short message to another creature within the same
          continent, increasing to within the same realm at tier 2 and later
          anywhere at tier 3. The receiver can send a short message back to you.
        </span>
      ),
    },
    {
      id: "theme.arcane.artificer",
      name: "Artificer",
      tier: 1,
      body: (
        <span>
          You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          related to recalling information on relics and the{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            craft downtime activity
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.arcane.familiar",
      name: "Familiar",
      tier: 1,
      body: (
        <span>
          You gain the service of a minor spirit that takes the form of a tiny
          creature such as an animal or construct. Your familiar’s defenses
          equal 8 + your proficiency bonus and it has hit points equal to double
          your proficiency bonus, but the familiar isn't strong enough to fight.
          You and your familiar can telepathically communicate with one another
          within 1 mile, increasing to within the same continent at tier 2 and
          later within the same realm at tier 3. When the familiar is reduced to
          0 hit points, it dies, but you can resummon it at full hit points by
          spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the familiar.
        </span>
      ),
    },
    {
      id: "theme.arcane.magic-specialist",
      repeatable: true,
      distinctChoice: "knownTradition",
      name: "Magic Specialist",
      tier: 1,
      body: (
        <span>
          Choose one{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          you know. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you use{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with the chosen magic tradition. You can choose this theme talent more
          than once, but each time you must pick a different magic tradition.
        </span>
      ),
    },
    {
      id: "theme.arcane.rapid-downtime",
      sharedTalent: "rapid-downtime",
      name: "Rapid Downtime",
      tier: 1,
      body: <>{rapidDowntime}</>,
    },
    {
      id: "theme.arcane.sense-magic",
      name: "Sense Magic",
      tier: 1,
      body: (
        <span>
          You can always detect magic near you, such as in the same room, but
          you don’t know the precise location or nature of the magic. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can heighten your senses to discern the precise location and
          nature of magic within the same room, or within 1 mile at tier 2, or
          within your realm at tier 3.
        </span>
      ),
    },
    {
      id: "theme.arcane.rapid-construction",
      name: "Rapid Construction",
      actType: "Action",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can use an action to do the{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            craft downtime activity
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.arcane.safe-haven",
      name: "Safe Haven",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you construct a small structure of arcane energy that lasts for 24
          hours and qualifies as a safe location for a safe rest. You and
          creatures you designate can freely enter and leave your arcane haven,
          but no other creatures can enter.
        </span>
      ),
    },
    {
      id: "theme.arcane.spell-learner",
      sharedTalent: "spell-learner",
      downtimeTraining: "Tradition",
      name: "Spell Learner",
      tier: 2,
      body: <span>{spellLearner}.</span>,
    },
    {
      id: "theme.arcane.scry",
      name: "Scry",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can magically locate and spy on an object or creature within
          your realm or anywhere at tier 3. If the object is familiar to you or
          the creature is friendly, you discover the target's location and you
          observe the target's immediate surroundings for a scene. If the object
          isn't familiar to you or the creature isn't friendly, make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          . On a partial success or higher, the ability works as mentioned
          before, but also on a partial success or lower, your spying is
          detected.
        </span>
      ),
    },
    {
      id: "theme.arcane.legendary-scholar",
      name: "Legendary Scholar",
      tier: 3,
      body: (
        <span>
          You have acquired a supernatural breadth of knowledge. Whenever you
          make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          to recall information, you treat your tier as one higher.
        </span>
      ),
    },
    {
      id: "theme.arcane.master-mage",
      name: "Master Mage",
      tier: 3,
      body: (
        <span>
          You have acquired enough of a reputation to attract apprentices that
          are eager to learn from you. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your apprentices. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your apprentices.
        </span>
      ),
    },
    {
      id: "theme.arcane.arcane-wonders",
      name: "Arcane Wonders",
      tier: 3,
      body: (
        <span>
          When you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          for{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with a magic tradition that you know, you treat your tier as one
          higher.
        </span>
      ),
    },
  ],
} as const satisfies Theme;
