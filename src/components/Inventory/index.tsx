import {
  hasMythical,
  reconcileMythicalMana,
} from "../../character/mythicalTalents";
import { resourceTotals } from "../../character/ancestry";
import { reconcileCompanions } from "../../character/companionState";
import { currentClass, defenseTotals } from "../../character/classes";
import { startTransition, use, useRef, useState } from "react";
import type { Relic } from "../../content/equipment/types";
import {
  Pencil,
  Plus,
  Trash2,
  Swords,
  Shield,
  WandSparkles,
  Gem,
} from "lucide-react";
import { defenses } from "../../character/defenses";
import { classIds, loadClass } from "../../character/abilities";
import type { HeroDraft } from "../../character/drafts";
import { isShield, itemFlavor, itemLabel } from "../../character/equipment";
import {
  activeRelics,
  effectiveProficiency,
  alignmentLimit,
  alignmentUsed,
  allItems,
  wornArmor,
  armorTraining,
  changeItem,
  restoreRelic,
  equip,
  inventory,
  isRelic,
  withEquipment,
} from "../../character/inventory";
import type { Item } from "../../character/model";
import { FeaturePreview } from "./CustomFeatures";
import AbilityCard from "../AbilityCard";
import { InfoAccordion } from "../Accordion/InfoAccordion";
import PowerAccordion from "../Accordion/PowerAccordion";
import ConfirmationDialog from "../ConfirmationDialog";
import ItemForm, { Preview, type Editing } from "./ItemForm";
import { previewStrike, armorFor, catalog, relicFor } from "./catalog";
import "./index.scss";

const categories = [
  { kind: "Weapon", title: "Weapons", icon: Swords },
  { kind: "Armor", title: "Armor & Shields", icon: Shield },
  { kind: "Implement", title: "Implements", icon: WandSparkles },
  { kind: "Relic", title: "Relics", icon: Gem },
] as const;

