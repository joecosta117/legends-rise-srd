import descriptions from "virtual:tradition-descriptions";
import { displayName } from "../../content/classStats";
import { breakdown } from "./dice";
import { Die } from "./Dashboard";
import { useRoller, rollSource } from "./roller";
import { abilityTitle, type SharedAbility } from "./abilityMessage";
import { Send } from "lucide-react";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import type {
  CustomFeature,
  CharacterConfig,
  GameplayState,
} from "../../character/model";
import { use } from "react";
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
  features = [],
}: Props & { features?: CustomFeature[] }) {
  const { sections, powers } = useCombatSections(
    hero,
    useRoller().profiles,
    features,
  );
  return (
    <>
      {sections.map((group, index) => (
        <section key={group.heading}>
          <div className="sectionTitle">
            <h2>{group.heading}</h2>
            {index === 0 && powers.some((power) => power.limit) && (
              <button
                className="button button--tertiary reset"
                title="Restore encounter and scene powers at the start of the next scene"
                onClick={encounter.reset}
              >
                Reset Powers
              </button>
            )}
          </div>
          {group.powers.map((power) => (
            <ExpandablePower
              key={power.id}
              power={power}
              encounter={encounter}
            />
          ))}
        </section>
      ))}
    </>
  );
}
