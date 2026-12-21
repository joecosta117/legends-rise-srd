import { Link } from "react-router-dom";
import { Mount } from "../../components/EquipmentHeader/Mount";
import type { MountExample } from "./types";
export const mounts = [
  {
    id: "item.mounts.warhorse",
    tier: 1,
    creature: (
      <Mount
        name="Warhorse (Tier 1 Mount)"
        type="Large Animal"
        mount
        hp="5"
        evn="12"
        mgt="14"
        res="10"
        pb="2"
        basicMelee="2 physical"
        actions={[
          {
            // basic: true,
            name: "Slam",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "2 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "item.mounts.giant-eagle",
    tier: 2,
    creature: (
      <Mount
        name="Giant Eagle (Tier 2 Mount)"
        mount
        type="Large Animal"
        hp="10"
        evn="14"
        mgt="16"
        res="12"
        pb="4"
        speeds="fly 1"
        basicMelee="4 physical"
        actions={[
          {
            // basic: true,
            name: "Slam",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "4 physical damage",
            success: "seized (overcome ends)",
          },
        ]}
      />
    ),
  },
  {
    id: "item.mounts.riding-dragon",
    tier: 3,
    creature: (
      <Mount
        name="Riding Dragon (Tier 3 Mount)"
        type="Large Dragon"
        mount
        hp="15"
        evn="16"
        mgt="18"
        res="14"
        pb="6"
        resistances="fire"
        speeds="fly 1"
        basicMelee="6 physical"
        actions={[
          {
            // basic: false,
            name: "Fire Spit",
            keywords: "ranged",
            target: "1 creature within 3 zones",
            defense: "Guard",
            damage: "6 fire damage",
          },
        ]}
      />
    ),
  },
] as const satisfies readonly MountExample[];
