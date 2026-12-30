import type { ReactNode } from "react";
import type { AdventuringCompanion } from "../../content/adventuringCompanions";
import type { MonsterDefinition } from "../../content/bestiary/types";
import { strikeText } from "../../content/bestiary/strike";
import { companionRecoveries } from "../../content/monsterCreation";
import Monster, { type CompanionResources } from "./index";

export function monsterStats(
  definition: MonsterDefinition | AdventuringCompanion,
  {
    embedded,
    tools,
    type,
    starting,
  }: {
    embedded?: boolean;
    tools?: ReactNode;
    type?: string;
    starting?: CompanionResources;
  } = {},
) {
  const {
    id,
    kind,
    size,
    types,
    tier,
    hp,
    guard,
    spirit,
    pb,
    melee,
    ranged,
    role,
    ...rest
  } = definition;
  return (
    <Monster
      key={kind + ":" + id}
      {...rest}
      embedded={embedded}
      tools={tools}
      type={type ?? [size, ...types].join(" ")}
      tier={String(tier)}
      role={role ?? ""}
      companion={
        kind === "companion"
          ? { recoveries: companionRecoveries[role], starting }
          : undefined
      }
      hp={String(hp)}
      guard={String(guard)}
      spirit={String(spirit)}
      pb={String(pb)}
      basicMelee={melee && strikeText(melee)}
      basicRanged={ranged && strikeText(ranged)}
    />
  );
}
