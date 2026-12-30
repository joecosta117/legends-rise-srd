import { Fragment } from "react";
import type { AdventuringCompanion } from "../../content/adventuringCompanions";
import { companionRecoveries } from "../../content/monsterCreation";
import type { CompanionResources } from "../Monster";
import type {
  HazardDefinition,
  MonsterDefinition,
} from "../../content/bestiary/types";
import { strikeText } from "../../content/bestiary/strike";
import { clipboardContent } from "../../utils/clipboardContent";
import { field, statblockAbilities } from "../Monster/clipboard";
import { hazardProficiency } from "../Hazard/proficiency";
import { shakenThreshold } from "../Monster/rules";

export type Block = MonsterDefinition | HazardDefinition | AdventuringCompanion;
export type BlockOptions = { type?: string; starting?: CompanionResources };

function blockContent(block: Block, { type, starting }: BlockOptions = {}) {
  const classification =
    block.kind === "companion"
      ? block.role + " Companion"
      : block.kind === "hazard"
        ? block.threat + " Hazard"
        : [block.threat, block.role].filter(Boolean).join(" ");
  return (
    <>
      <h2>{block.name}</h2>
      <div>
        <em>
          Tier {block.tier} {classification}
        </em>
      </div>
      {block.kind !== "hazard" ? (
        <>
          <div>{type ?? [block.size, ...block.types].join(" ")}</div>
          <div>
            <strong>HP:</strong> {starting && `${starting.hp}/`}
            {block.hp} (Shaken {shakenThreshold(block.hp)}) ·{" "}
            <strong>Guard:</strong> {block.guard} · <strong>Spirit:</strong>{" "}
            {block.spirit} · <strong>PB:</strong> +{block.pb}
            {block.kind === "companion" && (
              <>
                {" "}
                · <strong>Recoveries:</strong>{" "}
                {starting && `${starting.recoveries}/`}
                {companionRecoveries[block.role]}
              </>
            )}
          </div>
          {block.melee && field("Melee", strikeText(block.melee))}
          {block.ranged && field("Ranged", strikeText(block.ranged))}
          {field("Resistances", block.resistances)}
          {field("Weaknesses", block.weaknesses)}
          {field("Speeds", block.speeds)}
          {field("Vision", block.vision)}
        </>
      ) : (
        <>
          {field("Countdown Die", block.countdown)}
          {field("PB", "+" + hazardProficiency(String(block.tier)))}
          {field("Consequence", block.consequence)}
        </>
      )}
      {statblockAbilities(block)}
    </>
  );
}

export function statblockClipboard(
  block: Block,
  origin: string,
  additional: readonly MonsterDefinition[] = [],
  options?: BlockOptions,
) {
  return clipboardContent(
    <>
      {blockContent(block, options)}
      {additional.map((child) => (
        <Fragment key={child.id}>
          <hr />
          {blockContent(child)}
        </Fragment>
      ))}
    </>,
    origin,
  );
}
