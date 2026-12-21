import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp14, trainingChoice } from "./shared";

export const godslayer = {
  id: "archetype.godslayer",
  title: "Godslayer",
  classification: "Legendary",
  level: 8,
  hitPoints: 14,
  description: (
    <p>
      You exist to end what should not be slain: beings whose names echo through
      legend and nightmare alike. God-kings, elder dragons, star-born tyrants,
      and demon princes have all felt your wrath. When others falter in awe, you
      step forward with blade drawn. You are not a hero. You are the end of
      legends.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.godslayer.slayers-training",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 8,
      training: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Slayer's Training",
      body: (
        <p>
          You learn a{" "}
          <Link className="internal-link" to="/fighting-styles">
            fighting style
          </Link>{" "}
          or technique. When you pick a class talent, you can instead learn a
          fighting style or technique. You also gain training in all armor and
          weapons.
        </p>
      ),
    },
    {
      id: "archetype.godslayer.legendary-sense",
      level: 8,
      name: "Legendary Sense",
      body: (
        <p>
          You sense the general location of any major or boss monster within
          your realm.
        </p>
      ),
    },
    {
      id: "archetype.godslayer.execution-of-myth",
      level: 8,
      attackRoll: true,
      card: {
        name: "Execution of Myth",
        actType: "Action",
        descriptor: "You attempt to fell a mighty foe with a single strike.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: <span>Strike and double the damage dealt by the strike.</span>,
      },
    },
    {
      id: "archetype.godslayer.titan-ender",
      level: 10,
      name: "Titan Ender",
      body: (
        <>
          <p>You gain the following benefits:</p>
          <ul>
            <li>
              <span>
                You gain <Modifier type="f" count="1" /> on attack rolls against
                huge or colossal creatures
              </span>
            </li>
            <li>
              <span>
                You gain <Modifier type="f" count="1" /> on attack rolls against
                major or boss monsters
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.godslayer.godslayer-never-rests",
      level: 10,
      name: "Godslayer Never Rests",
      body: (
        <>
          <p>
            Your role in the cosmos is to end reality warping threats, and you
            never stop. If you are killed, you return to life after 1d10 days in
            the realm of your death if your foe is still alive, or another realm
            where a legendary enemy lives.
          </p>
          <p>
            At the end of your adventures, the gods lie broken, and the world
            knows peace, but your power has no place in a quiet age. Reality
            itself begins to reject you, and your body fades as you become a
            scar in the fabric of the cosmos, a silent reminder that even
            divinity can fall. Some say your weapon or soul became a falling
            star, destined to find the next hero bold enough to challenge the
            heavens when the age of legendary threats begins anew.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
