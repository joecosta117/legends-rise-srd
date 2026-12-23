import { tooltipLabels } from "../components/ToolTip/labels";

export function modifierName(type: string) {
  return type === "f" ? "Fortune" : "Misfortune";
}

// Visible terms for authored inline components in notes and shared messages.
export function inlineRuleLabel(props: {
  text?: string;
  preset?: string;
  type?: string;
  count?: string;
}) {
  if (props.preset) return tooltipLabels[props.preset] ?? props.text ?? "";
  if (props.text) return props.text;
  if (props.type === "f" || props.type === "mf")
    return (
      (props.count ? "+" + props.count + " " : "") + modifierName(props.type)
    );
}
