import { use, useState } from "react";
import { type HeroDraft, tierForLevel } from "../../character/drafts";
import {
  armorTraining,
  changeItem,
  inventory,
  allItems,
} from "../../character/inventory";
import CustomFeatures from "./CustomFeatures";
import StrikeEditor, { type StrikeFields } from "./StrikeEditor";
import { parseAdjustment, signed } from "../../utils/signedInteger";
import {
  normalizeStrikeOverrides,
  relicCategories as categories,
  type Item,
} from "../../character/model";
import { bladeEffect } from "../../content/equipment/weaponText";
import type { Relic } from "../../content/equipment/types";
import Dropdown from "../Dropdown";
import AbilityCard from "../AbilityCard";
import { InfoAccordion } from "../Accordion/InfoAccordion";
import { catalog, previewStrike, recommended, relicFor } from "./catalog";

export type Editing = {
  kind: "Weapon" | "Armor" | "Implement" | "Relic" | "Item";
  item?: Item;
  section?: "weapons" | "armor" | "items";
};
export function Preview({ relic }: { relic: Relic }) {
  return (
    <InfoAccordion
      title="Relic Properties"
      content={
        <>
          {relic.description}
          {relic.body}
          {relic.ability && <AbilityCard {...relic.ability.card} />}
        </>
      }
    />
  );
}

