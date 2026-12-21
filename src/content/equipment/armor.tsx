import type { Armor } from "./types";
export const armor = [
  {
    id: "item.armor.mystic-robes",
    name: "Mystic Robes",
    spirit: 2,
    description: (
      <p>
        Mystic robes don't protect from physical threats, but instead ward from
        mystical threats. Typically these are robes or garments covered with
        arcane sigils, blessed by the gods, or made out of eldritch material.
      </p>
    ),
    defense: "Spirit +2",
    other: "-",
  },
  {
    id: "item.armor.light-armor",
    name: "Light Armor",
    guard: 1,
    description: (
      <p>
        The least restrictive of armor, light armor is typically made of leather
        or strategic placings of plate or chainmail to only protect vital areas.
      </p>
    ),
    defense: "Guard +1",
    other: "-",
  },
  {
    id: "item.armor.heavy-armor",
    name: "Heavy Armor",
    guard: 2,
    description: (
      <p>
        Heavy armor is sturdier than light armor, offering the best protection.
        Heavy armor is typically created from plates of metal, chainmail, or
        other dense material.
      </p>
    ),
    defense: "Guard +2",
    other: "-",
  },
  {
    id: "item.armor.shield",
    name: "Shield",
    guard: 1,
    strikeDamage: 2,
    description: (
      <p>
        Shields are typically affixed to your arm to help protect you against
        incoming harm.
      </p>
    ),
    defense: "Guard +1",
    other: "Can be used as a standard melee weapon, dealing 2 physical damage",
  },
] as const satisfies readonly Armor[];
