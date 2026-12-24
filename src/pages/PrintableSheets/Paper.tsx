import type { ReactNode } from "react";
import { strike } from "../../content/combat/strike";
import { formula, modifiers } from "../CharacterSheet/dice";
import ScrollableTable from "../../components/ScrollableTable";
import type { useCombatSections } from "../CharacterSheet/powers";
import {
  shakenThreshold,
  classIdentity,
  identityNames,
  type CharacterConfig,
} from "../../character/model";
import { displayName, trainingValue } from "../../content/classStats";

export function Masthead({ title, name }: { title: string; name?: string }) {
  return (
    <header>
      <strong>Legends Rise</strong>
      <span>
        {name && name + " · "}
        {title}
      </span>
    </header>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children?: ReactNode;
}) {
  return (
    <div className="paper-field">
      <small>{label}</small>
      {children}
    </div>
  );
}

function Lines({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="writing-line" />
  ));
}

function Resource({
  label,
  max,
  capped = max !== undefined,
  starting,
}: {
  label: string;
  max?: number;
  capped?: boolean;
  starting?: number;
}) {
  return (
    <div className="resource">
      <small>{label}</small>
      <div>
        <span>Current</span>
        {starting !== undefined && (
          <span>
            Start <b>{starting}</b>
          </span>
        )}
        {capped && (
          <span>
            Max <b>{max}</b>
          </span>
        )}
      </div>
    </div>
  );
}

export function Health({ max }: { max?: number }) {
  return (
    <>
      <Resource label="HP" max={max} capped />
      <Resource label="Temp HP" />
    </>
  );
}

type Attacks = ReturnType<typeof useCombatSections>["attacks"];

