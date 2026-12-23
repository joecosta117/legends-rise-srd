import CopyStatblock from "./CopyStatblock";
import type {
  MonsterDefinition,
  MonsterEntry,
} from "../../content/bestiary/types";
import { strikeText } from "../../content/bestiary/strike";
import Monster from "../Monster";

export function monsterBlock(
  definition: MonsterDefinition,
  embedded?: boolean,
  additional?: readonly MonsterDefinition[],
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
      tools={<CopyStatblock block={definition} additional={additional} />}
      type={[size, ...types].join(" ")}
      tier={String(tier)}
      role={role ?? ""}
      hp={String(hp)}
      guard={String(guard)}
      spirit={String(spirit)}
      pb={String(pb)}
      basicMelee={melee && strikeText(melee)}
      basicRanged={ranged && strikeText(ranged)}
    />
  );
}

export function monsterEntry({
  primary,
  anchor,
  description,
  tactics,
  additional,
}: MonsterEntry) {
  return {
    anchor,
    name: primary.name,
    tier: String(primary.tier),
    role: primary.role ?? "",
    threat: primary.threat,
    type: primary.types.join(" "),
    description,
    tactics,
    statBlock: monsterBlock(primary, true, additional),
    secondaryMonster: additional?.map((child) => monsterBlock(child)),
  };
}
