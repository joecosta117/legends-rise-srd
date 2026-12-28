import CopyStatblock from "./CopyStatblock";
import type { BlockOptions } from "./statblockClipboard";
import type { AdventuringCompanion } from "../../content/adventuringCompanions";
import type {
  MonsterDefinition,
  MonsterEntry,
} from "../../content/bestiary/types";
import { monsterStats } from "../Monster/monsterStats";

export function monsterBlock(
  definition: MonsterDefinition | AdventuringCompanion,
  {
    embedded,
    additional,
    ...options
  }: BlockOptions & {
    embedded?: boolean;
    additional?: readonly MonsterDefinition[];
  } = {},
) {
  return monsterStats(definition, {
    embedded,
    ...options,
    tools: (
      <CopyStatblock
        key={definition.hp}
        block={definition}
        additional={additional}
        {...options}
      />
    ),
  });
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
    statBlock: monsterBlock(primary, { embedded: true, additional }),
    secondaryMonster: additional?.map((child) => monsterBlock(child)),
  };
}
