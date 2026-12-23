import descriptions from "virtual:tradition-descriptions";
import { displayName } from "../../content/classStats";
import { breakdown } from "./dice";
import { Die } from "../../components/DiceRoller";
import { useRoller, rollSource } from "./roller";
import { abilityTitle, type SharedAbility } from "./abilityMessage";
import { ArrowUp, ArrowDown, ArrowUpDown, Send } from "lucide-react";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import type {
  CustomFeature,
  CharacterConfig,
  GameplayState,
} from "../../character/model";
import type { HeroDraft } from "../../character/drafts";
import { use, useRef, useState } from "react";
import { loadStyle } from "../../character/abilities";
import {
  independent,
  useCombatSections,
  usePowers,
  type Power,
  type PowerConfig,
} from "./powers";
export function ShareAbility({
  power,
  compact,
}: {
  power: SharedAbility;
  compact?: boolean;
}) {
  const { sharing } = useRoller();
  if (!sharing.enabled) return null;
  const label = "Share Ability for " + abilityTitle(power);
  return (
    <button
      type="button"
      className={
        compact
          ? "button button--tertiary shareAbility"
          : "button button--secondary shareAbility"
      }
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      onClick={() => sharing.shareAbility(power)}
    >
      {compact ? <Send size={17} aria-hidden /> : "Share Ability"}
    </button>
  );
}

export function AttackControls({
  power,
  quick,
}: {
  power: SharedAbility & { id: string };
  quick?: boolean;
}) {
  const { latest, roll, keepHigher } = useRoller();
  const result =
    latest?.source === rollSource(power) ? latest.result : undefined;
  const attack = () => roll(power);
  if (quick)
    return (
      <button
        type="button"
        className="button die quickRoll"
        aria-label={"Roll attack for " + abilityTitle(power)}
        onClick={attack}
      >
        <Die />
      </button>
    );
  return (
    <div className="rollLine">
      <button type="button" className="button button--primary" onClick={attack}>
        Roll d20
      </button>
      {result && (
        <>
          <output>
            {result.total}
            <small>{breakdown(result)}</small>
          </output>
          <button
            type="button"
            className="button button--secondary"
            onClick={keepHigher}
          >
            Reroll d20
          </button>
        </>
      )}
    </div>
  );
}