function Starting({
  draft,
  owner,
  option,
}: {
  draft: HeroDraft;
  owner?: Awaited<ReturnType<typeof loadClass>>;
  option?: React.ReactElement;
}) {
  return (
    <div className="starting-equipment">
      {owner ? (
        <>
          <strong>{owner.name}</strong>
          <ul>
            {owner.equipment}
            {option}
          </ul>
        </>
      ) : draft.classChoice?.dual ? (
        <>Choose starting equipment in Class and Subclass.</>
      ) : (
        <>Choose a class to see starting equipment.</>
      )}
      {draft.level > 1 && (
        <a
          className="internal-link"
          href="/hero-creation-steps#rules/optional-step-6-starting-at-higher-level"
          target="_blank"
          rel="noopener noreferrer"
        >
          Starting at Higher Level
        </a>
      )}
      {draft.notes.equipment && <p>Previous notes · {draft.notes.equipment}</p>}
    </div>
  );
}
export default function Inventory({
  draft,
  save: persist,
  editor = false,
  readOnly = false,
}: {
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  editor?: boolean;
  readOnly?: boolean;
}) {
  const book = use(catalog);
  const gear = inventory(draft);
  const { state, sheet } = draft;
  const items = allItems(gear);
  const [editing, setEditing] = useState<Editing>();
  const [removing, setRemoving] = useState<{
    item: Item;
    section: "weapons" | "armor" | "items";
    name: string;
  }>();
  const focus = useRef<HTMLDivElement>(null);
  function edit(next: Editing) {
    setEditing(next);
    requestAnimationFrame(() => {
      focus.current?.focus({ preventScroll: true });
      focus.current?.scrollIntoView({ block: "nearest" });
    });
  }
  const stats = sheet?.statistics;
  const armorBonus =
    stats && defenseTotals(wornArmor(gear, book.armor, stats.armorTraining));
  const activeItems = items.some((i) => i.active)
    ? use(activeRelics(gear))
    : [];
  const choice = currentClass(draft);
  const equipmentId = choice?.dual ? choice.dual.equipmentClassId : choice?.id;
  const owner =
    equipmentId && classIds().includes(equipmentId)
      ? use(loadClass(equipmentId))
      : undefined;
  const details = choice ? use(defenses(draft)).classDetails : undefined;
  function save(next: HeroDraft) {
    const mana = hasMythical(draft.mythicalTalents, "mythical.mana");
    if ((!mana && !state.companions) || inventory(next) === gear)
      return persist(next);
    const aligned = allItems(inventory(next)).flatMap((item) => {
      const relic = item.active && relicFor(book, item);
      return relic ? [{ item, relic }] : [];
    });
    if (mana && next.sheet) {
      const totals = resourceTotals(
        next.sheet,
        next.adjustments,
        undefined,
        aligned,
        0,
        next.mythicalTalents,
      );
      next = reconcileMythicalMana(next, totals.manaEligible);
    }
    persist(
      reconcileCompanions(
        draft,
        next,
        details,
        details,
        activeItems,
        [],
        aligned,
      ),
    );
  }
  const limit = alignmentLimit(draft, details, activeItems);
  const used = alignmentUsed(items, state);
  const reserved = state.aligned.length;
  const atLimit = used >= limit;
  const proficiency = effectiveProficiency(draft, activeItems);
  const equipped = gear.equippedIds ?? [];
  const names = new Map<string, string>();
  for (const item of items)
    names.set(item.id, item.name ?? use(itemLabel(item)));
  const entries = (["weapons", "armor", "items"] as const).flatMap((section) =>
    gear[section].map((item) => {
      const kind: Editing["kind"] = isRelic(item)
        ? "Relic"
        : section === "weapons"
          ? "Weapon"
          : section === "armor"
            ? "Armor"
            : item.contentId === book.implement.id
              ? "Implement"
              : "Item";
      return { item, section, kind, name: names.get(item.id) ?? item.id };
    }),
  );
  // Keep the current gear list visible while the updated hero resolves.
  function toggleGear(next: HeroDraft) {
    startTransition(() => save(next));
  }
  function row({ item, section, kind, name }: (typeof entries)[number]) {
    const flavorText = itemFlavor(item);
    const relic: Relic | undefined = relicFor(book, item);
    const custom = item.customRelic;
    const properties =
      relic?.body ??
      (custom?.properties.trim() && (
        <div className="custom-text">{custom.properties}</div>
      ));
    const ability = relic?.ability?.card;
    const base = armorFor(book, item);
    const type = book.weapons.find((w) => w.id === item.weaponType);
    const group = book.groups.find((g) => g.id === item.weaponGroup);
    const profile =
      type || isShield(item)
        ? previewStrike(book, draft, proficiency, item)
        : undefined;
    const worn = equipped.includes(item.id);
    const blocked = kind === "Relic" && !item.active && atLimit;
    const status = [
      section === "armor" && (worn ? "Equipped" : "Unequipped"),
      kind === "Relic" && (item.active ? "Aligned" : "Unaligned"),
      item.attunement,
    ]
      .filter(Boolean)
      .join(" · ");
    const overrides = sheet?.attacks.filter(
      (a) =>
        a.weaponId === item.id && (a.properties || Object.keys(a.card).length),
    );
    return (
      <div key={item.id} className="gear-row" role="group" aria-label={name}>
        <div className="gear-line">
          <div>
            <strong>{name}</strong>
            {custom && (
              <span className="gear-tier">
                Custom · {custom.category} · Tier {custom.tier}
              </span>
            )}
            {relic && <span className="gear-tier">Tier {relic.tier}</span>}
            {relic && name !== relic.name && <small>{relic.name}</small>}
            {type && (
              <small>
                {type.name} · {group?.name} · {profile?.card.success} ·{" "}
                {profile?.training}
                {item.implement && " · Implement"}
              </small>
            )}
            {base && (
              <small>
                {base.name.toLowerCase() !== name.toLowerCase() &&
                  base.name + " · "}
                {base.defense} · {armorTraining(base, stats?.armorTraining)}
                {item.implement && " · Implement"}
              </small>
            )}
            {!type && profile && (
              <small>
                Strike · {profile.card.success} · {profile.training}
              </small>
            )}
            {status && <small className="gear-status">{status}</small>}
            {flavorText && (
              <small className="custom-text">
                <em>{flavorText}</em>
              </small>
            )}
            {!editor && relic?.description}
            {item.description && (
              <small className="custom-text">{item.description}</small>
            )}
            {!!overrides?.length && (
              <small>Custom Strike overrides retained</small>
            )}
          </div>
          {!readOnly && (
            <>
              <button
                className="button button--tertiary"
                aria-label={"Edit " + name}
                onClick={() => edit({ kind, item, section })}
              >
                <Pencil size={17} aria-hidden />
              </button>
              <button
                className="button button--tertiary"
                aria-label={"Remove " + name}
                onClick={() => setRemoving({ item, section, name })}
              >
                <Trash2 size={17} aria-hidden />
              </button>
            </>
          )}
        </div>
        {!editor && properties && (
          <div className="relic-properties">
            <h4>Relic Properties</h4>
            {properties}
          </div>
        )}
        {!editor && ability && (
          <PowerAccordion
            variant="info"
            title={ability.name}
            actType={ability.actType}
            content={<AbilityCard {...ability} accordion />}
          />
        )}
        {!editor &&
          custom?.grants.map((grant) => (
            <PowerAccordion
              key={grant.id}
              variant="info"
              title={grant.custom.name || "Untitled Feature"}
              actType={grant.custom.type ?? "Trait"}
              content={<FeaturePreview custom={grant.custom} accordion />}
            />
          ))}
        {!readOnly && (section === "armor" || kind === "Relic") && (
          <div className="gear-actions">
            {section === "armor" && (
              <button
                className="button button--secondary"
                aria-pressed={worn}
                onClick={() =>
                  toggleGear(withEquipment(draft, equip(gear, item)))
                }
              >
                {worn ? "Unequip" : "Equip"}{" "}
                {isShield(item) ? "Shield" : "Armor"}
              </button>
            )}
            {kind === "Relic" && (
              <button
                className="button button--secondary"
                aria-pressed={!!item.active}
                disabled={blocked}
                onClick={() =>
                  toggleGear(
                    changeItem(draft, item.id, section, {
                      ...item,
                      active: !item.active,
                    }),
                  )
                }
              >
                {item.active ? "Unalign" : "Align"}
              </button>
            )}
          </div>
        )}
        {blocked && (
          <small>
            Alignment limit reached.{" "}
            {reserved
              ? "Release a legacy slot to align this relic."
              : "Unalign another relic first."}
          </small>
        )}
        {editor && custom && (custom.properties || !!custom.grants.length) && (
          <InfoAccordion
            title="Relic Properties"
            content={
              <>
                {properties}
                {custom.grants.map((g) => (
                  <FeaturePreview key={g.id} custom={g.custom} />
                ))}
              </>
            }
          />
        )}
        {editor && relic && <Preview relic={relic} />}
      </div>
    );
  }
  function update(values: Partial<typeof state>) {
    save({ ...draft, state: { ...state, ...values } });
  }
  const others = entries.filter((e) => e.kind === "Item");
  const form = !readOnly && editing && (
    <div ref={focus} tabIndex={-1}>
      <ItemForm
        key={editing.item?.id ?? editing.kind}
        proficiency={proficiency}
        editing={editing}
        draft={draft}
        save={save}
        close={() => setEditing(undefined)}
      />
    </div>
  );
  return (
    <div className="gear-editor">
      {editor && (
        <Starting
          draft={draft}
          owner={owner}
          option={details?.sub?.equipmentOption}
        />
      )}
      <div className="gear-totals">
        {readOnly ? (
          <div>
            <span className="field-label">Gold</span>
            <strong>{state.gold}</strong>
          </div>
        ) : (
          <label>
            <span className="field-label">Gold</span>
            <input
              className="field-control"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={state.gold}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                update({ gold: Math.max(0, Number(e.target.value)) })
              }
            />
          </label>
        )}
        <div>
          <strong>Relic Alignment</strong>
          <small>
            {used} of {limit} {reserved ? "slots used" : "aligned"}
          </small>
        </div>
      </div>
      {categories.map(({ kind, title, icon: Icon }) => (
        <div key={kind} className="gear-group">
          <div className="gear-line">
            <h3>
              <Icon size={18} aria-hidden />
              {title}
            </h3>
            {!readOnly && (
              <button
                className="button button--secondary"
                onClick={() => edit({ kind })}
                aria-label={"Add " + kind}
              >
                <Plus size={16} aria-hidden />
                Add
              </button>
            )}
          </div>
          {kind === "Armor" &&
            armorBonus &&
            (armorBonus.guard > 0 || armorBonus.spirit > 0) && (
              <small>
                Equipped bonuses ·{" "}
                {[
                  armorBonus.guard ? "Guard +" + armorBonus.guard : "",
                  armorBonus.spirit ? "Spirit +" + armorBonus.spirit : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            )}
          {kind === "Relic" && (
            <>
              <small>
                Alignment takes 10 minutes. Check each relic’s properties for
                wear or wield requirements.
              </small>
              {reserved > 0 && (
                <small>
                  Older saves tracked slots without item names. Release a slot
                  when you record its relic.
                </small>
              )}
              {!readOnly &&
                state.aligned.map((slot) => (
                  <button
                    key={slot}
                    className="button button--tertiary"
                    onClick={() =>
                      update({
                        aligned: state.aligned.filter((i) => i !== slot),
                      })
                    }
                  >
                    Release Legacy Slot {slot + 1}
                  </button>
                ))}
            </>
          )}
          {editing?.kind === kind && form}
          {entries.filter((e) => e.kind === kind).map(row)}
          {kind === "Relic" && !!gear.removedRelics?.length && (
            <details>
              <summary>Removed Custom Relics</summary>
              {gear.removedRelics.map((item) => (
                <div className="gear-line" key={item.id}>
                  <span>{item.name}</span>
                  {!readOnly && (
                    <button
                      className="button button--secondary"
                      onClick={() => save(restoreRelic(draft, item.id))}
                    >
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </details>
          )}
        </div>
      ))}
      {others.length > 0 && (
        <div className="gear-group">
          <h3>Other Items</h3>
          {editing?.kind === "Item" && form}
          {others.map(row)}
        </div>
      )}
      {readOnly ? (
        !!state.miscellaneousGear && (
          <div>
            <span className="field-label">Miscellaneous Gear</span>
            <p>{state.miscellaneousGear}</p>
          </div>
        )
      ) : (
        <label>
          <span className="field-label">Miscellaneous Gear</span>
          <textarea
            className="field-control"
            aria-label="Miscellaneous Gear"
            rows={4}
            placeholder="Potions, supplies, quest items…"
            value={state.miscellaneousGear ?? ""}
            onChange={(e) => update({ miscellaneousGear: e.target.value })}
          />
        </label>
      )}
      {removing && (
        <ConfirmationDialog
          title="Remove Equipment?"
          onCancel={() => setRemoving(undefined)}
          onConfirm={() => {
            save(changeItem(draft, removing.item.id, removing.section));
            if (editing?.item?.id === removing.item.id) setEditing(undefined);
            setRemoving(undefined);
          }}
        >
          <p>Remove {removing.name} from your inventory?</p>
          {removing.item.customRelic && (
            <p>
              You can restore this relic and its abilities from Removed Custom
              Relics. It will return unaligned.
            </p>
          )}
          {removing.item.active && (
            <p>This ends its alignment and removes its granted benefits.</p>
          )}
          {removing.section === "weapons" && (
            <p>This removes its Strike and any custom attack overrides.</p>
          )}
          {(draft.sources.some(
            (s) =>
              s.archetype?.picks["class.swordmage.arcane-weapon"] ===
              removing.item.id,
          ) ||
            draft.classChoice?.picks["class.swordmage.arcane-weapon"]?.includes(
              removing.item.id,
            )) && <p>You’ll need to choose another Arcane Weapon.</p>}
          {sheet?.abilities
            .filter((a) => a.sourceId === removing.item.id)
            .map((a) => (
              <p key={a.id}>
                Also removes {"custom" in a ? a.custom.name : a.contentId}.
              </p>
            ))}
        </ConfirmationDialog>
      )}
    </div>
  );
}