function AttackTable({ attacks }: { attacks?: Attacks }) {
  return (
    <ScrollableTable className="paper-attacks" label="Weapons and attacks">
      <thead>
        <tr>
          {[
            "Weapon",
            "Target / Range",
            "Damage type",
            "Critical",
            "Success",
            "Failure",
          ].map((label) => (
            <th scope="col" key={label}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      {attacks?.length
        ? attacks.map(({ id, name, body, configured }) => {
            const {
              damage,
              training,
              properties,
              criticalEffect,
              attackBonus,
            } = configured;
            const details = [
              properties,
              training,
              body.keywords,
              configured.card.requirement,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <tbody key={id}>
                <tr>
                  <th scope="row">{name}</th>
                  <td>{body.target}</td>
                  <td>{damage?.type ?? "See outcomes"}</td>
                  <td>{damage?.critical ?? body.critical}</td>
                  <td>{damage?.success ?? body.success}</td>
                  <td>{damage?.failure ?? body.failure}</td>
                </tr>
                <tr>
                  <td colSpan={6}>
                    <b>
                      {attackBonus !== undefined &&
                        formula(modifiers(attackBonus, 0, 0)) + " "}
                      vs {body.defense}
                    </b>
                    {details && " · " + details}
                    {damage && (damage.criticalNote || criticalEffect) && (
                      <>
                        {" "}
                        · <b>Critical</b>{" "}
                        {damage.criticalNote || criticalEffect}
                      </>
                    )}
                    {body.partial && (
                      <>
                        {" "}
                        · <b>Partial</b> {body.partial}
                      </>
                    )}
                    {body.partialOrLower && (
                      <>
                        {" "}
                        · <b>Partial or lower</b> {body.partialOrLower}
                      </>
                    )}
                    {body.effect && (
                      <>
                        {" "}
                        · <b>Effect</b> {body.effect}
                      </>
                    )}
                  </td>
                </tr>
              </tbody>
            );
          })
        : Array.from({ length: attacks ? 1 : 3 }, (_, i) => (
            <tbody key={i} className="write-attack">
              <tr>
                <th scope="row" />
                <td />
                <td />
                <td />
                <td />
                <td />
              </tr>
              <tr>
                <td colSpan={6}>
                  <small>vs / Properties / Effects</small>
                </td>
              </tr>
            </tbody>
          ))}
    </ScrollableTable>
  );
}

function CombatStrip({ hero }: { hero?: CharacterConfig }) {
  const stats = hero?.statistics;
  const resources = hero?.resources;
  const progression = hero?.progression;
  return (
    <div className="combat-strip">
      <div className="hit-points">
        <Field label="Current HP" />
        <Field label="Max HP">{resources?.maxHP}</Field>
        <Field label="Shaken">
          {resources && shakenThreshold(resources.maxHP)}
        </Field>
      </div>
      <Field label="Guard">{stats?.guard}</Field>
      <Field label="Spirit">{stats?.spirit}</Field>
      <Field label="PB">
        {progression &&
          (progression.proficiencyBonus >= 0 ? "+" : "") +
            progression.proficiencyBonus}
      </Field>
    </div>
  );
}

export function Core({
  hero,
  gear,
  collection,
}: {
  hero?: CharacterConfig;
  gear?: { equipped: string; carried: string; gold: number; alignment: string };
  collection?: ReturnType<typeof useCombatSections>;
  attacks?: Attacks;
}) {
  const attacks = collection?.attacks;
  const stats = hero?.statistics;
  const resources = hero?.resources;
  const progression = hero?.progression;
  const names = (...kinds: Parameters<typeof identityNames>[1]) =>
    hero && identityNames(hero.sources, kinds);
  return (
    <section className="paper core">
      <Masthead title="Character Sheet" />
      <div className="paper-row identity">
        <Field label="Hero name">{hero?.name}</Field>
        <Field label="Level">{progression?.level}</Field>
        <Field label="Tier">{progression?.tier}</Field>
      </div>
      <div className="paper-row">
        <Field label="Ancestry">{names("Ancestry")}</Field>
        <Field label="Class">{hero && classIdentity(hero)}</Field>
        <Field label="Subclass">{names("Subclass")}</Field>
      </div>
      <div className="paper-row">
        <Field label="Themes">
          {hero &&
            [
              ...new Set(
                hero.sources
                  .filter((s) => s.kind === "Theme")
                  .map((s) => s.name)
                  .filter(Boolean),
              ),
            ].join(" · ")}
        </Field>
        <Field label="Archetypes">
          {names("Heroic Archetype", "Legendary Archetype")}
        </Field>
      </div>
      <CombatStrip hero={hero} />
      <div className="resource-strip">
        <Resource label="Temporary HP" />
        <Resource
          label="Hero points"
          starting={resources?.startingHeroPoints}
        />
        <Resource label="Recoveries" capped max={resources?.recoveries} />
        {(!hero || resources?.mana !== undefined) && (
          <Resource label="Mana" capped max={resources?.mana} />
        )}
        {!hero && <Resource label="Other" capped />}
        {resources?.extras?.map((e) => (
          <Resource key={e.id} label={e.label} max={e.max} />
        ))}
      </div>
      <div className="paper-row">
        <Field label="Size / Type">
          {[stats?.size, stats?.creatureType].filter(Boolean).join(" · ")}
        </Field>
        <Field label="Vision">{stats?.vision}</Field>
        <Field label="Movement">
          {stats &&
            [
              ...stats.movement.map((m) => m.type + " " + m.speed),
              ...(stats.movementNotes ?? []),
            ].join(" · ")}
        </Field>
      </div>
      <div className="paper-row">
        <Field label="Resistances">{stats?.resistances.join(", ")}</Field>
        <Field label="Weaknesses">{stats?.weaknesses.join(", ")}</Field>
      </div>
      <h2>
        Weapons &amp; Attacks
        {!!attacks?.length && (
          <small>
            {strike.card.name} · {strike.card.actType} · {strike.card.frequency}
          </small>
        )}
      </h2>
      <AttackTable attacks={attacks} />
      <div className="paper-row">
        <Field label="Weapon training">
          {stats && trainingValue(stats.weaponTraining)}
        </Field>
        <Field label="Armor training">
          {stats && trainingValue(stats.armorTraining)}
        </Field>
      </div>
      <div className="paper-row">
        <div>
          <h2>Experiences</h2>
          {hero?.experiences.map((name, i) => (
            <div className="writing-line" key={i}>
              {name}
            </div>
          ))}
          <Lines count={Math.max(0, 4 - (hero?.experiences.length ?? 0))} />
        </div>
        <div>
          <h2>Equipment</h2>
          <Field label="Equipped">{gear?.equipped}</Field>
          <Field label="Carried">{gear?.carried}</Field>
          {gear ? (
            <div className="paper-row">
              <Field label="Gold">{gear.gold}</Field>
              <Field label="Relic alignment">{gear.alignment}</Field>
            </div>
          ) : (
            <Lines count={1} />
          )}
        </div>
      </div>
      <div className="paper-row">
        <div>
          {collection &&
          (collection.training.styles.length ||
            collection.magic.groups.size) ? (
            <>
              <h2>Styles &amp; Traditions</h2>
              {!!collection.training.styles.length && (
                <Field label="Fighting styles">
                  {collection.training.styles
                    .map((s) => s.name ?? displayName(s.contentId))
                    .join(" · ")}
                </Field>
              )}
              {!!collection.magic.groups.size && (
                <Field label="Magic traditions">
                  {[...collection.magic.groups.keys()]
                    .map((id) => displayName(id))
                    .join(" · ")}
                </Field>
              )}
            </>
          ) : (
            <>
              <h2>Abilities & Spells</h2>
              <Lines count={3} />
            </>
          )}
        </div>
        <div>
          <h2>Notes</h2>
          <Lines count={3} />
        </div>
      </div>
    </section>
  );
}

export function BlankReference({ companion }: { companion: boolean }) {
  return (
    <section className="paper">
      <Masthead title={companion ? "Companion" : "Ability Reference"} />
      <div className="paper-row">
        <Field label="Hero name" />
        <Field label={companion ? "Companion name" : "Class / Tradition"} />
        <Field label={companion ? "Level / Tier" : "Level / Tier / PB"} />
      </div>
      {companion && (
        <>
          <h2>Companion Statistics</h2>
          <CombatStrip />
          <div className="paper-row">
            <Field label="Temporary HP" />
            <Field label="Size / Type" />
            <Field label="Movement" />
            <Field label="Vision" />
          </div>
          <div className="paper-row">
            <Field label="Resistances" />
            <Field label="Weaknesses" />
          </div>
          <h2>Attacks & Traits</h2>
          <Lines count={5} />
        </>
      )}
      <h2>Abilities & Spells</h2>
      {Array.from({ length: companion ? 3 : 6 }, (_, i) => (
        <div key={i}>
          <div className="paper-row">
            <Field label="Name" />
            <Field label="Action type / Frequency" />
            <Field label="Cost / Target" />
          </div>
          <Lines count={3} />
        </div>
      ))}
    </section>
  );
}
export function PrintButton() {
  return (
    <button className="button button--primary" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
// Encode as a CSS string so a user-authored name cannot change the page rules.
export function PageFooter({ name }: { name: string }) {
  const label = Array.from(
    name,
    (char) => "\\" + char.codePointAt(0)?.toString(16) + " ",
  ).join("");
  return (
    <style>{`@page {
    @bottom-left { content: "${label}"; font: bold 9pt Georgia,serif; color: #333; }
    @bottom-right { content: "Legends Rise    /    " counter(page) " of " counter(pages); font: 9pt Arial,sans-serif; color: #333; }
  }`}</style>
  );
}

export function PrintActions({
  columns,
  select,
}: {
  columns: number;
  select: (n: number) => void;
}) {
  return (
    <div className="print-actions">
      <div role="group" aria-label="Reference columns">
        {[1, 2].map((n) => (
          <button
            key={n}
            className={
              columns === n
                ? "button button--primary"
                : "button button--secondary"
            }
            aria-pressed={columns === n}
            onClick={() => select(n)}
          >
            {n === 1 ? "One Column" : "Two Columns"}
          </button>
        ))}
      </div>
      <PrintButton />
    </div>
  );
}
