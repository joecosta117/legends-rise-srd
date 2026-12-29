import { AttackText } from "../../components/AbilityCard/AttackText";
import { isValidElement, type ReactNode, type ComponentProps } from "react";
import type { SheetAbility } from "../../character/abilities";
import { displayName } from "../../content/classStats";
import {
  escalationRule,
  isEscalation,
  outcomeFields,
} from "../../components/AbilityCard/fields";
import { inlineRuleLabel } from "../../utils/inlineRuleLabel";
import { AncestryTraitBody } from "../../components/AncestryTraitBody";
import { ClassFeatureBody } from "../../components/ClassHeader/ClassFeatureBody";
import { GrantReference } from "../../components/ClassHeader/GrantReference";
import { OrdinaryGrant } from "../../components/ClassHeader/OrdinaryGrant";
import {
  DualClassGrant,
  GrantContext,
} from "../../components/ClassHeader/grantContext";
import { ElementBenefit } from "../../components/ClassHeader/ElementBenefit";

export type SharedAbility = SheetAbility & {
  sharedSource?: string;
  attacker?: string;
  meleeOption?: string;
  customText?: boolean;
  selection?: string;
  element?: string;
  spell?: { tradition: string; tier: number };
};

export function abilityTitle(ability: SharedAbility) {
  return ability.attacker
    ? ability.attacker + " - " + ability.name
    : ability.name;
}

type Inline = {
  limited?: ReactNode;
  children?: ReactNode;
  text?: string;
  preset?: string;
  type?: string;
  count?: string;
  alt?: string;
  element?: string;
  value?: string;
};

// Walk the authored React values, never the mounted card. Links contribute
// their labels only. Tooltips and icons contribute their visible game terms.
function rulesText(
  node: ReactNode,
  element?: string,
  grant?: string,
  dual = false,
): string {
  const read = (child: ReactNode) => rulesText(child, element, grant, dual);
  // Only structural nodes may start lines. Keep literal user input inline.
  if (typeof node === "string" || typeof node === "number")
    return String(node).replace(/\s+/g, " ");
  if (Array.isArray(node)) return node.map(read).join("");
  if (!isValidElement<Inline>(node)) return "";
  const { type, props } = node;
  if (
    type === AncestryTraitBody &&
    isValidElement<ComponentProps<typeof AncestryTraitBody>>(node)
  ) {
    const { trait } = node.props;
    return [
      read(trait.body),
      ...(trait.choices ?? []).map(
        (c) => "• " + c.name + ": " + read(c.body).trim(),
      ),
    ].join("\n");
  }
  if (
    type === ClassFeatureBody &&
    isValidElement<ComponentProps<typeof ClassFeatureBody>>(node)
  ) {
    const { entry } = node.props;
    return (
      read(entry.body) + ("supplement" in entry ? read(entry.supplement) : "")
    );
  }
  if (type === DualClassGrant.Provider)
    return rulesText(props.children, element, grant, true);
  if (type === OrdinaryGrant && dual) return read(props.limited);
  if (type === GrantContext.Provider)
    return rulesText(props.children, element, props.value, dual);
  if (type === GrantReference && grant) return grant + ".";
  if (type === ElementBenefit && element && element !== props.element)
    return "";
  const label = inlineRuleLabel(props);
  if (label !== undefined) return label;
  if (type === "img") return props.alt?.replace(/ icon$/, "") ?? "";
  const value = read(props.children);
  if (type === "li" || type === ElementBenefit)
    return "\n• " + value.trim() + "\n";
  if (type === "p" || type === "br" || type === "div")
    return "\n" + value + "\n";
  return typeof type === "string" && /^(td|th|h[1-6])$/.test(type)
    ? " " + value + " "
    : value;
}

function attackExcerpt(node: ReactNode): ReactNode {
  if (Array.isArray(node)) {
    for (const child of node) {
      const excerpt = attackExcerpt(child);
      if (excerpt) return excerpt;
    }
  }
  if (isValidElement<Inline>(node)) {
    return node.type === AttackText
      ? node.props.children
      : attackExcerpt(node.props.children);
  }
}

function fieldText(value: ReactNode, element?: string) {
  return rulesText(value, element)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

// Keep names separate from literal rules so only the publisher adds Markdown.
// Upgrades always describe the complete contextual rule, even on attack rolls.
export function abilityUpgrades(power: SharedAbility) {
  return power.upgrades?.map(({ name, detail, body }) => ({
    name,
    detail,
    body: fieldText(body, power.element),
  }));
}

export function abilityFields(power: SharedAbility, full: boolean) {
  const fields: [string, string][] = [];
  function add(label: string, value: ReactNode) {
    const text = fieldText(value, power.element);
    if (text) fields.push([label, text]);
  }
  const { body, spell } = power;
  if (full) {
    add("Type", power.type);
    if (spell)
      add("Spell", displayName(spell.tradition) + " · Tier " + spell.tier);
    add("Details", power.detail);
  }
  function attribution() {
    add("Source", power.sharedSource);
    add("Selected", power.selection);
  }
  if (typeof body === "string" || isValidElement(body)) {
    attribution();
    if (full && power.encounter) add("Frequency", "Encounter");
    add("Effect", full ? body : (attackExcerpt(body) ?? body));
    if (full && power.wielder) {
      const granted = abilityFields(power.wielder, true);
      fields.push([
        "While Equipped",
        [
          rulesText(power.wielder.name),
          ...granted.map(([key, value]) => key + ": " + value),
        ].join(" · "),
      ]);
    }
    return fields;
  }
  const results = outcomeFields(body, power.customText);
  function outcomes() {
    for (const [label, value] of results) add(label, value);
  }
  if (full) {
    attribution();
    add("Frequency", body.frequency || (power.encounter ? "Encounter" : ""));
    add("Keywords", body.keywords);
    add("Description", body.descriptor);
    add("Cast", body.cast);
    add("Requirement", body.requirement);
    add("Trigger", body.trigger);
    add("Target", body.target);
    add("Mana Cost", body.mana);
    add("Duration", body.duration);
  } else {
    add("Keywords", body.keywords);
    add("Target", body.target);
  }
  add("Defense", body.defense);
  if (!full) outcomes();
  add("Attack", body.damage);
  add("Optional size", power.meleeOption);
  add("Effect", body.effect);
  if (full) outcomes();
  else attribution();
  if (body.keywords?.split(",").some(isEscalation))
    add("Escalation · Round 3+", escalationRule);
  return fields;
}
