import { isValidElement, type ComponentProps, type ReactElement } from "react";
import type { AbilityUpgrade } from "../../character/abilities";
import type { AbilityContent } from "../../content/abilities";
import { clipboardContent } from "../../utils/clipboardContent";
import Monster from "../Monster";
import { field, summonContent } from "../Monster/clipboard";
import { cardHeading, cardKeywords, escalationRule } from "./fields";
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

// Clipboard consumers cannot read the site's action color variables.
const colors = new Map([
  ["Action", "#733737"],
  ["Maneuver", "#36582e"],
  ["Free Action", "#604477"],
  ["Reaction", "#88521f"],
  ["Ritual", "#344f80"],
  ["Boss Action", "#77602c"],
]);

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
  const { title, label } = cardHeading(name, actType);
  const accent = colors.get(label ?? "") ?? "#484848";
  const { ordinary, escalation } = cardKeywords(card.keywords);
  const heading = clipboardContent(
    <strong>
      {title}
      {label && " · " + label}
    </strong>,
    origin,
  );
  const body = clipboardContent(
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
    origin,
    "#dbc58d",
  );

  const section = upgrades?.length
    ? clipboardContent(
        upgrades.map((upgrade) => (
          <section key={upgrade.id}>
            <div>
              <strong>{upgrade.name}</strong>
              {upgrade.detail && <> · {upgrade.detail}</>}
            </div>
            {upgrade.body}
          </section>
        )),
        origin,
        "#dbc58d",
      )
    : undefined;

  // Some editors retain only legacy cell backgrounds, others only inline CSS.
  // Keep authored text and URLs inside the escaping clipboard writer.
  const row = (background: string, color: string, content: string) =>
    `<tr><td bgcolor="${background}" style="background-color:${background};color:${color};padding:8px 10px;font-family:Arial,sans-serif;font-size:15px;line-height:1.45;text-align:left">${content}</td></tr>`;
  return {
    html:
      '<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;max-width:600px"><tbody>' +
      row(accent, "#ffffff", heading.html) +
      row("#292929", "#ededed", body.html) +
      (section
        ? row("#363636", "#dbc58d", "<strong>Ability Upgrades</strong>") +
          row("#292929", "#ededed", section.html)
        : "") +
      "</tbody></table>",
    text:
      heading.text +
      "\n" +
      body.text +
      (section ? "\n\nAbility Upgrades\n" + section.text : ""),
  };
}
