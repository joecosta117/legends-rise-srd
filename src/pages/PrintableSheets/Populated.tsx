import { mythicalSummary } from "../../character/mythicalSummary";
import { Suspense, use, useState } from "react";
import {
  fromCharacter,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import { getSheet } from "../../character/api";
import type { SheetMode } from "../../character/sheetSession";
import { strikeItems } from "../../character/equipment";
import { strike } from "../../content/combat/strike";
import { equipmentReference } from "./Equipment";
import { Features, HeroNotes, MinionRules } from "./Features";
import { resolveHero } from "../../character/resolve";
import { featureName } from "../../character/classes";
import { vesper } from "../../character/vesper";
import { useCombatSections } from "../CharacterSheet/powers";
import { CompanionStatistics } from "../CharacterSheet/CompanionStatistics";
import {
  summonReferences,
  type Profile,
} from "../CharacterSheet/companionAttacks";

import { useColumns } from "./useColumns";
import {
  Core,
  Field,
  Health,
  Masthead,
  PrintActions,
  PageFooter,
} from "./Paper";

function savedDraft(id: string) {
  const library = readDrafts();
  if (library.repairs.some((entry) => entry.id === id)) return;
  return (
    library.drafts.find((d) => d.id === id) ??
    (id === vesper.config.id ? fromCharacter(vesper) : undefined)
  );
}

async function pregeneratedDraft(id: string) {
  const [{ pregeneratedHeroes }, { createPregeneratedHero }] =
    await Promise.all([
      import("../../character/pregeneratedHeroes"),
      import("../../character/createPregeneratedHero"),
    ]);
  const definition = pregeneratedHeroes.find((hero) => hero.id === id);
  if (definition) return createPregeneratedHero(definition.id);
}

async function cloudDraft(id: string) {
  try {
    const { draft } = await getSheet(id);
    return draft;
  } catch {
    return undefined;
  }
}

async function prepare(
  id: string,
  pregenerated: boolean,
  mode: SheetMode,
) {
  let draft: HeroDraft | undefined;
  if (pregenerated) draft = await pregeneratedDraft(id);
  else if (mode === "cloud") draft = await cloudDraft(id);
  else draft = savedDraft(id);
  if (!draft) return;
  const { hero, companions, missing, defense } = await resolveHero(draft);
  if (!hero || missing.length) return;
  // These base features only explain choices already recorded on the sheet.
  // Mixed grants (e.g. Archer Training) and talent bodies remain in full.
  const details = defense.classDetails;
  const grants =
    details?.features.filter(
      (f) =>
        (f.magic && !hero.classChoice?.dual) || f.training || f.extraTalentTier,
    ) ?? [];
  const pathGrants =
    details?.active.flatMap(({ owner }) => {
      // Multiclass and branch choices can carry additional rules.
      if (owner.classification === "Heroic" && owner.category === "Multiclass")
        return [];
      return owner.features
        .filter(
          (f) =>
            (f.style && f.ifStyleKnown) || (f.magic && f.insteadOfClassTalent),
        )
        .map((f) => f.id);
    }) ?? [];
  const acquisitionIds = new Set<string>([
    ...grants.map((f) => f.id),
    ...pathGrants,
  ]);
  return {
    hero,
    companions,
    draft,
    details,
    notes: defense.notes,
    acquisitionIds,
    acquisitionLabels: new Set(grants.map(featureName)),
    gear: await equipmentReference(hero, draft, defense),
  };
}

export default function Populated({
  id,
  mode = "local",
  pregenerated = false,
}: {
  id: string;
  mode?: SheetMode;
  pregenerated?: boolean;
}) {
  const [pending] = useState(() => prepare(id, pregenerated, mode));
  return (
    <Suspense fallback={<p role="status">Preparing hero…</p>}>
      <Resolved pending={pending} pregenerated={pregenerated} />
    </Suspense>
  );
}

function Resolved({
  pending,
  pregenerated,
}: {
  pending: ReturnType<typeof prepare>;
  pregenerated: boolean;
}) {
  const data = use(pending);
  return data ? (
    <Document {...data} />
  ) : pregenerated ? (
    <p role="alert">
      That hero is unavailable. Choose a hero from Pregenerated Heroes.
    </p>
  ) : (
    <p role="alert">
      This hero is unavailable or incomplete. Check the character sheet in the
      browser where you saved the hero.
    </p>
  );
}

function Companion({ profile }: { profile: Profile }) {
  const minor = "group" in profile && profile.group;
  const double = "doubleConjuring" in profile && profile.doubleConjuring;
  return (
    <article className="paper-companion">
      <CompanionStatistics p={profile} />
      {!minor && (
        <>
          {Array.from({ length: double ? 2 : 1 }, (_, i) => (
            <div className="companion-track" key={i}>
              {double && <b>Major Summon {i + 1}</b>}
              <Health max={profile.maxHP} />
              <Field label="Shaken">{profile.shaken}</Field>
            </div>
          ))}
          {double && (
            <div>
              <span className="use-box" />
              Double Conjuring used since safe rest
            </div>
          )}
        </>
      )}
    </article>
  );
}

function companionDetails(profiles: Profile[]) {
  const labels = new Map<string, string[]>();
  for (const p of profiles) {
    if ("commandWithMarkPrey" in p) {
      labels.set(p.abilityId, ["Heal " + p.shaken + " HP on recovery"]);
      if (p.undyingCompanion)
        labels.set("class.ranger.undying-companion", [
          "Heal " + p.shaken + " HP",
        ]);
    }
    if (!("conditional" in p)) continue;
    const { action, explosion, talents } = summonReferences(p);
    for (const ref of [action, explosion, ...talents]) {
      if (!ref?.detail) continue;
      const values = labels.get(ref.id) ?? [];
      values.push((ref === explosion ? p.name + " · " : "") + ref.detail);
      labels.set(ref.id, values);
    }
  }
  return labels;
}

function Document({
  details: classDetails,
  hero,
  companions,
  draft,
  notes,
  acquisitionIds,
  acquisitionLabels,
  gear,
}: NonNullable<Awaited<ReturnType<typeof prepare>>>) {
  const collection = useCombatSections(hero, companions, draft, classDetails);
  const { sections, attacks } = collection;
  const ids = new Map(
    hero.abilities.map((entry) => [
      entry.id,
      "contentId" in entry ? entry.contentId : "",
    ]),
  );
  // Damage totals and type fit the table. Keep customized instructions and
  // alternate defenses together on a full card alongside the compact values.
  const customized = new Set(
    strikeItems(hero.equipment)
      .filter(
        ({ strikeOverrides: fields }) =>
          fields &&
          (fields.target ||
            fields.keywords ||
            fields.criticalEffect ||
            fields.additionalEffect ||
            (fields.defense && fields.defense !== strike.card.defense)),
      )
      .map((item) => item.id),
  );
  const tableOnly = new Set(
    attacks
      .filter(({ id, configured }) => {
        const original = hero.attacks.find((attack) => attack.id === id);
        return (
          configured.damage &&
          !configured.card.descriptor &&
          !(configured.weaponId && customized.has(configured.weaponId)) &&
          (!original || !Object.keys(original.card).length)
        );
      })
      .map((attack) => attack.id),
  );
  const mythical = mythicalSummary(
    hero.mythicalTalents,
    hero.sources,
    hero.abilities,
  );
  const referenceSections = sections
    .map((group) => ({
      ...group,
      powers: group.powers.filter(
        (power) =>
          !mythical.some(
            (s) => s.pick.slot === power.sourceId && !power.spell,
          ) &&
          !tableOnly.has(power.id) &&
          !acquisitionIds.has(ids.get(power.id) ?? ""),
      ),
    }))
    .filter((group) => group.powers.length);
  const hasMinionRules = [...ids.values()].includes(
    "class.summoner.minion-rules",
  );
  const profiles = Object.values(companions);
  const [columns, setColumns] = useColumns();
  const details = companionDetails(profiles);
  const talentLabels = new Map(
    collection.sources.map(({ id, kind }) => [
      id,
      kind === "Class Talents"
        ? "Class Talent"
        : kind === "Theme Talents"
          ? "Theme Talent"
          : undefined,
    ]),
  );
  return (
    <>
      <PageFooter name={hero.name || "Unnamed Hero"} />
      <PrintActions columns={columns} select={setColumns} />
      <Core hero={hero} gear={gear} collection={collection} />

      <section className="paper">
        <Masthead title="Hero Reference" name={hero.name} />
        <div className="reference" data-columns={columns}>
          {profiles.map((profile) => (
            <Companion profile={profile} key={profile.abilityId} />
          ))}
          {companions.minor && !hasMinionRules && <MinionRules />}
          {!!mythical.length && (
            <section>
              <h2>Mythical Talents</h2>
              {mythical.map(({ talent, pick, label }) => {
                const power = collection.powers.find(
                  (p) => p.id === pick.slot + ":power",
                );
                return (
                  <article
                    key={pick.slot}
                    className="print-power"
                    data-power={power?.id}
                  >
                    <h3>
                      {power?.limit && <span className="use-box" />}
                      {talent.name}{" "}
                      <small>
                        {label}
                        {power?.limit &&
                          " · " +
                            power.limit +
                            " · Tier " +
                            hero.progression.tier +
                            " · No mana"}
                      </small>
                    </h3>
                    {talent.body}
                  </article>
                );
              })}
            </section>
          )}
          {referenceSections.map((group) => (
            <section key={group.heading}>
              <h2>{group.heading}</h2>
              {group.powers.map((power) => (
                <article
                  className="print-power"
                  key={power.id}
                  data-power={power.id}
                  data-calculated={
                    profiles.some((p) => p.abilityId === power.id) || undefined
                  }
                >
                  <h3>
                    {power.limit && <span className="use-box" />}
                    {power.name}{" "}
                    <small>
                      {[
                        power.sourceId && talentLabels.get(power.sourceId),
                        power.source,
                        power.provenance,
                        ...(details.get(power.id) ??
                          details.get(ids.get(power.id) ?? "") ??
                          []),
                        power.detail,
                        power.selection,
                        power.choiceStatus,
                        typeof power.body === "object" &&
                        "frequency" in power.body &&
                        power.body.frequency
                          ? undefined
                          : power.limit,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </h3>
                  {power.content}
                </article>
              ))}
            </section>
          ))}
          <Features
            collection={collection}
            draft={draft}
            notes={notes}
            acquisitionLabels={acquisitionLabels}
          />
          {gear.reference}
          <HeroNotes draft={draft} />
        </div>
      </section>
    </>
  );
}
