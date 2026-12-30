import { isValidElement, type ComponentProps, type ReactElement } from "react";
import type { AbilityUpgrade } from "../../character/abilities";
import type { AbilityContent } from "../../content/abilities";
import { formattedAbilityClipboard } from "./clipboardFormat";
import Monster from "../Monster";
import { field, summonContent } from "../Monster/clipboard";
import { cardKeywords, escalationRule } from "./fields";
import { cardRules } from "./rules";

export type ClipboardAbility = {
  name: string;
  actType?: string;
  details?: string[];
  upgrades?: readonly AbilityUpgrade[];
  card: AbilityContent;
  custom?: boolean;
  supplement?: ReactElement;
};

export function abilityClipboard(
  {
    name,
    actType,
    details,
    card,
    custom,
    supplement,
    upgrades,
  }: ClipboardAbility,
  origin = window.location.origin,
) {
  const { ordinary, escalation } = cardKeywords(card.keywords);
  return formattedAbilityClipboard(
    name,
    actType,
    <>
      {details?.map((line, index) => <div key={index}>{line}</div>)}
      {(card.frequency || ordinary) && (
        <div>
          {card.frequency && (
            <strong>
              <a href="/abilities-and-keywords#frequency">{card.frequency}</a>
            </strong>
          )}
          {card.frequency && ordinary && " · "}
          {ordinary && (
            <a href="/abilities-and-keywords#keywords">{ordinary}</a>
          )}
        </div>
      )}
      {card.descriptor?.trim() && (
        <div>
          <em>{card.descriptor}</em>
        </div>
      )}
      {!card.defense && field("Damage", card.damage)}
      {cardRules(card, custom)}
      {escalation && (
        <div>
          <strong>
            <a href="/abilities-and-keywords#keywords">Escalation · Round 3+</a>
          </strong>
          <br />
          {escalationRule}
        </div>
      )}
      {isValidElement<ComponentProps<typeof Monster>>(supplement) &&
      supplement.type === Monster
        ? summonContent(supplement.props)
        : supplement}
    </>,
    { origin, upgrades },
  );
}
