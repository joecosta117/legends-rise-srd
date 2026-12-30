import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp14 } from "./shared";

export const demigod = {
  id: "archetype.demigod",
  title: "Demigod",
  classification: "Legendary",
  level: 8,
  hitPoints: 14,
  description: (
    <p>
      After many adventures, you have become renowned throughout the land.
      Perhaps your renown has earned you the worship of others, granting you a
      sliver of divinity. Or a powerful deity has chosen you as their exarch,
      and graced you with some of their godly power. Whatever the reason, you
      now hold a spark of divinity within yourself. What will you do with your
      burgeoning divine might?
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.demigod.divine-body",
      benefit: { proficiency: 1 },
      level: 8,
      name: "Divine Body",
      body: (
        <>
          <p>
            As you begin your ascent to divinity, you gain the following
            benefits:
          </p>
          <ul>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>Your proficiency bonus increases by +1.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.demigod.godly-luck",
      level: 8,
      card: {
        name: "Godly Luck",
        actType: "Free",
        descriptor:
          "You call upon your divine powers to tip fate in your favor.",
        frequency: "Encounter",
        keywords: "Magical",
        trigger: "You see the result of your roll",
        effect: "Treat the triggering roll result as one result higher",
      },
    },
    {
      id: "archetype.demigod.miracle",
      upgradesAbilityIds: ["ritual.wish"],
      level: 10,
      ritualGrant: "ritual.wish",
      name: "Miracle",
      body: (
        <p>
          You can manifest divine miracles. You learn the{" "}
          <Link className="internal-link" to="/rules/magic#ritual-wish">
            wish
          </Link>{" "}
          ritual. You can cast wish with <Modifier type="f" count="1" /> and you
          add your proficiency bonus to the ritual’s skill roll even if you
          don’t know magic.
        </p>
      ),
    },
    {
      id: "archetype.demigod.divine-ascension",
      level: 10,
      name: "Divine Ascension",
      body: (
        <p>
          You shed your mortal shackles and become a fully fledged minor deity.
          If you die, you return to life after 1d10 days. At the end of your
          adventures, you ascend to the outer realms, choosing a home among the
          realms to begin your new journey as a god.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
