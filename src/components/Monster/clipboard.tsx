import { Fragment, type ComponentProps, type ReactNode } from "react";
import type Monster from "./index";
import { outcomeFields } from "../AbilityCard/fields";
import { bossActionRule } from "./rules";

type Creature = ComponentProps<typeof Monster>;
type Actions = Pick<
  Creature,
  | "traits"
  | "actions"
  | "maneuvers"
  | "freeActions"
  | "reactions"
  | "bossActions"
>;

export function field(label: string, value: ReactNode, key = label) {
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

export function statblockAbility(
  a: NonNullable<Actions["actions"]>[number],
  index?: number,
) {
  return (
    <Fragment key={index}>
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

export function statblockAbilities(block: Actions) {
  const groups = [
    ["Actions", block.actions],
    ["Maneuvers", block.maneuvers],
    ["Free Actions", block.freeActions],
    ["Reactions", block.reactions],
    ["Boss Actions", block.bossActions],
  ] as const;
  return (
    <>
      {!!block.traits?.length && <h3>Traits</h3>}
      {block.traits &&
        spaced(
          block.traits.map((trait) => field(trait.name, trait.description)),
        )}
      {groups.map(([title, items]) =>
        items?.length ? (
          <Fragment key={title}>
            <h3>{title}</h3>
            {title === "Boss Actions" && <div>{bossActionRule}</div>}
            <section>{spaced(items.map(statblockAbility))}</section>
          </Fragment>
        ) : null,
      )}
    </>
  );
}

// Summons use scaling expressions instead of a bestiary tier and fixed stats.
export function summonContent(block: Creature) {
  return (
    <>
      <h3>{block.name}</h3>
      {block.type && <div>{block.type}</div>}
      {field("HP", block.hp)}
      {field("Guard", block.guard)}
      {field("Spirit", block.spirit)}
      {block.pb != null && field("PB", <>+{block.pb}</>)}
      {field("Melee", block.basicMelee)}
      {field("Ranged", block.basicRanged)}
      {field("Resistances", block.resistances)}
      {field("Weaknesses", block.weaknesses)}
      {field("Speeds", block.speeds)}
      {field("Vision", block.vision)}
      {statblockAbilities(block)}
    </>
  );
}