export type EncounterState = {
  expended: GameplayState["expended"];
  toggle: (id: string) => void;
  reset: () => void;
};
export function FeaturePower({
  feature,
  encounter,
}: {
  feature: CustomFeature;
  encounter: EncounterState;
}) {
  return (
    <ExpandablePower
      power={independent(feature)}
      encounter={encounter}
      bySource
    />
  );
}
export function ExpandablePower({
  power,
  encounter,
  bySource = false,
}: {
  power: Power;
  encounter: EncounterState;
  bySource?: boolean;
}) {
  const used = encounter.expended.includes(power.id);
  const spellSource =
    power.spell && (bySource || power.spell.relic) ? power.source : undefined;
  const detailedSpellSource = spellSource?.includes(" · ")
    ? spellSource
    : undefined;
  const provenance = power.provenance ?? detailedSpellSource;
  const subtitle = [
    power.spell
      ? bySource
        ? "Tier " + power.spell.tier
        : displayName(power.spell.tradition)
      : bySource
        ? power.type
        : power.source,
    power.detail,
    power.spell && bySource ? power.type : undefined,
    !detailedSpellSource && spellSource,
    power.selection && "Selected · " + power.selection,
    power.choiceStatus,
    power.limit && !power.detail?.startsWith(power.limit)
      ? power.limit
      : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className="sheetPower"
      data-custom={power.customText}
      data-used={used}
      data-choice={power.selection || power.choiceStatus ? true : undefined}
    >
      <PowerAccordion
        variant="info"
        headerAction={power.rollable && <AttackControls power={power} quick />}
        title={power.name}
        subtitle={subtitle}
        actType={power.type}
        content={
          <>
            {power.content}
            {power.rollable && <AttackControls power={power} />}
            <ShareAbility power={power} />
            {provenance && (
              <div className="power-source">Source · {provenance}</div>
            )}
          </>
        }
      />
      {power.limit && (
        <button
          className="button usage"
          aria-label={power.name + " · " + (used ? "Expended" : "Ready")}
          aria-pressed={used}
          onClick={() => encounter.toggle(power.id)}
        >
          <span>{used ? "Expended" : "Ready"}</span>
        </button>
      )}
    </div>
  );
}
type Props = { hero: CharacterConfig | PowerConfig; encounter: EncounterState };
export function HeroFeatures({ hero, encounter }: Props) {
  const { powers, sources, training, magic } = usePowers(
    hero,
    useRoller().profiles,
  );
  const themes = hero.sources.filter(
    (s, i, all) =>
      s.kind === "Theme" &&
      s.name &&
      all.findIndex(
        (t) =>
          t.kind === "Theme" &&
          (t.contentId ?? t.name) === (s.contentId ?? s.name),
      ) === i,
  );
  // Only learned spells move to the tradition list. Item casting permissions
  // belong to the item, and knowing one spell doesn't confer a tradition.
  const spellGroups = new Map<string, Power[]>();
  for (const id of magic.groups.keys()) spellGroups.set(id, []);
  const otherPowers = powers.filter((power) => {
    if (!power.spell || power.spell.relic) return true;
    const id = power.spell.tradition;
    const rows = spellGroups.get(id) ?? [];
    rows.push(power);
    spellGroups.set(id, rows);
    return false;
  });
  return (
    <>
      {sources.map(({ id, kind, name, features = [] }) => {
        const source = training.styles.find((s) => s.id === id);
        const style = source && loadStyle(source.contentId);
        const rows = otherPowers.filter((power) => power.sourceId === id);
        const theme = kind === "Theme" && name;
        const labels = features.filter(
          (label) =>
            !rows.some(
              (row) =>
                row.selection && label === row.name + " · " + row.selection,
            ),
        );
        const showGroup =
          rows.length ||
          labels.length ||
          (!theme &&
            name &&
            !magic.traditions.some((t) => t.id === id) &&
            !powers.some(
              (p) => p.sourceId === id && p.spell && !p.spell.relic,
            ));
        const showThemes = themes[0]?.id === id;
        if (!showGroup && !showThemes) return null;
        return (
          <section key={id}>
            {showThemes && (
              <>
                <h3>Themes</h3>
                <div className="chips theme-labels">
                  {themes.map((t) => (
                    <span key={t.id}>{t.name}</span>
                  ))}
                </div>
              </>
            )}
            {!!showGroup && (
              <h3>
                {kind}
                {name && " · " + name}
              </h3>
            )}
            {style && source && (
              <>
                <div className="featureName">{training.labelFor(source)}</div>
                <p>{use(style).description}</p>
              </>
            )}
            {labels.map((feature) => (
              <div className="featureName" key={feature}>
                {feature}
              </div>
            ))}
            {rows.map((power) => (
              <ExpandablePower
                key={power.id}
                power={power}
                encounter={encounter}
                bySource
              />
            ))}
          </section>
        );
      })}
      {[...spellGroups].map(([id, rows]) => {
        const grants = magic.groups.get(id);
        return (
          <section className="sheet-tradition" key={id}>
            <h3>
              {displayName(id)} {grants ? "Tradition" : "Spells"}
            </h3>
            {grants ? (
              <>
                <p>{descriptions[id]}</p>
                <small>
                  Granted by {grants.map(magic.labelFor).join(" · ")}
                </small>
              </>
            ) : (
              <small>Individual spells · Tradition not learned</small>
            )}
            {rows
              .sort((a, b) => a.spell!.tier - b.spell!.tier)
              .map((power) => (
                <ExpandablePower
                  key={power.id}
                  power={power}
                  encounter={encounter}
                  bySource
                />
              ))}
          </section>
        );
      })}
    </>
  );
}
export function Combat({
  hero,
  encounter,
  draft,
  setOrder,
}: Props & {
  draft: HeroDraft;
  setOrder: (order: HeroDraft["abilityOrder"]) => void;
}) {
  const { sections, powers } = useCombatSections(
    hero,
    useRoller().profiles,
    draft,
  );
  const [editing, setEditing] = useState(false);
  const [notice, announce] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  function move(
    group: (typeof sections)[number],
    index: number,
    offset: number,
  ) {
    const target = index + offset;
    if (!group.powers[target]) return;
    // Remember the current baseline even for categories the player hasn't moved yet.
    const order: NonNullable<HeroDraft["abilityOrder"]> = {};
    for (const section of sections) {
      const ids = section.powers.map((power) => power.id);
      if (section === group) {
        [ids[index], ids[target]] = [ids[target], ids[index]];
      }
      order[section.category] = ids;
    }
    setOrder(order);
    announce(
      group.powers[index].name +
        " moved to " +
        (target + 1) +
        " of " +
        group.powers.length +
        " in " +
        group.heading,
    );
  }
  return (
    <>
      <div className="orderControls">
        <button
          type="button"
          ref={toggle}
          className={
            editing ? "button button--primary" : "button button--tertiary reset"
          }
          onClick={() => {
            setEditing(!editing);
            announce("");
          }}
        >
          {editing ? (
            "Done"
          ) : (
            <>
              <ArrowUpDown size={16} aria-hidden />
              Reorder Abilities
            </>
          )}
        </button>
        {editing && (
          <button
            type="button"
            className="button button--tertiary reset"
            disabled={!draft.abilityOrder}
            onClick={() => {
              setOrder(undefined);
              announce("Default order restored.");
              toggle.current?.focus();
            }}
          >
            Restore Default Order
          </button>
        )}
      </div>
      {editing && (
        <div className="orderNotice">
          Move abilities within each category. Changes save automatically.
          <span role="status">{notice}</span>
        </div>
      )}
      {sections.map((group, index) => (
        <section key={group.heading}>
          <div className="sectionTitle">
            <h2>{group.heading}</h2>
            {!editing && index === 0 && powers.some((power) => power.limit) && (
              <button
                className="button button--tertiary reset"
                title="Restore encounter and scene powers at the start of the next scene"
                onClick={encounter.reset}
              >
                Reset Powers
              </button>
            )}
          </div>
          {editing && (
            <ol className="orderList">
              {group.powers.map((power, position) => (
                <li key={power.id}>
                  <span>
                    {power.name}
                    <small>
                      {[power.source, power.detail].filter(Boolean).join(" · ")}
                    </small>
                  </span>
                  {group.powers.length > 1 &&
                    [-1, 1].map((offset) => {
                      const Icon = offset < 0 ? ArrowUp : ArrowDown;
                      return (
                        <button
                          type="button"
                          key={offset}
                          className="button button--secondary"
                          aria-label={
                            "Move " +
                            power.name +
                            (offset < 0 ? " up" : " down")
                          }
                          aria-disabled={!group.powers[position + offset]}
                          onClick={() => move(group, position, offset)}
                        >
                          <Icon size={19} aria-hidden />
                        </button>
                      );
                    })}
                </li>
              ))}
            </ol>
          )}
          <div hidden={editing}>
            {group.powers.map((power) => (
              <ExpandablePower
                key={power.id}
                power={power}
                encounter={encounter}
              />
            ))}
          </div>
        </section>
      ))}
      {editing && (
        <button
          type="button"
          className="button button--primary"
          onClick={() => {
            setEditing(false);
            toggle.current?.focus();
          }}
        >
          Done
        </button>
      )}
    </>
  );
}
