import type { HeroDraft } from "../../character/drafts";
import {
  itemFlavor,
  itemLabel,
  loadEquipment,
  isRelicDefinition,
  strikeItems,
} from "../../character/equipment";
import {
  allItems,
  armorTraining,
  isRelic,
  alignmentLimit,
  alignmentUsed,
  alignedCustomRelics,
} from "../../character/inventory";
import type { resolveHero } from "../../character/resolve";
import type { CharacterConfig } from "../../character/model";
import type { Relic } from "../../content/equipment/types";
import AbilityCard from "../../components/AbilityCard";
import { independent } from "../CharacterSheet/powers";

type Defense = Awaited<ReturnType<typeof resolveHero>>["defense"];

export async function equipmentReference(
  hero: CharacterConfig,
  draft: HeroDraft,
  defense: Defense,
) {
  const { equipment, statistics } = hero;
  const { state } = draft;
  const items = allItems(equipment);
  // A weapon or shield's flavor already appears on its Strike in the reference.
  const strikes = new Set(strikeItems(equipment));
  const activeCustom = alignedCustomRelics(equipment);
  const entries = await Promise.all(
    items.map(async (item) => {
      const [name, entry, base] = await Promise.all([
        itemLabel(item),
        item.contentId && loadEquipment(item.contentId),
        item.armorType && loadEquipment(item.armorType),
      ]);
      const armor = base ?? entry;
      const relic: Relic | undefined =
        entry && isRelicDefinition(entry) ? entry : undefined;
      const custom = item.customRelic;
      const worn = equipment.equippedIds?.includes(item.id);
      const tier =
        custom?.tier ?? (entry && "tier" in entry ? entry.tier : undefined);
      const location = worn
        ? "Equipped"
        : equipment.armor.includes(item)
          ? "Unequipped"
          : "Carried";
      const attributes = [
        entry &&
          "name" in entry &&
          name.toLowerCase() !== entry.name.toLowerCase() &&
          entry.name,
        tier && "Tier " + tier,
        custom?.category,
        item.implement && "Implement",
        isRelic(item) && (item.active ? "Aligned" : "Unaligned"),
        item.attunement,
        state.quantities?.[item.id] !== undefined &&
          "Quantity " + state.quantities[item.id],
      ]
        .filter(Boolean)
        .join(" · ");
      const armorText =
        armor && "defense" in armor
          ? [
              base && armor.name,
              armor.defense,
              armorTraining(armor, statistics.armorTraining),
              armor.other !== "-" && armor.other,
            ]
              .filter(Boolean)
              .join(" · ")
          : "";
      const inactiveCustom =
        custom &&
        !activeCustom.some(({ item: active }) => active.id === item.id);
      const description =
        entry &&
        "description" in entry &&
        !("defense" in entry) &&
        !relic &&
        entry.description;
      const creature = entry && "creature" in entry && entry.creature;
      const body = entry && "body" in entry && !item.active && entry.body;
      const ability = !item.active && relic?.ability;
      const flavorText = !strikes.has(item) && itemFlavor(item);
      // Keep short properties with the item. Rich rules and long notes need a card.
      const properties = [attributes, armorText, item.description]
        .filter(Boolean)
        .join(" · ");
      const needsCard = !!(
        body ||
        ability ||
        creature ||
        description ||
        flavorText ||
        inactiveCustom ||
        properties.length > 76 ||
        properties.includes("\n")
      );
      const label =
        needsCard || !properties ? name : name + " (" + properties + ")";
      const details = (
        <article className="print-power" key={item.id}>
          <h3>
            {name}{" "}
            <small>{[location, attributes].filter(Boolean).join(" · ")}</small>
          </h3>
          {flavorText && (
            <div className="custom-text">
              <em>{flavorText}</em>
            </div>
          )}
          {armorText && <div>{armorText}</div>}
          {item.description && (
            <div className="custom-text">{item.description}</div>
          )}
          {description}
          {creature}
          {body}
          {ability && <AbilityCard {...ability.card} />}
          {inactiveCustom && (
            <>
              <div className="custom-text">{custom.properties}</div>
              {custom.grants.map((grant) => (
                <div key={grant.id}>
                  <b>
                    {grant.custom.name} · {grant.custom.type ?? "Trait"}
                  </b>
                  {independent(grant).content}
                </div>
              ))}
            </>
          )}
        </article>
      );
      return { label, worn, details, needsCard };
    }),
  );
  const misc = state.miscellaneousGear;
  // If one group outgrows its core field, move just that group to the reference.
  function group(worn: boolean) {
    const members = entries.filter((entry) => !!entry.worn === worn);
    const text = [...members.map((entry) => entry.label), !worn && misc]
      .filter(Boolean)
      .join(" · ");
    const overflow = text.length > 160 || text.includes("\n");
    return {
      summary: overflow ? "See Equipment & Relics" : text,
      cards: members
        .filter((entry) => overflow || entry.needsCard)
        .map((entry) => entry.details),
      overflow,
    };
  }
  const equipped = group(true);
  const carried = group(false);
  const cards = [...equipped.cards, ...carried.cards];
  const other = carried.overflow && misc;
  const used = alignmentUsed(items, state);
  const limit = alignmentLimit(draft, defense.classDetails, defense.active);
  return {
    equipped: equipped.summary,
    carried: carried.summary,
    gold: state.gold,
    alignment:
      used +
      " / " +
      limit +
      (state.aligned.length
        ? " · " + state.aligned.length + " legacy slots"
        : ""),
    reference:
      cards.length || other ? (
        <section>
          <h2>Equipment & Relics</h2>
          {cards}
          {other && (
            <article className="print-power">
              <h3>Other Gear</h3>
              <div className="custom-text">{misc}</div>
            </article>
          )}
        </section>
      ) : null,
  };
}
