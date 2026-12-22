import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import type { Theme } from "./types";
import { rapidDowntime, spellLearner } from "./shared";

export const nature = {
  id: "theme.nature",
  anchor: "nature",
  name: "Nature",
  summary: "You are an expert in navigating beyond civilization.",
  description:
    "You feel at home in the wilds. You understand how to best navigate the dangers of nature, as well as tap into ancient, primal magic.",
  talents: [
    {
      id: "theme.nature.apothecary",
      name: "Apothecary",
      tier: 1,
      body: (
        <span>
          You can craft natural poultices and other herbal remedies that enhance
          one’s physical capabilities. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can create a number of poultices equal to your proficiency
          bonus, but unused poultices lose their potency after your next safe
          rest. A creature can spend an action to use a poultice to gain one of
          the following effects of your choice: swim speed 1 for a scene, climb
          speed 1 for a scene, <ToolTip preset="night" /> for a scene, cure a
          non-magical disease.
        </span>
      ),
    },
    {
      id: "theme.nature.consult-spirits",
      name: "Consult Spirits",
      tier: 1,
      body: (
        <span>
          You reach out to the ancient spirits that inhabit the land, plants,
          and elements. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can speak to ancient spirits for a scene. The spirits do their
          best to answer your questions, but their knowledge is limited to the
          nearby area.
        </span>
      ),
    },
    {
      id: "theme.nature.extreme-survivalist",
      name: "Extreme Survivalist",
      tier: 1,
      body: (
        <span>
          You know how to keep your allies safe from elemental hazards usually
          found in the wilds. You and your companions gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to damage taken from environmental hazards and gain{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          to navigate environmental hazards. These types of hazards could
          include landslides, slipping off a cliffside, enduring a snowstorm, or
          weathering the fire realm’s supernatural heat.
        </span>
      ),
    },
    {
      id: "theme.nature.faerie-hospitality",
      name: "Faerie Hospitality",
      tier: 1,
      body: (
        <span>
          You can find hidden faerie gatherings and settlements in the
          wilderness. Their inhabitants are willing to offer hospitality,
          information and unusual bargains, provided you respect their customs.
        </span>
      ),
    },
    {
      id: "theme.nature.nature-companion",
      name: "Nature Companion",
      tier: 1,
      body: (
        <span>
          You befriend an animal, small elemental spirit, or small faerie. Your
          nature companion’s defenses equal 8 + your proficiency bonus and it
          has hit points equal to double your proficiency bonus, but the nature
          companion isn't strong enough to fight. You and your companion can
          telepathically communicate with one another within 1 mile, increasing
          to within the same continent at tier 2 and later within the same realm
          at tier 3. When the companion is reduced to 0 hit points, it dies, but
          you can resummon it at full hit points by spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the companion.
        </span>
      ),
    },
    {
      id: "theme.nature.primal-talents",
      repeatable: true,
      distinctChoice: ["Climb", "Night Vision", "Swim"],
      name: "Primal Talents",
      tier: 1,
      body: (
        <span>
          You are attuned to the natural world. You gain one of the following:
          climb speed equal to your land speed, <ToolTip preset="night" />, or
          swim speed equal to your land speed. You can choose this theme talent
          multiple times, choosing a different option each time.
        </span>
      ),
    },
    {
      id: "theme.nature.rapid-downtime",
      sharedTalent: "rapid-downtime",
      name: "Rapid Downtime",
      tier: 1,
      body: <>{rapidDowntime}</>,
    },
    {
      id: "theme.nature.shapeshifter",
      frequency: "Once per scene",
      name: "Shapeshifter",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can transform into an animal of large size or smaller. Your
          Guard equals 8 plus your proficiency bonus, and if you take any
          damage, you revert back to your normal form.
        </span>
      ),
    },
    {
      id: "theme.nature.speak-with-nature",
      name: "Speak with Nature",
      tier: 2,
      body: (
        <>
          You can freely converse with animals and plants. Animals and plants of
          your tier or lower are generally friendly toward you and willing to
          provide information or reasonable assistance, provided doing so
          doesn't endanger them.
        </>
      ),
    },
    {
      id: "theme.nature.spell-learner",
      sharedTalent: "spell-learner",
      downtimeTraining: "Tradition",
      name: "Spell Learner",
      tier: 2,
      body: <span>{spellLearner} .</span>,
    },
    {
      id: "theme.nature.tree-travel",
      name: "Tree Travel",
      tier: 2,
      body: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can teleport yourself and your allies through one tree to
          another tree within the same continent, or within the same realm at
          tier 3.
        </span>
      ),
    },
    {
      id: "theme.nature.grove-leader",
      name: "Grove Leader",
      tier: 3,
      body: (
        <span>
          You have gathered like-minded followers of nature around you to form
          your own grove much like a priest has a temple. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your grove. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage members of your grove.
        </span>
      ),
    },
    {
      id: "theme.nature.legendary-naturalist",
      name: "Legendary Naturalist",
      tier: 3,
      body: (
        <span>
          You are supernaturally one with nature. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          about interacting with the natural world, elemental realms, or green
          realm, you treat your tier as one higher.
        </span>
      ),
    },
    {
      id: "theme.nature.skies-answer-to-me",
      name: "Skies Answer to Me",
      tier: 3,
      body: (
        <>
          You control the weather around you in a 10-mile radius, such as
          melting the snow in a tundra by warming the environment.
        </>
      ),
    },
  ],
} as const satisfies Theme;