export default function ItemForm({
  editing,
  proficiency,
  draft,
  save,
  close,
}: {
  editing: Editing;
  proficiency: number;
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  close: () => void;
}) {
  const book = use(catalog);
  const { kind } = editing;
  const gear = inventory(draft);
  const item =
    editing.item && allItems(gear).find((i) => i.id === editing.item?.id);
  const [category, setCategory] = useState<(typeof categories)[number]>(
    item?.customRelic?.category ?? categories[0],
  );
  const [custom, setCustom] = useState(!!item?.customRelic);
  const [rank, setRank] = useState(
    item?.customRelic?.tier ?? tierForLevel(draft.level),
  );
  const [properties, setProperties] = useState(
    item?.customRelic?.properties ?? "",
  );
  const [grants, setGrants] = useState(item?.customRelic?.grants ?? []);
  const [busy, setBusy] = useState(false);
  const [relicId, setRelicId] = useState(item?.contentId);
  const relic = item
    ? relicFor(book, item)
    : book.relics.find((r) => r.id === relicId);
  const definition: Relic | undefined = relic;
  const weapon =
    kind === "Weapon" ||
    (custom && category === "Weapons") ||
    editing.section === "weapons" ||
    relic?.id.startsWith("item.relicweapons.");
  const armor =
    kind === "Armor" ||
    (custom && category === "Armor") ||
    editing.section === "armor" ||
    relic?.id.startsWith("item.relicarmor.");
  const [typeId, setType] = useState(item?.weaponType);
  const [groupId, setGroup] = useState(item?.weaponGroup);
  const [baseId, setBase] = useState(item?.armorType ?? item?.contentId);
  const [name, setName] = useState(
    item?.name === book.armor.find((a) => a.id === item?.contentId)?.name
      ? ""
      : (item?.name ?? ""),
  );
  const [notes, setNotes] = useState(item?.description ?? "");
  const [flavorText, setFlavorText] = useState(item?.flavorText ?? "");
  const [implement, setImplement] = useState(item?.implement ?? false);
  const [attunement, setAttunement] = useState(item?.attunement ?? "");
  const base = book.armor.find(
    (a) => a.id === (definition?.shield ? "item.armor.shield" : baseId),
  );
  const shield = armor && base?.id === "item.armor.shield";
  const type = book.weapons.find((w) => w.id === typeId);
  const group = book.groups.find((g) => g.id === groupId);
  const stats = draft.sheet?.statistics;
  const [fields, setFields] = useState<StrikeFields>(() => ({
    ...item?.strikeOverrides,
    damageAdjustment: item?.strikeOverrides?.damageAdjustment
      ? signed(item.strikeOverrides.damageAdjustment)
      : "",
  }));
  const damageAdjustment = parseAdjustment(fields.damageAdjustment ?? "");
  const invalidDamage = damageAdjustment === undefined;
  const overrides = normalizeStrikeOverrides({ ...fields, damageAdjustment });
  const hasStrike = weapon || shield;
  const authored =
    item && draft.sheet?.attacks.find((a) => a.weaponId === item.id)?.card;
  const groups = type
    ? book.groups.filter((g) => recommended(type.id, g.id))
    : [];
  const other = book.groups.filter(
    (g) => !groups.some((option) => option.id === g.id),
  );
  const defaultName = custom
    ? undefined
    : (relic?.name ??
      base?.name ??
      (kind === "Implement" ? book.implement.name : undefined));
  const invalid =
    (hasStrike && invalidDamage) ||
    (kind === "Relic" && !relic && !custom && !item) ||
    busy ||
    (weapon &&
      (!type || !group) &&
      (!item || typeId !== item.weaponType || groupId !== item.weaponGroup)) ||
    (armor && !base && (!item || !!relic || custom)) ||
    (!name.trim() && !defaultName);
  function configuredItem(id: string, displayName: string): Item {
    const next: Item = {
      ...item,
      id,
      name: displayName,
      description: notes || undefined,
      flavorText: flavorText.trim() ? flavorText : undefined,
      contentId:
        item?.contentId ??
        (kind === "Implement" ? book.implement.id : undefined),
      ...(kind === "Armor" && base && { contentId: base.id }),
      ...(relic && {
        active: item?.active ?? false,
        contentId: relic.id,
        attunement: attunement || undefined,
        armorType: armor ? base?.id : undefined,
      }),
      ...(custom && {
        active: item?.active ?? false,
        customRelic: { category, tier: rank, properties, grants },
        armorType: armor ? base?.id : undefined,
        implement: category === "Implements",
      }),
      ...(weapon && { weaponType: typeId, weaponGroup: groupId, implement }),
      ...(armor && { implement: (shield && implement) || undefined }),
    };
    if (hasStrike && overrides) next.strikeOverrides = overrides;
    else delete next.strikeOverrides;
    return next;
  }
  const preview = hasStrike && configuredItem(item?.id ?? "", name);
  const profile = preview
    ? previewStrike(book, draft, proficiency, preview)
    : undefined;
  const defaults =
    preview && overrides
      ? previewStrike(book, draft, proficiency, {
          ...preview,
          strikeOverrides: undefined,
        })
      : profile;

  function submit() {
    const displayName = name.trim() || defaultName;
    if (!displayName || invalid) return;
    const id = item?.id ?? crypto.randomUUID();
    const section = weapon ? "weapons" : armor ? "armor" : "items";
    save(changeItem(draft, id, section, configuredItem(id, displayName)));
    close();
  }
  return (
    <div className="gear-form">
      <h4>
        {item ? "Edit" : "Add"} {kind}
      </h4>
      {kind === "Relic" && !item && (
        <div className="gear-fields">
          {!busy && (
            <Dropdown
              label="Relic Source"
              type="relic-source"
              startLabel="Choose Source"
              selected={custom ? "Custom Relic" : "Official Relic"}
              items={["Official Relic", "Custom Relic"].map((label) => ({
                label,
                onClick: () => {
                  setCustom(label === "Custom Relic");
                  setRelicId(undefined);
                  setBase(undefined);
                },
              }))}
            />
          )}
          <Dropdown
            label="Relic Category"
            type="relic-category"
            selected={category}
            startLabel="Select Category"
            items={categories.map((label) => ({
              label,
              onClick: () => {
                setCategory(label);
                setRelicId(undefined);
                setBase(undefined);
                setAttunement("");
              },
            }))}
          />
          {!custom && (
            <Dropdown
              label="Relic"
              type="relic"
              selected={
                relic ? relic.name + " · Tier " + relic.tier : "Choose Relic"
              }
              startLabel="Choose Relic"
              items={book.relics
                .filter((r) =>
                  r.id.startsWith("item.relic" + category.toLowerCase() + "."),
                )
                .map((r) => ({
                  label: r.name + " · Tier " + r.tier,

                  onClick: () => {
                    setRelicId(r.id);
                    setAttunement("");
                  },
                }))}
            />
          )}
        </div>
      )}
      {custom && (
        <Dropdown
          label="Tier"
          type="custom-tier"
          startLabel="Choose Tier"
          selected={"Tier " + rank}
          items={[1, 2, 3].map((n) => ({
            label: "Tier " + n,
            onClick: () => setRank(n),
          }))}
        />
      )}
      {item && relic && (
        <strong>
          {relic.name} · Tier {relic.tier}
        </strong>
      )}
      {relic && <Preview key={relic.id} relic={relic} />}
      {(kind !== "Relic" || relic || item || custom) && (
        <>
          {armor && (
            <>
              {!definition?.shield && (
                <Dropdown
                  label="Armor Type"
                  type="armor-type"
                  startLabel="Choose Armor or Shield"
                  selected={base?.name}
                  items={book.armor
                    .filter((a) => !relic || a.id !== "item.armor.shield")
                    .map((a) => ({
                      label: a.name,
                      onClick: () => setBase(a.id),
                    }))}
                />
              )}
              {base && (
                <div className="gear-detail">
                  {armorTraining(base, stats?.armorTraining)} · {base.defense}
                  {base.other !== "-" && <div>{base.other}</div>}
                </div>
              )}
            </>
          )}
          <label>
            <span className="field-label">
              {weapon ? "Weapon" : kind} Name
              {(!custom && armor) || defaultName ? " (Optional)" : ""}
            </span>
            <input
              className="field-control"
              placeholder={
                defaultName ?? (!custom && armor ? "Use armor type" : undefined)
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {weapon && (
            <>
              <div className="gear-fields">
                <Dropdown
                  label="Weapon Type"
                  type="weapon-type"
                  startLabel="Choose Type"
                  selected={type?.name}
                  items={book.weapons.map((w) => ({
                    label: w.name,
                    onClick: () => setType(w.id),
                  }))}
                />
                <Dropdown
                  label="Weapon Group"
                  type="weapon-group"
                  startLabel="Choose Group"
                  selected={group?.name}
                  items={[...groups, ...other].map((g) => ({
                    label: g.name,
                    heading: !type
                      ? undefined
                      : g === groups[0]
                        ? "Suggested"
                        : g === other[0]
                          ? "Other Groups · Check With GM"
                          : undefined,
                    onClick: () => setGroup(g.id),
                  }))}
                />
              </div>
              {type && (
                <div className="gear-detail">
                  {!group && (
                    <div>
                      {profile?.training} · {profile?.range} ·{" "}
                      {profile?.properties}
                    </div>
                  )}
                  <div>Examples · {type.examples}</div>
                  {group && !recommended(type.id, group.id) && (
                    <div>Unusual pairing · Check with your GM.</div>
                  )}
                </div>
              )}
              {definition?.requires === "ranged" &&
                type?.range === "engaged" && (
                  <div>Phasing Weapon requires a ranged weapon.</div>
                )}
              {definition?.requires === "blades" &&
                group?.id !== "item.groups.blades" && (
                  <div>Vorpal Sword requires a blade.</div>
                )}
            </>
          )}
          {(weapon || shield) && (
            <label className="gear-check">
              <input
                type="checkbox"
                checked={implement}
                onChange={(e) => setImplement(e.target.checked)}
              />
              Also Used as an Implement
            </label>
          )}
          {kind === "Implement" && (
            <div className="gear-detail">
              {book.implement.description}. Align for 10 minutes before use.
            </div>
          )}
          {(definition?.benefit?.damageType === "attuned" ||
            definition?.benefit?.resistance === "attuned") && (
            <label>
              <span className="field-label">Attuned Damage Type</span>
              <input
                className="field-control"
                value={attunement}
                onChange={(e) => setAttunement(e.target.value)}
              />
            </label>
          )}
          {hasStrike && (
            <StrikeEditor
              fields={fields}
              change={setFields}
              count={Object.keys(overrides ?? {}).length}
              groupBonus={
                weapon && group && "damagePerTier" in group
                  ? bladeEffect(group.damagePerTier)
                  : undefined
              }
              invalid={invalidDamage}
              defaults={defaults}
              profile={shield || group ? profile : undefined}
              authored={
                authored
                  ? ["critical", "success", "failure"].filter(
                      (key) => key in authored,
                    )
                  : []
              }
            />
          )}
          <label>
            <span className="field-label">Flavor Text (Optional)</span>
            <textarea
              className="field-control"
              rows={2}
              value={flavorText}
              onChange={(e) => setFlavorText(e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">
              {custom ? "Description" : "Notes (Optional)"}
            </span>
            <textarea
              className="field-control"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          {custom && (
            <>
              <label>
                <span className="field-label">Properties</span>
                <textarea
                  className="field-control"
                  rows={3}
                  value={properties}
                  onChange={(e) => setProperties(e.target.value)}
                />
              </label>
              <small>
                Apply these properties manually.
                {armor && " Equip and align this relic to use its abilities."}
              </small>
              <CustomFeatures
                features={grants}
                change={setGrants}
                onEditing={setBusy}
              />
            </>
          )}
        </>
      )}
      <div className="gear-actions">
        <button className="button button--secondary" onClick={close}>
          Cancel
        </button>
        <button
          className="button button--primary"
          disabled={invalid}
          onClick={submit}
        >
          {item ? "Save Changes" : "Add to Inventory"}
        </button>
      </div>
    </div>
  );
}
