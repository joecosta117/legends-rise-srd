import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Theme } from "./types";
import { rapidDowntime } from "./shared";

export const cunning = {
  id: "theme.cunning",
  anchor: "cunning",
  name: "Cunning",
  summary: "You excel at subterfuge and employ cunning.",
  description:
    "With clever tricks and expert knowledge, you navigate challenges out of combat.",
  talents: [
    {
      id: "theme.cunning.chameleon",
      name: "Chameleon",
      tier: 1,
      body: (
        <span>
          You can spend 1 minute to disguise yourself as any creature of your
          size. You can also mimic voices, gaining{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          to deceive others with a mimicked voice.
        </span>
      ),
    },
    {
      id: "theme.cunning.doublespeak",
      name: "Doublespeak",
      tier: 1,
      body: (
        <span>
          You can speak in cloaked language and hidden meanings with allies in a
          way others can’t easily understand your true intent without a
          successful{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      id: "theme.cunning.flashback",
      frequency: "Once per scene",
      name: "Flashback",
      tier: 1,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , when you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can retroactively say how you prepared for a challenge to gain{" "}
          <Modifier type="f" count="1" /> to the skill roll.
        </span>
      ),
    },
    {
      id: "theme.cunning.polyglot",
      name: "Polyglot",
      tier: 1,
      body: (
        <>
          You know enough languages to communicate with anyone, even if you
          don’t share a common language.
        </>
      ),
    },
    {
      id: "theme.cunning.right-tool-for-the-job",
      frequency: "Once per scene",
      name: "Right Tool for the Job",
      tier: 1,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can declare that you have any non-magical item of your tier on
          your person. Items created this way can't be sold.
        </span>
      ),
    },
    {
      id: "theme.cunning.rapid-downtime",
      sharedTalent: "rapid-downtime",
      name: "Rapid Downtime",
      tier: 1,
      body: <>{rapidDowntime}</>,
    },
    {
      id: "theme.cunning.wide-network",
      name: "Wide Network",
      tier: 1,
      body: (
        <span>
          Once per significant location, such as a town or city, you can create
          a non-player character (NPC) that you know in the area. You gain{" "}
          <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          with your contact.
        </span>
      ),
    },
    {
      id: "theme.cunning.jack-of-all-trades",
      repeatable: true,
      otherThemeBelowTier: true,
      name: "Jack of All Trades",
      tier: 2,
      body: (
        <>
          Choose a theme talent from another theme that is lower than your tier.
          You can choose this theme talent multiple times.
        </>
      ),
    },
    {
      id: "theme.cunning.master-of-lies",
      name: "Master of Lies",
      tier: 2,
      body: (
        <span>
          Your lies can't be detected by creatures or effects of your tier or
          lower.
        </span>
      ),
    },
    {
      id: "theme.cunning.untraceable",
      name: "Untraceable",
      tier: 2,
      body: (
        <span>
          Creatures or effects of your tier or lower can't track you or
          determine your whereabouts through mundane or magical means unless you
          allow them to.
        </span>
      ),
    },
    {
      id: "theme.cunning.walk-in-shadows",
      name: "Walk in Shadows",
      tier: 2,
      body: (
        <span>
          Outside of combat, you can freely enter a shadow and emerge from
          another shadow within sight.
        </span>
      ),
    },
    {
      id: "theme.cunning.guildmaster",
      name: "Guildmaster",
      tier: 3,
      body: (
        <span>
          You have started your own guild of thieves, assassins, spies, or other
          underhand followers. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your guild. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your guild members.
        </span>
      ),
    },
    {
      id: "theme.cunning.legendary-trickster",
      name: "Legendary Trickster",
      tier: 3,
      body: (
        <span>
          You have gained supernatural cunning and are able to pull off
          impossible stunts such as stealing one’s armor before their very eyes.
          Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          related to trickery such as deception or stealing, you treat your tier
          as one higher.
        </span>
      ),
    },
    {
      id: "theme.cunning.veil-of-night",
      name: "Veil of Night",
      tier: 3,
      body: (
        <span>
          Your trickery has tapped into deep magic that enshrouds you from the
          sight of others. You are always{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>{" "}
          unless you choose to be visible. At the start of a combat encounter,
          you become visible for the scene as you can’t maintain concentration
          while in imminent danger.
        </span>
      ),
    },
  ],
} as const satisfies Theme;
