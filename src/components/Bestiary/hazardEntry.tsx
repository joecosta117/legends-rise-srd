import CopyStatblock from "./CopyStatblock";
import type { HazardEntry } from "../../content/bestiary/types";
import Hazard from "../Hazard";
import { monsterBlock } from "./monsterEntry";

export function hazardEntry({
  anchor,
  description,
  primary,
  additional,
}: HazardEntry) {
  const { name, threat, countdown, consequence, actions, traits } = primary;
  const tier = String(primary.tier);
  return {
    anchor,
    name,
    tier,
    threat,
    description,
    statBlock: (
      <Hazard
        embedded
        tools={<CopyStatblock block={primary} additional={additional} />}
        name={name}
        tier={tier}
        threat={threat}
        countdown={countdown}
        consequence={consequence}
        traits={traits}
        actions={actions}
      />
    ),
    secondaryMonster: additional?.map((child) => monsterBlock(child)),
  };
}
