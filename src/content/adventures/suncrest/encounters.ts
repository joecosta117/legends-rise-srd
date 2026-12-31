import type { ZoneLayout } from "../../../components/Adventure/ZoneDiagram";

export const partySizes = [3, 4, 5, 6] as const;
export type PartySize = (typeof partySizes)[number];

// The lair scales HP only. Even at six heroes the dragon takes two turns.
export const dragonHP: { heroes: PartySize[]; hp: number }[] = [
  { heroes: [3], hp: 45 },
  { heroes: [4, 5], hp: 60 },
  { heroes: [6], hp: 80 },
];

export function suncrestSetup(party: PartySize | "print") {
  const print = party === "print";
  const heroes = print ? 4 : party;
  const extraGuards = Math.max(0, heroes - 4);
  const cultist = heroes > 3;
  const drakes = 1;
  const jail: ZoneLayout = {
    shape: "triangle",
    zones: [
      { name: "Tunnel", occupants: [print ? "Heroes" : `${heroes} heroes`] },
      {
        name: "Jail Cells",
        occupants: ["1 kobold guard", "4 imprisoned kobolds"],
      },
      {
        name: "Weapon Rack",
        occupants: [
          "1 kobold guard",
          ...(cultist ? ["1 cultist"] : []),
          `${drakes} flame drake`,
        ],
        feature: { text: "Cell key", icon: "key" },
      },
    ],
  };
  return {
    print,
    heroes,
    guards: 2 + extraGuards,
    extraGuards,
    cultist,
    drakes,
    jail,
    countdown: heroes,
    hp: dragonHP.find((row) => row.heroes.includes(heroes))!.hp,
  };
}

export type SuncrestSetup = ReturnType<typeof suncrestSetup>;

export const lair = {
  shape: "line",
  zones: [
    {
      name: "Tunnel",
      occupants: ["Heroes"],
      feature: { text: "Torch starts lit", icon: "torch" },
      light: "Light",
    },
    {
      name: "Throne",
      occupants: ["Leeka"],
      feature: { text: "Torch starts lit", icon: "torch" },
      light: "Light",
    },
    {
      name: "Back of Cavern",
      occupants: ["Dragon"],
      feature: { text: "Torch starts unlit", icon: "torch" },
      light: "Dim",
    },
  ],
} as const satisfies ZoneLayout;
