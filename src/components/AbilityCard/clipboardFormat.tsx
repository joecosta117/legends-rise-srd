import type { ReactElement } from "react";
import type { AbilityUpgrade } from "../../character/abilities";
import { clipboardContent } from "../../utils/clipboardContent";
import { cardHeading } from "./fields";

// Clipboard consumers cannot read the site's action color variables.
const colors = new Map([
  ["Action", "#733737"],
  ["Recharge Action", "#733737"],
  ["Maneuver", "#36582e"],
  ["Free Action", "#604477"],
  ["Reaction", "#88521f"],
  ["Ritual", "#344f80"],
  ["Boss Action", "#77602c"],
]);

// A trait or rider can use the same note styling without inventing card fields.
export function formattedAbilityClipboard(
  name: string,
  actType: string | undefined,
  content: ReactElement,
  {
    origin = window.location.origin,
    upgrades,
    inlineLinks,
  }: {
    origin?: string;
    upgrades?: readonly AbilityUpgrade[];
    inlineLinks?: ReadonlyMap<string, string>;
  } = {},
) {
  const { title, label } = cardHeading(name, actType);
  const accent = colors.get(label ?? "") ?? "#484848";
  const heading = clipboardContent(
    <strong>
      {title}
      {label && " · " + label}
    </strong>,
    origin,
  );
  const body = clipboardContent(content, origin, "#dbc58d", inlineLinks);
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
