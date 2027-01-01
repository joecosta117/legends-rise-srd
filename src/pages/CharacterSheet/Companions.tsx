import { Link } from "react-router-dom";
import { Fragment, isValidElement, use } from "react";
import type { CompanionProfiles } from "../../character/companions";
import { loadAbilities, loadClass } from "../../character/abilities";
import {
  validCounter,
  powerLimit,
  type CompanionSlot,
} from "../../character/model";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { Counter } from "./Counter";
import {
  AttackControls,
  ShareAbility,
  ExpandablePower,
  type EncounterState,
} from "./Combat";
import type { SheetProps } from "./index";
import "./companions.scss";

import {
  summonReferences,
  beastRules,
  companionAction,
  type Profile,
} from "./companionAttacks";
import { CompanionStatistics } from "./CompanionStatistics";
import { useRoller } from "./roller";
type Props = SheetProps & {
  profiles: CompanionProfiles;
  encounter: EncounterState;
};

function Health({
  slot,
  name,
  max,
  state,
  setState,
  readOnly = false,
}: Pick<SheetProps, "state" | "setState" | "readOnly"> & {
  slot: CompanionSlot;
  name: string;
  max: number;
}) {
  if (!validCounter(max))
    return (
      <p role="status">
        Check the proficiency adjustment. Maximum HP must be a nonnegative whole
        number within the save limit. Recorded HP is unchanged.
      </p>
    );
  const saved = state.companions?.[slot];
  const hp = Math.min(max, saved?.hp ?? max);
  function change(value: number, temporaryHP = saved?.temporaryHP) {
    setState((prev) => ({
      ...prev,
      companions: { ...prev.companions, [slot]: { hp: value, temporaryHP } },
    }));
  }
  return (
    <div className="companionHealth" role="group" aria-label={name}>
      <Counter
        label="HP"
        context={name}
        health
        value={hp}
        max={max}
        readOnly={readOnly}
        onChange={change}
      />
      <Counter
        label="Temp HP"
        context={name}
        value={saved?.temporaryHP ?? 0}
        readOnly={readOnly}
        onChange={(v) => change(saved?.hp ?? hp, v)}
      />
      {!readOnly && (
        <button
          className="button button--secondary"
          aria-label={"Restore " + name + " to Full HP"}
          disabled={hp === max}
          onClick={() => change(max)}
        >
          Full HP
        </button>
      )}
    </div>
  );
}

function MinionRules() {
  const rules = use(loadClass("class.summoner")).features.find(
    (f) => f.id === "class.summoner.minion-rules",
  );
  if (!rules || !("body" in rules)) return null;
  return (
    <div className="sheetPower">
      <PowerAccordion
        variant="info"
        title={rules.name}
        content={
          <>
            <div className="sheet-rules">{rules.body}</div>
            <ShareAbility power={{ name: rules.name, body: rules.body }} />
          </>
        }
      />
    </div>
  );
}

