import { mythicalSummary } from "../../character/mythicalSummary";
import descriptions from "virtual:tradition-descriptions";
import { displayName } from "../../content/classStats";
import { breakdown } from "./dice";
import { Die } from "../../components/DiceRoller";
import { useRoller, rollSource } from "./roller";
import { abilityTitle, type SharedAbility } from "./abilityMessage";
import { ArrowUp, ArrowDown, ArrowUpDown, Send } from "lucide-react";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { AbilityContext } from "../../components/AbilityCard/context";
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
  type SheetDetails,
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
  readOnly = false,
}: {
  feature: CustomFeature;
  encounter: EncounterState;
  readOnly?: boolean;
}) {
  return (
    <ExpandablePower
      power={independent(feature)}
      encounter={encounter}
      bySource
      readOnly={readOnly}
    />
  );
}
function Usage({
  id,
  name,
  encounter,
  readOnly = false,
}: {
  id: string;
  name: string;
  encounter: EncounterState;
  readOnly?: boolean;
}) {
  const used = encounter.expended.includes(id);
  if (readOnly)
    return (
      <span
        className="usage-status"
        data-used={used}
        aria-label={name + " · " + (used ? "Expended" : "Ready")}
      >
        <span>{used ? "Expended" : "Ready"}</span>
      </span>
    );
  return (
    <button
      type="button"
      className="button usage"
      aria-label={name + " · " + (used ? "Expended" : "Ready")}
      aria-pressed={used}
      onClick={() => encounter.toggle(id)}
    >
      <span>{used ? "Expended" : "Ready"}</span>
    </button>
  );
}
export function ExpandablePower({
  power,
  encounter,
  bySource = false,
  readOnly = false,
}: {
  power: Power;
  encounter: EncounterState;
  bySource?: boolean;
  readOnly?: boolean;
}) {
  const grants = power.spell?.grants;
  const single =
    power.spell?.freeOnly && grants?.length === 1 ? grants[0] : undefined;
  const used = single
    ? !!single.frequency && encounter.expended.includes(single.id)
    : encounter.expended.includes(power.id);
  const spellSource =
    !grants && power.spell && (bySource || power.spell.relic)
      ? power.source
      : undefined;
  const detailedSpellSource = spellSource?.includes(" · ")
    ? spellSource
    : undefined;
  const provenance =
    power.provenance ??
    (grants && bySource ? power.source : detailedSpellSource);
  const subtitle = [
    single
      ? single.name
      : power.spell
        ? bySource
          ? "Tier " + power.spell.tier
          : displayName(power.spell.tradition)
        : bySource
          ? power.type
          : power.source,
    single?.frequency,
    power.spell?.freeOnly ? "No mana" : power.detail,
    power.spell && bySource && !single ? power.type : undefined,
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
      data-used={used}
      data-choice={power.selection || power.choiceStatus ? true : undefined}
    >
      <PowerAccordion
        variant="info"
        headerAction={power.rollable && <AttackControls power={power} quick />}
        title={power.name}
        subtitle={subtitle}
        footer={
          !single &&
          grants?.map((grant) => (
            <div className="casting-grant" key={grant.id}>
              <span>
                {grant.name}
                {grant.frequency && " · " + grant.frequency}
                {!power.spell?.freeOnly && " · No mana"}
              </span>
              {grant.frequency && (
                <Usage
                  encounter={encounter}
                  id={grant.id}
                  name={power.name + " · " + grant.name}
                  readOnly={readOnly}
                />
              )}
            </div>
          ))
        }
        actType={power.type}
        content={
          <>
            <AbilityContext.Provider
              value={{
                name: abilityTitle(power),
                upgrades: power.upgrades,
                actType: power.type,
                frequency: power.limit,
                details: () =>
                  [
                    power.source,
                    power.provenance !== power.source && power.provenance,
                    power.spell?.freeOnly ? undefined : power.detail,
                    power.selection && "Selected · " + power.selection,
                    power.choiceStatus,
                    power.meleeOption,
                    ...(grants ?? []).map((grant) =>
                      [grant.name, grant.frequency, "No mana"]
                        .filter(Boolean)
                        .join(" · "),
                    ),
                  ].filter((line): line is string => !!line),
              }}
            >
              {power.content}
            </AbilityContext.Provider>
            {!power.customText && power.upgrades && (
              <div className="abilityUpgrades power-card">
                <PowerAccordion
                  variant="info"
                  title={`Ability Upgrades (${power.upgrades.length})`}
                  lazy
                  content={power.upgrades.map((upgrade) => (
                    <div className="power-card__body" key={upgrade.id}>
                      <h5>{upgrade.name}</h5>
                      {upgrade.body}
                    </div>
                  ))}
                />
              </div>
            )}
            {power.rollable && <AttackControls power={power} />}
            <ShareAbility power={power} />
            {provenance && (
              <div className="power-source">Source · {provenance}</div>
            )}
          </>
        }
      />
      {single?.frequency ? (
        <Usage
          encounter={encounter}
          id={single.id}
          name={power.name + " · " + single.name}
          readOnly={readOnly}
        />
      ) : (
        power.limit && (
          <Usage
            encounter={encounter}
            id={power.id}
            name={power.name}
            readOnly={readOnly}
          />
        )
      )}
    </div>
  );
}
type Props = {
  details: SheetDetails;
  hero: CharacterConfig | PowerConfig;
  encounter: EncounterState;
  readOnly?: boolean;
};
export function HeroFeatures({
  hero,
  encounter,
  details,
  readOnly = false,
}: Props) {
  const { powers, sources, training, magic } = usePowers(
    hero,
    useRoller().profiles,
    details,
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
      {"mythicalTalents" in hero && !!hero.mythicalTalents?.length && (
        <section>
          <h3>Mythical Talents</h3>
          {mythicalSummary(
            hero.mythicalTalents,
            hero.sources,
            hero.abilities,
          ).map(({ talent, pick, label, level }) => {
            const power = otherPowers.find((p) => p.sourceId === pick.slot);
            return power ? (
              <ExpandablePower
                key={pick.slot}
                power={{
                  ...power,
                  detail: ["Level " + level, power.detail]
                    .filter(Boolean)
                    .join(" · "),
                }}
                encounter={encounter}
                bySource
                readOnly={readOnly}
              />
            ) : (
              <div key={pick.slot} className="sheetPower">
                <PowerAccordion
                  variant="info"
                  title={talent.name}
                  subtitle={label}
                  content={<div className="choice-body">{talent.body}</div>}
                />
              </div>
            );
          })}
        </section>
      )}
      {sources.map(({ id, kind, name, features = [] }) => {
        if (kind === "Mythical Talents") return null;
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
                readOnly={readOnly}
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
                  readOnly={readOnly}
                />
              ))}
          </section>
        );
      })}
    </>
  );
}
export function Combat({
  details,
  hero,
  encounter,
  draft,
  setOrder,
  readOnly = false,
  manualSave = false,
}: Props & {
  draft: HeroDraft;
  setOrder: (order: HeroDraft["abilityOrder"]) => void;
  readOnly?: boolean;
  manualSave?: boolean;
}) {
  const { sections, powers } = useCombatSections(
    hero,
    useRoller().profiles,
    draft,
    details,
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
      {!readOnly && (
        <div className="orderControls">
          <button
            type="button"
            ref={toggle}
            className={
              editing
                ? "button button--primary"
                : "button button--tertiary reset"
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
      )}
      {editing && (
        <div className="orderNotice">
          Move abilities within each category.{" "}
          {manualSave
            ? "Save the hero to keep these changes."
            : "Changes save automatically."}
          <span role="status">{notice}</span>
        </div>
      )}
      {sections.map((group, index) => (
        <section key={group.heading}>
          <div className="sectionTitle">
            <h2>{group.heading}</h2>
            {!readOnly &&
              !editing &&
              index === 0 &&
              powers.some((power) => power.limit) && (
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
                readOnly={readOnly}
              />
            ))}
          </div>
        </section>
      ))}
      {!readOnly && editing && (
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
