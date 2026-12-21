import type { HeroicArchetype } from "./types";

export const furyspawnMulticlass = {
  id: "archetype.furyspawn-multiclass",
  title: "Furyspawn Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.furyspawn",
  hitPoints: 14,
  description: (
    <>
      <p>
        You have acquired a rageful supernatural power that can transform you
        into a monstrous fighter.
      </p>
    </>
  ),
  features: [
    {
      id: "archetype.furyspawn-multiclass.5th-level-features",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.furyspawn.reckless-attack",
        "class.furyspawn.monstrous-form",
        "class.furyspawn.fury",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>
            You gain the following features from the furyspawn at 5th level:
          </p>
          <ul>
            <li>
              <span>Your hit points increase by +14</span>
            </li>
            <li>
              <span>Training in all armor and weapons.</span>
            </li>
            <li>
              <span>You gain the reckless attack feature.</span>
            </li>
            <li>
              <span>You gain the monstrous form feature.</span>
            </li>
            <li>
              <span>You gain the fury feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.furyspawn-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.furyspawn.monstrous-regeneration"],
      name: "7th-Level Features",
      body: <p>You gain the furyspawn's monstrous regeneration feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