function Actions({
  p,
  hero,
  encounter,
  readOnly,
}: Pick<Props, "hero" | "encounter" | "readOnly"> & { p: Profile }) {
  const definitions = use(loadAbilities(hero.abilities));
  const { profiles } = useRoller();
  // Conjure Summons uses the very same learned instance and upgrades as Combat.
  const upgrades =
    p === profiles.major
      ? definitions[hero.abilities.findIndex((a) => a.id === p.abilityId)]
          ?.upgrades
      : undefined;
  function card(id: string, detail?: string) {
    const index = hero.abilities.findIndex(
      (a) => a.id === id || ("contentId" in a && a.contentId === id),
    );
    const entry = hero.abilities[index];
    if (!entry) return null;
    const ability = companionAction(
      definitions[index],
      entry.id,
      "contentId" in entry ? entry.contentId : undefined,
      profiles,
      p,
    );
    const body = ability.body;
    const content =
      typeof body === "string" || isValidElement(body) ? (
        <div className="sheet-rules">{body}</div>
      ) : (
        <AbilityCard
          accordion
          {...body}
          supplement={
            entry.id === p.abilityId ? (
              <div className="sheet-rules">
                <Link
                  className="internal-link"
                  to="/abilities-and-keywords#rules/keywords/summon"
                >
                  Summon and command rules
                </Link>
              </div>
            ) : undefined
          }
        />
      );
    return (
      <ExpandablePower
        encounter={encounter}
        readOnly={readOnly}
        power={{
          ...ability,
          upgrades:
            entry.id === p.abilityId && p === profiles.major
              ? ability.upgrades
              : undefined,
          rollable: !!ability.attacker,
          id: entry.id,
          source: "",
          detail: detail ?? ability.detail,
          limit: powerLimit(ability),
          content,
        }}
      />
    );
  }
  if ("commandWithMarkPrey" in p) {
    const feature = use(loadClass("class.ranger"))
      .subclasses.find((s) => s.id === "subclass.ranger.beastheart")
      ?.features.find((f) => f.id === p.sourceId);
    const rules = p.type
      ? beastRules(p)
      : feature && "body" in feature && feature.body;
    return (
      <>
        {feature && rules && (
          <div className="sheetPower">
            <PowerAccordion
              variant="info"
              title="Commands and Recovery"
              subtitle={"Heal " + p.shaken + " HP on recovery"}
              content={
                <>
                  <div className="sheet-rules">{rules}</div>
                  <ShareAbility power={{ name: p.name, body: rules }} />
                </>
              }
            />
          </div>
        )}
        {p.undyingCompanion &&
          card("class.ranger.undying-companion", "Heal " + p.shaken + " HP")}
        {p.doublePrey && card("class.ranger.double-prey")}
      </>
    );
  }
  if ("hexChallenger" in p)
    return (
      <>
        {card(p.abilityId)}
        {p.defensiveSacrifice && card("class.occultist.defensive-sacrifice")}
        {p.twinHex && card("class.occultist.twin-hex")}
      </>
    );
  const { action, explosion, talents } = summonReferences(p);
  return (
    <>
      {card(p.abilityId)}
      {action && card(action.id, action.detail)}
      {explosion && card(explosion.id, explosion.detail)}
      {p.group && <MinionRules />}
      {talents
        .filter((ref) => !upgrades?.some((u) => u.id === ref.id))
        .map(({ id, detail }) => (
          <Fragment key={id}>{card(id, detail)}</Fragment>
        ))}
    </>
  );
}

export default function Companions({
  profiles,
  hero,
  encounter,
  state,
  setState,
  readOnly = false,
}: Props) {
  return (
    <div className="companions">
      {(["minor", "major", "beast", "empowered"] as const).map((slot) => {
        const p = profiles[slot];
        if (!p) return null;
        const double = slot === "major" && profiles.major?.doubleConjuring;
        return (
          <section key={slot} aria-label={p.name}>
            <CompanionStatistics
              p={p}
              controls={(power) => (
                <>
                  <AttackControls power={power} quick />
                  <ShareAbility power={power} compact />
                </>
              )}
            />
            {slot !== "minor" && (
              <div className="companionVitals">
                {double && <b>Major Summon 1</b>}
                <Health
                  slot={slot}
                  name={double ? "Major Summon 1" : p.name}
                  max={p.maxHP}
                  state={state}
                  setState={setState}
                  readOnly={readOnly}
                />
                {double && (
                  <>
                    <b>Major Summon 2</b>
                    <Health
                      slot="secondMajor"
                      name="Major Summon 2"
                      max={p.maxHP}
                      state={state}
                      setState={setState}
                      readOnly={readOnly}
                    />
                    {readOnly ? (
                      <span>
                        Double Conjuring used since safe rest ·{" "}
                        {state.companions?.doubleConjuringUsed ? "Yes" : "No"}
                      </span>
                    ) : (
                      <label>
                        <input
                          type="checkbox"
                          checked={!!state.companions?.doubleConjuringUsed}
                          onChange={(e) => {
                            const doubleConjuringUsed = e.target.checked;
                            setState((prev) => ({
                              ...prev,
                              companions: {
                                ...prev.companions,
                                doubleConjuringUsed,
                              },
                            }));
                          }}
                        />
                        Double Conjuring used since safe rest
                      </label>
                    )}
                  </>
                )}
              </div>
            )}
            <Actions
              p={p}
              hero={hero}
              encounter={encounter}
              readOnly={readOnly}
            />
          </section>
        );
      })}
    </div>
  );
}
