import { Fragment, type ReactNode } from "react";
import type {
  Ability,
  HazardDefinition,
  MonsterDefinition,
} from "../../content/bestiary/types";
import { strikeText } from "../../content/bestiary/strike";
import { clipboardContent } from "../../utils/clipboardContent";
import { outcomeFields } from "../AbilityCard/fields";
import { hazardProficiency } from "../Hazard/proficiency";
import { bossActionRule, shakenThreshold } from "../Monster/rules";

export type Block = MonsterDefinition | HazardDefinition;

function field(label: string, value: ReactNode, key = label) {
  if (value == null || value === "") return null;
  return (
    <div key={key}>
      <strong>{label}:</strong> {value}
    </div>
  );
}

// A nonbreaking space keeps the entire blank line when a paste target strips CSS.
function spaced(items: ReactNode[]) {
  return items.flatMap((item, index) =>
    index === 0 ? [item] : [<div key={index}>{"\u00a0"}</div>, item],
  );
}

function ability(a: Ability & { round?: string }) {
  return (
    <Fragment key={a.id}>
      <div>
        <strong>
          {a.round && `Round ${a.round}: `}
          {a.name}
        </strong>
        {a.keywords && (
          <>
            {" "}
            (<a href="/abilities-and-keywords#keywords">{a.keywords}</a>)
          </>
        )}
      </div>
      {field("Frequency", a.frequency)}
      {field("Trigger", a.trigger)}
      {field("Requirement", a.requirement)}
      {field("Target", a.target)}
      {field("Duration", a.duration)}
      {a.defense ? (
        <div>
          <strong>Attack vs {a.defense}</strong>
          {a.damage && `: ${a.damage}`}
        </div>
      ) : (
        field("Damage", a.damage)
      )}
      {outcomeFields(a).map(([label, value], index) =>
        field(label, value, label + index),
      )}
      {field("Effect", a.effect)}
    </Fragment>
  );
}

function blockContent(block: Block) {
  const monster = block.kind === "monster" ? block : undefined;
  const groups = [
    ["Actions", block.actions],
    ["Maneuvers", monster?.maneuvers],
    ["Free Actions", monster?.freeActions],
    ["Reactions", monster?.reactions],
    ["Boss Actions", monster?.bossActions],
  ] as const;
  return (
    <>
      <h2>{block.name}</h2>
      <div>
        <em>
          Tier {block.tier} {block.threat}
          {monster ? monster.role && " " + monster.role : " Hazard"}
        </em>
      </div>
      {block.kind === "monster" ? (
        <>
          <div>
            {block.size} {block.types.join(" ")}
          </div>
          <div>
            <strong>HP:</strong> {block.hp} (Shaken {shakenThreshold(block.hp)})
            · <strong>Guard:</strong> {block.guard} · <strong>Spirit:</strong>{" "}
            {block.spirit} · <strong>PB:</strong> +{block.pb}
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
      {!!block.traits?.length && <h3>Traits</h3>}
      {block.traits &&
        spaced(
          block.traits.map((trait) =>
            field(trait.name, trait.description, trait.id),
          ),
        )}
      {groups.map(([title, items]) =>
        items?.length ? (
          <Fragment key={title}>
            <h3>{title}</h3>
            {title === "Boss Actions" && <div>{bossActionRule}</div>}
            <section>{spaced(items.map(ability))}</section>
          </Fragment>
        ) : null,
      )}
    </>
  );
}

export function statblockClipboard(
  block: Block,
  origin: string,
  additional: readonly MonsterDefinition[] = [],
) {
  return clipboardContent(
    <>
      {blockContent(block)}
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
