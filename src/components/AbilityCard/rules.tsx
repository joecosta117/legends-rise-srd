import type { JSX } from "react";
import type { AbilityContent } from "../../content/abilities";
import { ModifierText } from "../Modifier";
import { outcomeFields } from "./fields";

// Keep field order, outcomes and conditional effects identical in both views.
export function cardRules(card: AbilityContent, custom?: boolean) {
  const {
    effectTiers,
    cast,
    mana,
    duration,
    trigger,
    target,
    damage,
    defense,
    effect,
    requirement,
  } = card;
  const formatted = (value: string | JSX.Element) =>
    typeof value === "string" ? <ModifierText text={value} /> : value;

  function outcome(
    label: string,
    value: string | JSX.Element | undefined,
    index: number,
  ) {
    if (!value) return null;
    return (
      <div key={index}>
        <b data-outcome={label}>{label}:</b> {formatted(value)}
      </div>
    );
  }

  const outcomes = (
    <>
      {cast && <b>Ritual Skill Roll</b>}
      {outcomeFields(card, custom).map(([label, value], index) =>
        outcome(label, value, index),
      )}
    </>
  );

  return (
    <>
      {cast && (
        <div>
          <b>Cast:</b> {cast}
        </div>
      )}
      {requirement && (
        <div>
          <b>Requirement:</b> {formatted(requirement)}
        </div>
      )}
      {trigger && (
        <div>
          <b>Trigger:</b> {trigger}
        </div>
      )}
      {target && (
        <div>
          <b>Target:</b> {target}
        </div>
      )}
      {mana && (
        <div>
          <b>Mana Cost:</b> {mana}
        </div>
      )}
      {duration && (
        <div>
          <b>Duration:</b> {duration}
        </div>
      )}
      {defense && (
        <div>
          <b>
            Attack vs {defense}
            {damage && ":"}
          </b>
          {damage && <> {formatted(damage)}</>}
        </div>
      )}
      {!cast && !effectTiers && outcomes}
      {effect && (
        <div>
          <b>Effect:</b> {formatted(effect)}
        </div>
      )}
      {(cast || effectTiers) && outcomes}
    </>
  );
}
