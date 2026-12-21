import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Theme } from "./types";
import { rapidDowntime, spellLearner } from "./shared";

export const divine = {
  id: "theme.divine",
  anchor: "divine",
  name: "Divine",
  summary: "You pray to your faith for aid to handle challenges.",
  description:
    "You resolve challenges through prayer or magic you channel from a higher power, such as a deity or the heavens.",
  talents: [
    {
      id: "theme.divine.aid-of-the-faithful",
      name: "Aid of the Faithful",
      tier: 1,
      body: (
        <>
          Once per significant location, such as a town or city, you can declare
          that there is a small church or shrine to your deity. The location can
          provide basic shelter and any occupants are friendly to you.
        </>
      ),
    },
    {
      id: "theme.divine.augury",
      name: "Augury",
      tier: 1,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can ask a higher power about the outcome of a proposed course of
          action. The entity replies in a one word answer (good, bad, or
          unknown) to the best of its knowledge.
        </span>
      ),
    },
    {
      id: "theme.divine.desperate-prayer",
      name: "Desperate Prayer",
      tier: 1,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , after seeing the result of a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can ask a higher power to intervene. Treat the roll result as
          one result higher.
        </span>
      ),
    },
    {
      id: "theme.divine.divine-awareness",
      name: "Divine Awareness",
      tier: 1,
      body: (
        <span>
          Within the same room or nearby area, you can sense the presence of
          undead and creatures from the outer realms, such as angels, fiends, or
          faeries. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can heighten your senses to discern the precise location and
          nature of the creatures within the same room, or within 1 mile at tier
          2, or within your realm at tier 3.
        </span>
      ),
    },
    {
      id: "theme.divine.faithful-servitor",
      name: "Faithful Servitor",
      tier: 1,
      body: (
        <span>
          You gain the service of a minor, tiny angelic or fiendish spirit
          depending on your deity. Your servitor’s defenses equal 8 + your
          proficiency bonus and it has hit points equal to double your
          proficiency bonus, but the servitor isn't strong enough to fight. You
          and the servitor can telepathically communicate with one another
          within 1 mile, increasing to within the same continent at tier 2 and
          later within the same realm at tier 3. When the servitor is reduced to
          0 hit points, it dies, but you can resummon it at full hit points by
          spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the servitor.
        </span>
      ),
    },
    {
      id: "theme.divine.rapid-downtime",
      sharedTalent: "rapid-downtime",
      name: "Rapid Downtime",
      tier: 1,
      body: <>{rapidDowntime}</>,
    },
    {
      id: "theme.divine.supernatural-counsel",
      name: "Supernatural Counsel",
      tier: 1,
      body: (
        <span>
          When you pray over a creature, you can discern whether it is suffering
          from a curse, possession, disease or other supernatural affliction,
          including the nature of that affliction.
        </span>
      ),
    },
    {
      id: "theme.divine.divine-sanctuary",
      name: "Divine Sanctuary",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can consecrate a location no larger than a small keep. Creatures
          of your tier or lower cannot enter with the intention of harming those
          within it, but creatures already within aren't expelled. The
          consecration ends after 24 hours.
        </span>
      ),
    },
    {
      id: "theme.divine.eyes-of-truth",
      name: "Eyes of Truth",
      tier: 2,
      body: (
        <>You always know if someone of your tier or lower is lying to you.</>
      ),
    },
    {
      id: "theme.divine.purifying-touch",
      name: "Purifying Touch",
      tier: 2,
      body: (
        <>
          With a quick prayer and touch, you can cure creatures of both mundane
          and magical afflictions, such as curses or possessions, of your tier
          or lower.
        </>
      ),
    },
    {
      id: "theme.divine.spell-learner",
      sharedTalent: "spell-learner",
      downtimeTraining: "Tradition",
      name: "Spell Learner",
      tier: 2,
      body: <span>{spellLearner} .</span>,
    },
    {
      id: "theme.divine.archpriest",
      name: "Archpriest",
      tier: 3,
      body: (
        <span>
          You have gathered your own following of faithful that believe your
          teachings and edicts on faith. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your flock. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your faithful followers.
        </span>
      ),
    },
    {
      id: "theme.divine.minor-miracle",
      name: "Minor Miracle",
      tier: 3,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can call upon your deity to perform a miracle consistent with
          their divine nature and domain. The GM determines how this manifests,
          such as a god of the sea parting the ocean for safe travel.
        </span>
      ),
    },
    {
      id: "theme.divine.legendary-prophet",
      name: "Legendary Prophet",
      tier: 3,
      body: (
        <span>
          You are supernaturally connected to the divine. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          concerning the gods, their servants, or religion, you treat your tier
          as one higher.
        </span>
      ),
    },
  ],
} as const satisfies Theme;
