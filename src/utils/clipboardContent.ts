import { Children, createElement, isValidElement, type ReactNode } from "react";
import { inlineRuleLabel } from "./inlineRuleLabel";

type InlineProps = Parameters<typeof inlineRuleLabel>[0] & {
  children?: ReactNode;
  to?: string;
  href?: string;
  alt?: string;
  infoLabel?: string;
};

function escape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Walk the authored elements once. Only emit note-friendly markup, never site
// classes, handlers, tooltip popovers or the mounted page's HTML.
export function clipboardContent(
  content: ReactNode,
  origin = window.location.origin,
  linkColor?: string,
  inlineLinks?: ReadonlyMap<string, string>,
) {
  let text = "";
  let html = "";
  const linkStyle =
    linkColor && /^#[\da-f]{6}$/i.test(linkColor)
      ? ` style="color:${linkColor}"`
      : "";
  function literal(value: string) {
    if (value !== "\u00a0") text += value;
    html += escape(value).replace(/\r?\n/g, "<br>");
  }
  function write(node: ReactNode) {
    if (typeof node === "string" || typeof node === "number")
      return literal(String(node));
    if (Array.isArray(node)) return node.forEach(write);
    if (!isValidElement<InlineProps>(node)) return;
    const { type, props } = node;
    const label = inlineRuleLabel(props) ?? props.infoLabel;
    if (label !== undefined) {
      const href = inlineLinks?.get(label);
      if (href) return write(createElement("a", { href }, label.toLowerCase()));
      return literal(label);
    }
    if (type === "img") return literal(props.alt?.replace(/ icon$/, "") ?? "");
    const href = props.to ?? props.href;
    if (
      href &&
      /^(?:\/(?![/\\])|https?:\/\/)/i.test(href) &&
      URL.canParse(href, origin)
    ) {
      html += `<a href="${escape(new URL(href, origin).href)}"${linkStyle}>`;
      write(props.children);
      html += "</a>";
      return;
    }
    if (type === "ol" || type === "ul") {
      html += "<" + type + ">";
      text += "\n";
      Children.toArray(props.children).forEach((child, index) => {
        text += type === "ol" ? index + 1 + ". " : "• ";
        write(child);
      });
      html += "</" + type + ">";
      return;
    }
    if (type === "hr") {
      html += "<hr>";
      text += "\n";
      return;
    }
    if (type === "br") {
      html += "<br>";
      text += "\n";
      return;
    }
    if (
      typeof type !== "string" ||
      !/^(div|section|h2|h3|strong|b|em|i|li|p)$/.test(type)
    )
      return write(props.children);
    if (type === "h3" || type === "section") text += "\n";
    if (type === "div" && text && !text.endsWith("\n")) text += "\n";
    html +=
      type === "section" ? '<div style="margin-top:6pt">' : "<" + type + ">";
    write(props.children);
    html += type === "section" ? "</div>" : "</" + type + ">";
    if (/^(div|h2|h3|li|p)$/.test(type)) text += "\n";
  }
  write(content);
  return { html, text: text.replace(/\n{3,}/g, "\n\n").trim() };
}
