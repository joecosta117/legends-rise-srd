import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Theme } from "./types";
import { rapidDowntime } from "./shared";

export const martial = {
  id: "theme.martial",
  anchor: "martial",
  name: "Martial",
  summary:
    "You rely on your physical prowess and presence outside of fighting.",
  description:
    "You rely on your warrior training as well as your physical prowess to surpass any challenge you face.",
  talents: [
    {
      id: "theme.martial.adrenaline-rush",
      name: "Adrenaline Rush",
      tier: 1,
      body: (
        <span>
          You can push your body beyond your limits. You can take direct damage
          equal to your proficiency bonus to gain{" "}
          <Modifier type="f" count="1" /> to a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.martial.mercenary",
      name: "Mercenary",
      tier: 1,
      body: (
        <span>
          If you use your martial skills to earn gold as a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , you treat the result of your{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          as one roll result higher.
        </span>
      ),
    },
    {
      id: "theme.martial.natural-leader",
      name: "Natural Leader",
      tier: 1,
      body: (
        <span>
          When you help an ally on a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#helping-another-hero"
          >
            skill roll
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/rules/skills#group-rolls">
            group skill roll
          </Link>
          , the bonus you give to the final skill roll increases to{" "}
          <Modifier type="f" count="2" />.
        </span>
      ),
    },
    {
      id: "theme.martial.protector",
      name: "Protector",
      tier: 1,
      body: (
        <>
          When an ally close to you takes damage from a non-combat related
          danger, you can instead take the damage.
        </>
      ),
    },
    {
      id: "theme.martial.rapid-downtime",
      sharedTalent: "rapid-downtime",
      name: "Rapid Downtime",
      tier: 1,
      body: <>{rapidDowntime}</>,
    },
    {
      id: "theme.martial.risk-taker",
      name: "Risk Taker",
      tier: 1,
      body: (
        <span>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to damage taken as a consequence of{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.martial.warrior-kinship",
      name: "Warrior Kinship",
      tier: 1,
      body: (
        <span>
          In any significant settlement, you can find fellow warriors willing to
          offer you basic hospitality, share information about local dangers and
          discuss military affairs. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when interacting with fellow warriors, such as guards or soldiers.
        </span>
      ),
    },
    {
      id: "theme.martial.heroic-reputation",
      name: "Heroic Reputation",
      tier: 2,
      body: (
        <span>
          Your name and deeds are widely known. People are hesitant to cross
          you, influential figures readily grant you audiences, and fellow
          warriors recognize your accomplishments. You gain{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          where your reputation benefits you or your allies.
        </span>
      ),
    },
    {
      id: "theme.martial.mighty-deed",
      frequency: "Once per scene",
      name: "Mighty Deed",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can treat the result of your{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          as one result higher.
        </span>
      ),
    },
    {
      id: "theme.martial.save-the-day",
      name: "Save the Day",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , when an ally would suffer a consequence from a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can intervene and prevent that consequence by describing how you
          rescue them.
        </span>
      ),
    },
    {
      id: "theme.martial.technique-learner",
      downtimeTraining: "Fighting style",
      name: "Technique Learner",
      tier: 2,
      body: (
        <span>
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , when you choose to train as your downtime activity, you can learn a{" "}
          <Link className="internal-link" to="/fighting-styles">
            fighting style
          </Link>{" "}
          .
        </span>
      ),
    },
    {
      id: "theme.martial.general",
      name: "General",
      tier: 3,
      body: (
        <span>
          You have started your own mercenary company of soldiers. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your soldiers. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your troops.
        </span>
      ),
    },
    {
      id: "theme.martial.living-legend",
      extraHeroPoints: 1,
      name: "Living Legend",
      tier: 3,
      body: (
        <span>
          Your legendary heroism inspires others. You start off each game
          session with an additional{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>
          . When you spend a hero point on a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you and all allies gain <Modifier type="f" count="1" /> to skill
          rolls until the end of the session. This benefit can only be gained
          once per session.
        </span>
      ),
    },
    {
      id: "theme.martial.legendary-athlete",
      name: "Legendary Athlete",
      tier: 3,
      body: (
        <span>
          You possess supernatural physicality and can do stunts impossible for
          mortals, such as swimming up a waterfall or breaking a mundane castle
          wall with a punch. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          requiring athleticism, you treat your tier as one higher.
        </span>
      ),
    },
  ],
} as const satisfies Theme;
